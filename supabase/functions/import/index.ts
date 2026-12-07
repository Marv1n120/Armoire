// armoire: Link-Import (Supabase Edge Function "import").
// POST {url}        -> liest eine Produktseite: Name, Marke, Farbe, Kategorie-Hinweise, Preis, Größen, Fotos.
// POST {img, ref?}  -> lädt ein Produktfoto und gibt es an die App weiter (der Browser darf fremde Bilder sonst nicht verarbeiten).
// Nur für angemeldete Nutzer (Supabase prüft das Login-Token, "Verify JWT" bleibt an).

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const ALLOW_LOCAL = (() => {
  try { return Deno.env.get("ARMOIRE_ALLOW_LOCAL") === "1"; } catch { return false; }
})();

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

// Nur öffentliche http(s)-Adressen, keine internen Ziele.
function safeUrl(raw: string, base?: URL): URL | null {
  let u: URL;
  try { u = new URL(raw, base); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (ALLOW_LOCAL) return u;
  if (u.port && u.port !== "80" && u.port !== "443") return null;
  const h = u.hostname.toLowerCase();
  if (!h.includes(".") || h.includes(":") || h.startsWith("[")) return null;
  if (/(^|\.)(localhost|local|internal|lan|home|arpa)$/.test(h)) return null;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const [a, b] = h.split(".").map(Number);
    if (a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127)) return null;
  }
  return u;
}

async function get(raw: string, accept: string, ref?: string) {
  let u = safeUrl(raw);
  for (let i = 0; i < 6 && u; i++) {
    const headers: Record<string, string> = { "User-Agent": UA, "Accept": accept, "Accept-Language": "de-DE,de;q=0.9,en;q=0.8" };
    if (ref) headers["Referer"] = ref;
    const r = await fetch(u, { redirect: "manual", headers, signal: AbortSignal.timeout(12000) });
    const loc = r.headers.get("location");
    if (r.status >= 300 && r.status < 400 && loc) { await r.body?.cancel(); u = safeUrl(loc, u); continue; }
    return { r, u };
  }
  throw new Error("bad_url");
}

async function readMax(r: Response, max: number, truncate: boolean): Promise<Uint8Array<ArrayBuffer>> {
  if (!r.body) return new Uint8Array(new ArrayBuffer(0));
  const rd = r.body.getReader(), parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    if (n + value.length > max) {
      await rd.cancel();
      if (!truncate) throw new Error("too_large");
      parts.push(value.subarray(0, max - n)); n = max; break;
    }
    parts.push(value); n += value.length;
  }
  const out = new Uint8Array(new ArrayBuffer(n)); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

const decode = (s: string) => s
  .replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
const txt = (v: unknown): string =>
  typeof v === "string" ? decode(v).trim() : typeof v === "number" ? String(v)
  : v && typeof v === "object" ? txt((v as any).name ?? (v as any)["@value"] ?? "") : "";

