// armoire: KI (Supabase Edge Function "ki"). Ruft die Claude-API auf, der Schlüssel liegt nur hier auf dem Server
// (Supabase > Edge Functions > Secrets: ANTHROPIC_API_KEY). Nur für angemeldete Nutzer ("Verify JWT" bleibt an).
// POST {mode:"json", prompt, images:[{type,data}]}  -> {data}   Bilderkennung (Teil, Inspo, Suchbegriffe)
// POST {mode:"chat", name, ctx, msgs:[{role,content}]} -> {text, items}   Assistent
// Tageslimit pro Konto über die Datenbank-Funktion ai_tick (supabase/ki.sql).
import Anthropic from "npm:@anthropic-ai/sdk@^1.17.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const MODEL = "claude-opus-5-5";
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const IMG_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
type ImgType = typeof IMG_TYPES[number];

// Zählt den Aufruf und prüft das Tageslimit (mit dem Login des Nutzers, nicht mit Admin-Rechten).
async function tick(req: Request): Promise<"ok" | "limit" | "setup"> {
  const base = Deno.env.get("SUPABASE_URL");
  const auth = req.headers.get("authorization") || "";
  const key = req.headers.get("apikey") || Deno.env.get("SUPABASE_ANON_KEY") || "";
  if (!base) return "ok";
  const r = await fetch(base + "/rest/v1/rpc/ai_tick", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: auth, apikey: key },
    body: "{}",
  });
  if (r.status === 404) return "setup";
  if (!r.ok) return r.status === 400 || r.status === 429 ? "limit" : "setup";
  return (await r.json()) === true ? "ok" : "limit";
}

function textOf(m: { content: Array<{ type: string; text?: string }> }) {
  return m.content.filter((b) => b.type === "text").map((b) => b.text || "").join("").trim();
}
function parseLoose(t: string): unknown {
  try { return JSON.parse(t); } catch { /* weiter unten */ }
  const a = t.indexOf("{"), b = t.lastIndexOf("}"), c = t.indexOf("["), d = t.lastIndexOf("]");
  for (const [x, y] of [[a, b], [c, d]]) if (x >= 0 && y > x) { try { return JSON.parse(t.slice(x, y + 1)); } catch { /* nächster */ } }
  return null;
}

const client = new Anthropic(); // liest ANTHROPIC_API_KEY

async function detect(prompt: string, images: Array<{ type: string; data: string }>) {
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  for (const im of images.slice(0, 4)) {
    if (!IMG_TYPES.includes(im.type as ImgType) || typeof im.data !== "string" || im.data.length > 3_000_000) continue;
    content.push({ type: "image", source: { type: "base64", media_type: im.type as ImgType, data: im.data } });
  }
  content.push({ type: "text", text: prompt.slice(0, 4000) });
  const m = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: "Du hilfst einer Kleiderschrank-App beim Erkennen von Kleidung auf Fotos. Antworte ausschließlich mit gültigem JSON in genau dem verlangten Format, ohne Erklärungen.",
    messages: [{ role: "user", content }],
  });
  if (m.stop_reason === "refusal") return { error: "refusal" };
  return { data: parseLoose(textOf(m)) };
}

const CHAT_SCHEMA = {
  type: "object",
  properties: {
    text: { type: "string", description: "Antwort an den Nutzer, Deutsch, kurz und freundlich, ohne Emojis, ohne Markdown-Überschriften." },
    items: { type: "array", items: { type: "string" }, description: "IDs der Teile aus dem Schrank, die zur Antwort gehören (z. B. das vorgeschlagene Outfit). Leer, wenn keine." },
  },
  required: ["text", "items"],
  additionalProperties: false,
};

async function chat(name: string, ctx: string, msgs: Array<{ role: string; content: string }>) {
  const nm = (name || "dein Stil-Assistent").slice(0, 30);
  const system =
    `Du bist ${nm}, der persönliche Stil-Assistent in der Kleiderschrank-App armoire. Du sprichst Deutsch, duzt, bist locker und knapp (meist 1 bis 4 Sätze). ` +
    `Keine Emojis. Du kennst den Schrank des Nutzers (Liste unten) und schlägst Outfits nur aus seinen eigenen Teilen vor; gib deren IDs in "items" zurück. ` +
    `Ein Outfit besteht meist aus Oberteil, Hose und Schuhen, bei Kälte oder Regen mit Jacke. Teile mit "in der Wäsche" schlägst du nicht vor. ` +
    `Beachte Wetter, Anlass und Farben. Fehlt etwas Passendes, sag ehrlich, was fehlt (das heißt in der App "Kaufideen"). ` +
    `Bei Fragen ohne Bezug zu Kleidung, Stil oder der App antwortest du kurz und lenkst freundlich zurück.\n\n` + ctx.slice(0, 60000);
  const messages: Anthropic.Beta.BetaMessageParam[] = msgs.slice(-16)
    .filter((x) => (x.role === "user" || x.role === "assistant") && typeof x.content === "string" && x.content.trim())
    .map((x) => ({ role: x.role as "user" | "assistant", content: x.content.slice(0, 3000) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return { error: "bad_request" };
  const m = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 8000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: CHAT_SCHEMA } },
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages,
  });
  if (m.stop_reason === "refusal") return { text: "Dabei kann ich dir leider nicht helfen.", items: [] };
  const v = parseLoose(textOf(m)) as { text?: unknown; items?: unknown } | null;
  return {
    text: typeof v?.text === "string" ? v.text : "Das habe ich gerade nicht hinbekommen. Frag mich noch einmal.",
    items: Array.isArray(v?.items) ? v!.items.map(String).slice(0, 8) : [],
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return json({ error: "nokey" });
  let b: any;
  try { b = await req.json(); } catch { return json({ error: "bad_request" }, 400); }
  try {
    const t = await tick(req);
    if (t === "limit") return json({ error: "limit" });
    if (t === "setup") return json({ error: "setup" });
    if (b?.mode === "json" && typeof b.prompt === "string" && Array.isArray(b.images)) return json(await detect(b.prompt, b.images));
    if (b?.mode === "chat" && Array.isArray(b.msgs)) return json(await chat(String(b.name || ""), String(b.ctx || ""), b.msgs));
    return json({ error: "bad_request" }, 400);
  } catch (e) {
    console.error(e);
    if (e instanceof Anthropic.AuthenticationError) return json({ error: "nokey" });
    if (e instanceof Anthropic.RateLimitError) return json({ error: "busy" });
    if (e instanceof Anthropic.APIError) return json({ error: "api", status: e.status });
    return json({ error: "api" });
  }
});
