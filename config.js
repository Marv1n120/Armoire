// Zugang zu deinem Supabase-Projekt.
// Beide Werte stehen in Supabase unter: Project Settings > API Keys bzw. "Connect".
// Diese beiden Werte dürfen öffentlich sein. Den "Secret key" / "service_role" NIE hier eintragen!
window.ARMOIRE_CFG = {
  url: "https://oguqbnggfoddmdeeyiym.supabase.co",
  key: "sb_publishable_xGv7DkVj8iMQCAKCqBOlTQ_C_7VxcWp",
  // Schutz vor Bots (Cloudflare Turnstile, kostenlos): hier den "Site Key" eintragen. Leer = aus.
  // Den "Secret Key" NIE hier eintragen, der gehört nur in Supabase.
  turnstile: "",
  // Impressum (Pflicht, sobald andere die App nutzen). Zwischen die Anführungszeichen schreiben.
  // Die E-Mail ist öffentlich sichtbar: am besten eine eigene Adresse nur für die App nehmen.
  legal: {
    name: "Marvin Rohoff",
    strasse: "Alte Haselünner Straße 10",
    ort: "49808 Lingen",
    mail: "armoire303@yahoo.com"
  }
};
