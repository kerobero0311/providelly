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
// Mémoire courte par instance du Worker : les comptages sur toute la table (≈ 57 000 lignes lues chacun) ne sont
// refaits qu'une fois par période. shortcut: chaque instance a sa propre copie ; passer à KV si le trafic grossit.
// Une mémoire par base (env.DB) : deux bases différentes (tests, environnements) ne se mélangent pas.
const MEMOS = new WeakMap();
export async function memo(env, cle, ttlMs, calcul) {
  let M = MEMOS.get(env.DB); if (!M) { M = new Map(); MEMOS.set(env.DB, M); }
  const m = M.get(cle), t = Date.now();
  if (m && m.fin > t) return m.valeur;
  const valeur = await calcul();
  if (M.size > 500) M.clear();
  M.set(cle, { valeur, fin: t + ttlMs });
  return valeur;
}
export const tooMany = () => json({ ok: false, error: "Trop de requêtes — réessayez dans une minute." }, 429);
export const noConsent = () => json({ ok: false, error: "Merci d'accepter l'utilisation de vos données pour traiter la demande." }, 400);

export const STATUTS_RDV = ["nouvelle", "acceptee", "refusee", "traitee", "annulee"];
export const LIB_STATUT = { nouvelle: "en attente de réponse", acceptee: "acceptée par l'artisan", refusee: "déclinée par l'artisan", traitee: "clôturée", annulee: "annulée par le client" };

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

// ---------- agenda (.ics) et export CSV ----------
// Plages horaires indicatives par créneau ; « Indifférent » ou vide = journée entière.
const PLAGES = { "Matin": ["090000", "120000"], "Midi": ["120000", "140000"], "Après-midi": ["140000", "180000"], "Soir": ["180000", "200000"] };
const icsTexte = (s) => String(s == null ? "" : s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
// Lignes de 75 octets au plus (RFC 5545), repliées par « CRLF + espace ».
function icsPlier(l) {
  const out = []; let cur = "", n = 0;
  for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; }
  out.push(cur); return out.join("\r\n");
}
export function icsEvenement({ uid, date, creneau, titre, description, lieu, url }) {
  const d = String(date || "").replace(/-/g, "");
  const p = PLAGES[creneau];
  const lendemain = isDate(date) ? addDays(date, 1).replace(/-/g, "") : d;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  return [
    "BEGIN:VEVENT", "UID:" + uid, "DTSTAMP:" + stamp,
    p ? "DTSTART:" + d + "T" + p[0] : "DTSTART;VALUE=DATE:" + d,
    p ? "DTEND:" + d + "T" + p[1] : "DTEND;VALUE=DATE:" + lendemain,
    "SUMMARY:" + icsTexte(titre), description ? "DESCRIPTION:" + icsTexte(description) : "", lieu ? "LOCATION:" + icsTexte(lieu) : "", url ? "URL:" + url : "",
    "END:VEVENT"
  ].filter(Boolean).map(icsPlier).join("\r\n");
}
export function icsCalendrier(nom, evenements) {
  const corps = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Providelly//Agenda//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", icsPlier("X-WR-CALNAME:" + icsTexte(nom)), ...evenements, "END:VCALENDAR"].join("\r\n") + "\r\n";
  return corps;
}
export const reponseFichier = (corps, type, nom) => new Response(corps, { headers: {
  "content-type": type + "; charset=utf-8", "content-disposition": `attachment; filename="${nom}"`, "cache-control": "no-store", "x-content-type-options": "nosniff" } });
// CSV pour Excel (point-virgule, BOM UTF-8) ; neutralise les formules (=, +, -, @) contre l'injection CSV.
export function csv(lignes) {
  const cellule = (v) => { let s = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[";\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return "\uFEFF" + lignes.map((l) => l.map(cellule).join(";")).join("\r\n") + "\r\n";
}