function metas(html: string) {
  const m: Record<string, string[]> = {};
  for (const t of html.match(/<meta\b[^>]*>/gi) || []) {
    const k = (t.match(/\b(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i) || [])[1];
    const v = (t.match(/\bcontent\s*=\s*"([^"]*)"/i) || t.match(/\bcontent\s*=\s*'([^']*)'/i) || [])[1];
    if (k && v != null) (m[k.toLowerCase()] ||= []).push(decode(v));
  }
  return m;
}

function ldBlocks(html: string): unknown[] {
  const out: unknown[] = [];
  for (const x of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const s = x[1].trim().replace(/^<!\[CDATA\[|\]\]>$/g, "");
    try { out.push(JSON.parse(s)); } catch { try { out.push(JSON.parse(decode(s))); } catch { /* kaputtes JSON-LD ignorieren */ } }
  }
  return out;
}

function walk(v: any, fn: (o: any) => void) {
  if (Array.isArray(v)) { v.forEach((x) => walk(x, fn)); return; }
  if (v && typeof v === "object") {
    fn(v);
    for (const k of ["@graph", "mainEntity", "itemListElement", "item", "hasVariant", "isVariantOf", "offers"]) if (v[k]) walk(v[k], fn);
  }
}
const types = (o: any) => ([] as unknown[]).concat(o["@type"] || []).map(String);
const imgList = (v: unknown): string[] =>
  ([] as unknown[]).concat(v || []).flatMap((x: any) =>
    typeof x === "string" ? [x] : x && typeof x === "object" ? [x.contentUrl || x.url || ""].filter(Boolean) : []);

export function parseProduct(html: string, pageUrl: string) {
  const P: any[] = [], crumbs: string[] = [];
  for (const b of ldBlocks(html)) walk(b, (o) => {
    const t = types(o);
    if (t.some((x) => /^(Product|ProductGroup|ProductModel|IndividualProduct)$/i.test(x))) P.push(o);
    if (t.includes("BreadcrumbList")) for (const e of [].concat(o.itemListElement || [])) { const n = txt((e as any).name || (e as any).item); if (n) crumbs.push(n); }
  });
  const m = metas(html), mm = (k: string) => (m[k] || [])[0] || "";
  const first = (f: (o: any) => unknown) => { for (const o of P) { const v = txt(f(o)); if (v) return v; } return ""; };
  let price: number | null = null, currency = "";
  for (const o of P) walk(o.offers, (of) => {
    if (price != null) return;
    const p = parseFloat(String(of.price ?? of.lowPrice ?? "").replace(",", "."));
    if (!isNaN(p) && p > 0) { price = p; currency = txt(of.priceCurrency); }
  });
  if (price == null) {
    const p = parseFloat((mm("product:price:amount") || mm("og:price:amount")).replace(",", "."));
    if (!isNaN(p) && p > 0) { price = p; currency = mm("product:price:currency") || mm("og:price:currency"); }
  }
  const sizes = new Set<string>();
  for (const o of P) walk(o, (v) => { const z = txt(v.size); if (z && z.length < 12) sizes.add(z); });
  const images = [
    ...P.flatMap((o) => imgList(o.image)),
    ...(m["og:image"] || []), ...(m["og:image:secure_url"] || []), ...(m["twitter:image"] || []),
    ...[...html.matchAll(/<link\b[^>]*rel\s*=\s*["']image_src["'][^>]*href\s*=\s*["']([^"']+)["']/gi)].map((x) => decode(x[1])),
  ];
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || "";
  return {
    name: first((o) => o.name) || mm("og:title") || mm("twitter:title") || decode(title).trim(),
    brand: first((o) => o.brand || o.manufacturer) || mm("product:brand") || mm("og:brand"),
    color: first((o) => o.color) || mm("product:color"),
    cat: [first((o) => o.category), ...crumbs, mm("product:category")].filter(Boolean).join(" / "),
    desc: (first((o) => o.description) || mm("og:description") || mm("description")).slice(0, 400),
    price, currency, sizes: [...sizes].slice(0, 20), images: cleanImages(images, pageUrl),
  };
}

export function cleanImages(list: string[], pageUrl: string): string[] {
  const seen = new Set<string>(), out: string[] = [];
  for (let s of list) {
    s = (s || "").trim();
    if (!s || s.startsWith("data:")) continue;
    if (s.startsWith("//")) s = "https:" + s;
    let u: URL; try { u = new URL(s, pageUrl); } catch { continue; }
    if (!/^https?:$/.test(u.protocol) || /\.svg(\?|$)/i.test(u.pathname) || /(logo|favicon|sprite|icon|placeholder|blank)/i.test(u.pathname)) continue;
    const key = u.host + u.pathname.replace(/_(\d+x\d*|\d*x\d+)(?=\.)/, "");
    if (seen.has(key)) continue;
    seen.add(key); out.push(u.href);
    if (out.length >= 12) break;
  }
  return out;
}

// Shopify-Shops liefern unter /products/<name>.js alle Daten sauber als JSON.
export function fromShopify(j: any, pageUrl: string) {
  const opt = (re: RegExp) => (j.options || []).find((o: any) => re.test(String(o.name || "")));
  const col = opt(/farbe|color|colour/i), siz = opt(/gr(ö|oe)(ß|ss)e|size/i);
  return {
    name: txt(j.title), brand: txt(j.vendor), color: col ? String(col.values?.[0] ?? "") : "", cat: txt(j.type),
    desc: decode(String(j.description || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 400),
    price: typeof j.price === "number" ? j.price / 100 : null, currency: "",
    sizes: siz ? (siz.values || []).map(String).slice(0, 20) : [],
    images: cleanImages((j.images || []).map(String), pageUrl),
  };
}

const BLOCK = /captcha|cf-chl|challenge-platform|access denied|are you a robot|px-captcha|datadome|perimeterx|request unsuccessful|bot detection/i;

async function importPage(url: string) {
  let res;
  try { res = await get(url, "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8"); }
  catch (e) { return { error: String((e as Error).message) === "bad_url" ? "bad_url" : "unreachable" }; }
  const { r, u } = res;
  const html = new TextDecoder().decode(await readMax(r, 3_000_000, true));
  let d: any = parseProduct(html, u.href);
  const shop = u.pathname.match(/^(.*\/products\/[^/?#.]+)/);
  if (shop && (/shopify/i.test(html) || !d.images.length || !d.name)) {
    try {
      const s = await get(u.origin + shop[1] + ".js", "application/json", u.href);
      if (s.r.ok) {
        const j = JSON.parse(new TextDecoder().decode(await readMax(s.r, 2_000_000, false)));
        if (j && j.title) {
          const f = fromShopify(j, u.href);
          d = { ...f, ...Object.fromEntries(Object.entries(d).filter(([, v]) => v && (!Array.isArray(v) || v.length))), images: f.images.length ? f.images : d.images, sizes: f.sizes.length ? f.sizes : d.sizes };
        }
      }
    } catch { /* kein Shopify oder gesperrt */ }
  }
  const empty = !d.images.length && !d.name;
  if ([401, 403, 429, 503].includes(r.status) || (BLOCK.test(html) && (!d.images.length || [401, 403, 429, 503].includes(r.status)))) return { error: "blocked", status: r.status };
  if (!r.ok && !d.images.length) return { error: r.status === 404 || r.status === 410 ? "notfound" : "unreachable", status: r.status };
  if (empty) return { error: "nodata" };
  return { ...d, url: u.href, host: u.hostname.replace(/^www\./, "") };
}

async function proxyImage(img: string, ref?: string) {
  let res;
  try { res = await get(img, "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8", ref); } catch { return json({ error: "bad_url" }, 400); }
  const { r } = res;
  const type = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!r.ok || !type.startsWith("image/") || type.includes("svg")) { await r.body?.cancel(); return json({ error: "no_image" }, 422); }
  try {
    const body = await readMax(r, 8_000_000, false);
    return new Response(body, { headers: { ...CORS, "Content-Type": type, "Cache-Control": "private, max-age=3600" } });
  } catch { return json({ error: "too_large" }, 413); }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  if (b && typeof b.img === "string") return proxyImage(b.img, typeof b.ref === "string" ? b.ref : undefined);
  if (!b || typeof b.url !== "string" || b.url.length > 2000) return json({ error: "bad_request" }, 400);
  try { return json(await importPage(b.url.trim())); }
  catch (e) { console.error(e); return json({ error: "unreachable" }); }
});
