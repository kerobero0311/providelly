// Providelly — outils partagés par les modules du Worker.

// Réponses de l'API jamais mises en cache (suivi, admin) et jamais réinterprétées par le navigateur.
export const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: Object.assign({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }, extra) });

export const isEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 160;
export const clean = (s, max = 400) => (typeof s === "string" ? s.trim().slice(0, max) : "");
export const isSiren = (s) => /^\d{9}$/.test(s);
export const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
export const slug = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export function safeEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// Corps JSON borné (8 000 caractères par défaut ; la vitrine en accepte davantage).
export async function readJson(request, max = 8000) {
  try {
    const ct = request.headers.get("content-type") || "";
    if (!ct.includes("application/json")) return null;
    const txt = await request.text();
    if (txt.length > max) return null;
    return JSON.parse(txt);
  } catch { return null; }
}

// Email (Resend) — actif seulement si RESEND_API_KEY est configuré. `to` par défaut : l'équipe (NOTIFY_EMAIL).
export async function notify(env, subject, text, to) {
  const dest = to || env.NOTIFY_EMAIL;
  if (!env.RESEND_API_KEY || !dest) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "authorization": "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: env.NOTIFY_FROM || "Providelly <onboarding@resend.dev>", to: dest, subject, text })
    });
  } catch { /* non bloquant */ }
}

// Anti-spam : limite par IP et par minute (non bloquant si la base est indisponible).
export async function rateLimited(env, request, bucket, limit) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const minute = Math.floor(Date.now() / 60000);
  const key = bucket + ":" + ip + ":" + minute;
  try {
    const row = await env.DB.prepare("SELECT n FROM ratelimit WHERE k=?").bind(key).first();
    if (row && row.n >= limit) return true;
    await env.DB.prepare("INSERT INTO ratelimit (k,n,minute) VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1").bind(key, minute).run();
    if (Math.random() < 0.02) { try { await env.DB.prepare("DELETE FROM ratelimit WHERE minute < ?").bind(minute - 5).run(); } catch (e) { /* ignore */ } }
    return false;
  } catch (e) { return false; }
}
export const tooMany = () => json({ ok: false, error: "Trop de requêtes — réessayez dans une minute." }, 429);
export const noConsent = () => json({ ok: false, error: "Merci d'accepter l'utilisation de vos données pour traiter la demande." }, 400);

export const STATUTS_RDV = ["nouvelle", "acceptee", "refusee", "traitee"];
export const LIB_STATUT = { nouvelle: "en attente de réponse", acceptee: "acceptée par l'artisan", refusee: "déclinée par l'artisan", traitee: "clôturée" };

// Adresse publique du site (canonical, liens dans les emails) : SITE_URL si configuré (domaine OVH), sinon l'origine.
export const siteUrl = (env, url) => String(env.SITE_URL || url.origin).replace(/\/$/, "");
export const today = () => new Date().toISOString().slice(0, 10);
export const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
export const addDays = (iso, n) => new Date(Date.parse(iso.slice(0, 10) + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

// Vocabulaires contrôlés (fiche artisan complétée par l'établissement)
export const SERVICES = ["Sur place", "Click & collect", "Livraison", "À domicile", "Événementiel", "Accessible PMR"];
export const REGIMES = ["Bio", "Sans gluten", "Végétarien", "Végan", "Halal", "Casher"];
// Signes de qualité DÉCLARÉS par l'établissement (affichés comme tels, après validation de l'équipe)
export const QUALITE = ["Label Rouge", "AOP / AOC", "IGP", "Bio (certifié)", "Artisan (qualité artisanale)", "Maître artisan", "Meilleur Ouvrier de France", "Boulanger (appellation)", "Fait maison"];
// Numéro d'agrément sanitaire européen : FR 60.057.001 CE (séparateurs souples)
export const isAgrement = (s) => /^FR[ .-]?\d{2}[ .-]?\d{3}[ .-]?\d{3}[ .-]?CE$/i.test(s);
export const CRENEAUX = ["Matin", "Midi", "Après-midi", "Soir", "Indifférent"];

const CHAMPS_TEXTE = { photo: 400, description: 600, tel: 30, site: 200, horaires: 200, adresse: 200, specialite: 200, disponibilites: 300, email: 160, agrement: 24 };
export function sanitizeChamps(obj) {
  if (!obj || typeof obj !== "object") return null;
  const out = {};
  for (const k of Object.keys(CHAMPS_TEXTE)) {
    if (obj[k] == null) continue;
    const v = clean(String(obj[k]), CHAMPS_TEXTE[k]);
    if (!v) continue;
    if (k === "photo" && !/^https?:\/\//i.test(v)) continue; // URL http(s) uniquement
    if (k === "email" && !isEmail(v)) continue;
    if (k === "agrement" && !isAgrement(v)) continue;
    out[k] = v;
  }
  for (const [k, vocab] of [["services", SERVICES], ["regimes", REGIMES], ["qualite", QUALITE]]) {
    if (!Array.isArray(obj[k])) continue;
    const vals = obj[k].filter((x) => vocab.includes(x));
    if (vals.length) out[k] = [...new Set(vals)];
  }
  return Object.keys(out).length ? out : null;
}
