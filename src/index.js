// Terroir Direct — Worker : API (D1) + service des fichiers statiques.
// Réponses de l'API jamais mises en cache (suivi, admin) et jamais réinterprétées par le navigateur.
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });

const isEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 160;
const clean = (s, max = 400) => (typeof s === "string" ? s.trim().slice(0, max) : "");
const isSiren = (s) => /^\d{9}$/.test(s);
const ALIMCONFIANCE = "https://dgal.opendatasoft.com/api/explore/v2.1/catalog/datasets/export_alimconfiance/records";

// Vocabulaires contrôlés (fiche artisan complétée par l'établissement)
export const SERVICES = ["Sur place", "Click & collect", "Livraison", "À domicile", "Événementiel", "Accessible PMR"];
export const REGIMES = ["Bio", "Sans gluten", "Végétarien", "Végan", "Halal", "Casher"];
// Signes de qualité DÉCLARÉS par l'établissement (affichés comme tels, après validation de l'équipe)
export const QUALITE = ["Label Rouge", "AOP / AOC", "IGP", "Bio (certifié)", "Artisan (qualité artisanale)", "Maître artisan", "Meilleur Ouvrier de France", "Boulanger (appellation)", "Fait maison"];
// Numéro d'agrément sanitaire européen : FR 60.057.001 CE (séparateurs souples)
export const isAgrement = (s) => /^FR[ .-]?\d{2}[ .-]?\d{3}[ .-]?\d{3}[ .-]?CE$/i.test(s);
export const CRENEAUX = ["Matin", "Midi", "Après-midi", "Soir", "Indifférent"];
export const STATUTS_RDV = ["nouvelle", "acceptee", "refusee", "traitee"];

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

// Code de suivi lisible (sans caractères ambigus) : TD-XXXX-XXXX
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function genCode() {
  const b = new Uint8Array(8); crypto.getRandomValues(b);
  const s = Array.from(b, (x) => ALPHA[x % ALPHA.length]).join("");
  return "TD-" + s.slice(0, 4) + "-" + s.slice(4);
}
const isCode = (s) => /^TD-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(s);

// Date AAAA-MM-JJ, pas dans le passé (tolérance d'un jour pour les fuseaux), au plus 1 an.
export function dateOk(s, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(s + "T12:00:00Z");
  if (Number.isNaN(t)) return false;
  return t >= now - 36 * 3600e3 && t <= now + 366 * 24 * 3600e3;
}

function safeEq(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

async function readJson(request) {
  try {
    const ct = request.headers.get("content-type") || "";
    if (!ct.includes("application/json")) return null;
    const txt = await request.text();
    if (txt.length > 8000) return null;
    return JSON.parse(txt);
  } catch { return null; }
}

// Email (Resend) — actif seulement si RESEND_API_KEY est configuré. `to` par défaut : l'équipe (NOTIFY_EMAIL).
async function notify(env, subject, text, to) {
  const dest = to || env.NOTIFY_EMAIL;
  if (!env.RESEND_API_KEY || !dest) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "authorization": "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: env.NOTIFY_FROM || "Terroir Direct <onboarding@resend.dev>", to: dest, subject, text })
    });
  } catch { /* non bloquant */ }
}

// Anti-spam : limite par IP et par minute (non bloquant si la base est indisponible).
async function rateLimited(env, request, bucket, limit) {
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
const tooMany = () => json({ ok: false, error: "Trop de requêtes — réessayez dans une minute." }, 429);
const noConsent = () => json({ ok: false, error: "Merci d'accepter l'utilisation de vos données pour traiter la demande." }, 400);

const LIB_STATUT = { nouvelle: "en attente de réponse", acceptee: "acceptée par l'artisan", refusee: "déclinée par l'artisan", traitee: "clôturée" };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith("/api/")) {
      try {
        if (path === "/api/health") return json({ ok: true, service: "terroir-direct" });

        // --- Demande de rendez-vous (EF3-EF4) ---
        if (path === "/api/rdv" && request.method === "POST") {
          if (await rateLimited(env, request, "rdv", 10)) return tooMany();
          const b = await readJson(request);
          if (!b) return json({ ok: false, error: "Requête invalide." }, 400);
          const artisan = clean(b.artisan, 120), email = clean(b.email, 160), siren = clean(String(b.siren || ""), 9);
          const date = clean(b.date, 10), creneau = clean(b.creneau, 20), tel = clean(b.tel, 20), besoin = clean(b.besoin, 600);
          if (!artisan) return json({ ok: false, error: "Artisan manquant." }, 400);
          if (siren && !isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
          if (!isEmail(email)) return json({ ok: false, error: "Email invalide." }, 400);
          if (!dateOk(date)) return json({ ok: false, error: "Date invalide (à partir d'aujourd'hui, dans l'année)." }, 400);
          if (creneau && !CRENEAUX.includes(creneau)) return json({ ok: false, error: "Créneau invalide." }, 400);
          if (tel && !/^[+0-9 .()-]{6,20}$/.test(tel)) return json({ ok: false, error: "Téléphone invalide." }, 400);
          if (besoin.length < 10) return json({ ok: false, error: "Décrivez votre besoin en quelques mots (10 caractères minimum)." }, 400);
          if (b.consent !== true) return noConsent();
          const code = genCode();
          const r = await env.DB.prepare(
            "INSERT INTO demandes_rdv (artisan, siren, type, regime, date_souhaitee, creneau, email, tel, besoin, code, consentement) VALUES (?,?,?,?,?,?,?,?,?,?,1)"
          ).bind(artisan, siren || null, clean(b.type, 80), clean(b.regime, 80), date, creneau || null, email, tel || null, besoin, code).run();
          await notify(env, "Nouvelle demande de RDV — " + artisan,
            `Artisan : ${artisan}${siren ? " (SIREN " + siren + ")" : ""}\nCode : ${code}\nType : ${clean(b.type, 80)}\nDate : ${date} ${creneau}\nBesoin : ${besoin}`);
          return json({ ok: true, id: r.meta.last_row_id, code });
        }

        // Suivi public d'une demande par son code (aucune donnée personnelle renvoyée)
        if (path === "/api/rdv/suivi" && request.method === "GET") {
          if (await rateLimited(env, request, "suivi", 30)) return tooMany();
          const code = clean(url.searchParams.get("code") || "", 12).toUpperCase();
          if (!isCode(code)) return json({ ok: false, error: "Code de suivi invalide (format TD-XXXX-XXXX)." }, 400);
          const r = await env.DB.prepare("SELECT artisan, type, date_souhaitee, creneau, statut, reponse, cree_le, maj_le FROM demandes_rdv WHERE code=?").bind(code).first();
          if (!r) return json({ ok: true, found: false });
          return json({ ok: true, found: true, item: Object.assign({}, r, { libelle: LIB_STATUT[r.statut] || r.statut }) });
        }

        // --- Inscription d'un établissement ---
        if (path === "/api/inscription" && request.method === "POST") {
          if (await rateLimited(env, request, "insc", 5)) return tooMany();
          const b = await readJson(request);
          if (!b) return json({ ok: false, error: "Requête invalide." }, 400);
          const etab = clean(b.etablissement, 160), email = clean(b.email, 160), siren = clean(String(b.siren || "").replace(/\s/g, ""), 9);
          if (!etab) return json({ ok: false, error: "Nom d'établissement manquant." }, 400);
          if (!isEmail(email)) return json({ ok: false, error: "Email invalide." }, 400);
          if (siren && !isSiren(siren)) return json({ ok: false, error: "SIREN invalide (9 chiffres)." }, 400);
          if (b.consent !== true) return noConsent();
          const r = await env.DB.prepare(
            "INSERT INTO inscriptions (etablissement, siren, metier, agrement, email) VALUES (?,?,?,?,?)"
          ).bind(etab, siren || null, clean(b.metier, 100), clean(b.agrement, 60), email).run();
          await notify(env, "Nouvelle inscription artisan — " + etab, `Établissement : ${etab}\nSIREN : ${siren || "—"}\nMétier : ${clean(b.metier, 100)}\nEmail : ${email}`);
          return json({ ok: true, id: r.meta.last_row_id });
        }

        // --- Fiche complétée par l'établissement (EF1), validée par l'admin ---
        if (path === "/api/modification" && request.method === "POST") {
          if (await rateLimited(env, request, "modif", 5)) return tooMany();
          const b = await readJson(request);
          if (!b) return json({ ok: false, error: "Requête invalide." }, 400);
          const aid = Number(b.artisan_id);
          if (!Number.isInteger(aid)) return json({ ok: false, error: "Artisan invalide." }, 400);
          const champs = sanitizeChamps(b.champs);
          if (!champs) return json({ ok: false, error: "Aucun champ valide à modifier." }, 400);
          const email = clean(b.email, 160), nom = clean(b.artisan_nom, 120);
          if (!isEmail(email)) return json({ ok: false, error: "Email de contact invalide." }, 400);
          if (b.consent !== true) return noConsent();
          const r = await env.DB.prepare("INSERT INTO modifications (artisan_id, artisan_nom, email, champs) VALUES (?,?,?,?)")
            .bind(aid, nom, email, JSON.stringify(champs)).run();
          await notify(env, "Demande de modification — " + nom, `Artisan #${aid} : ${nom}\nDe : ${email}\nChamps proposés : ${Object.keys(champs).join(", ")}`);
          return json({ ok: true, id: r.meta.last_row_id });
        }

        if (path === "/api/chat" && request.method === "POST") {
          if (await rateLimited(env, request, "chat", 20)) return tooMany();
          const b = await readJson(request);
          if (!b) return json({ ok: false, error: "Requête invalide." }, 400);
          const thread = clean(b.thread, 64);
          if (!/^[a-z0-9-]{6,64}$/.test(thread)) return json({ ok: false, error: "Thread invalide." }, 400);
          const texte = clean(b.texte, 1000);
          if (!texte) return json({ ok: false, error: "Message vide." }, 400);
          const email = clean(b.email, 160);
          const r = await env.DB.prepare("INSERT INTO messages (thread, expediteur, email, texte) VALUES (?,?,?,?)").bind(thread, "visiteur", email, texte).run();
          await notify(env, "Nouveau message (chat)", `Thread ${thread}\n${email ? ("De : " + email + "\n") : ""}${texte}`);
          return json({ ok: true, id: r.meta.last_row_id });
        }
        if (path === "/api/chat" && request.method === "GET") {
          const thread = clean(url.searchParams.get("thread") || "", 64);
          if (!/^[a-z0-9-]{6,64}$/.test(thread)) return json({ ok: false, error: "Thread invalide." }, 400);
          const r = await env.DB.prepare("SELECT expediteur, texte, cree_le FROM messages WHERE thread=? ORDER BY id LIMIT 200").bind(thread).all();
          return json({ ok: true, items: r.results });
        }

        if (path === "/api/artisans" && request.method === "GET") {
          const u = url.searchParams;
          const per = Math.min(1000, Math.max(1, Number(u.get("per_page")) || 24));
          const page = Math.max(1, Number(u.get("page")) || 1);
          const dep = clean(u.get("dep") || "", 3), metier = clean(u.get("metier") || "", 60), region = clean(u.get("region") || "", 60), q = clean(u.get("q") || "", 80);
          const where = [], binds = [];
          if (dep) { where.push("departement=?"); binds.push(dep); }
          if (metier) { where.push("metier=?"); binds.push(metier); }
          if (region) { where.push("region=?"); binds.push(region); }
          if (q) { where.push("(nom LIKE ? OR ville LIKE ? OR cp LIKE ?)"); binds.push("%" + q + "%", "%" + q + "%", q + "%"); }
          let orderBy = "nom", distBinds = [];
          const nm = (clean(u.get("near") || "", 40)).match(/^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/);
          if (nm) {
            where.push("lat IS NOT NULL AND lon IS NOT NULL");
            orderBy = "((lat-?)*(lat-?)+(lon-?)*(lon-?))";
            const la = parseFloat(nm[1]), lo = parseFloat(nm[2]); distBinds = [la, la, lo, lo];
          }
          const w = where.length ? "WHERE " + where.join(" AND ") : "";
          const tot = await env.DB.prepare(`SELECT COUNT(*) AS n FROM artisans_reels ${w}`).bind(...binds).first();
          const r = await env.DB.prepare(`SELECT * FROM artisans_reels ${w} ORDER BY ${orderBy} LIMIT ? OFFSET ?`).bind(...binds, ...distBinds, per, (page - 1) * per).all();
          return json({ ok: true, total: tot.n, page, per_page: per, items: r.results });
        }

        // Contrôles sanitaires officiels (Alim'confiance, DGAL) d'une entreprise, par SIREN.
        // Interrogés en direct sur l'export ouvert de la DGAL (aucun stockage), mis en cache 24 h.
        if (path === "/api/hygiene" && request.method === "GET") {
          const siren = clean(url.searchParams.get("siren") || "", 9);
          if (!isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
          if (await rateLimited(env, request, "hyg", 60)) return tooMany();
          const q = new URL(ALIMCONFIANCE);
          q.searchParams.set("where", `startswith(siret,"${siren}")`);
          q.searchParams.set("select", "siret,app_libelle_etablissement,app_libelle_activite_etablissement,synthese_eval_sanit,app_code_synthese_eval_sanit,date_inspection,agrement,adresse_2_ua,libelle_commune");
          q.searchParams.set("order_by", "date_inspection desc");
          q.searchParams.set("limit", "5");
          try {
            const r = await fetch(q.toString(), { cf: { cacheTtl: 86400, cacheEverything: true } });
            if (!r.ok) throw new Error("HTTP " + r.status);
            const d = await r.json();
            const items = (d.results || []).map((x) => ({
              etablissement: x.app_libelle_etablissement || "",
              activite: Array.isArray(x.app_libelle_activite_etablissement) ? x.app_libelle_activite_etablissement.join(", ") : (x.app_libelle_activite_etablissement || ""),
              niveau: x.synthese_eval_sanit || "", code: Number(x.app_code_synthese_eval_sanit) || null,
              date: String(x.date_inspection || "").slice(0, 10), agrement: x.agrement || "",
              adresse: [x.adresse_2_ua, x.libelle_commune].filter(Boolean).join(", ")
            }));
            return json({ ok: true, source: "Alim'confiance (DGAL), données ouvertes", items });
          } catch (e) { return json({ ok: false, error: "Source Alim'confiance indisponible pour le moment." }, 502); }
        }

        if (path === "/api/artisan" && request.method === "GET") {
          const siren = clean(url.searchParams.get("siren") || "", 14);
          if (!isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
          const r = await env.DB.prepare("SELECT * FROM artisans_reels WHERE siren=?").bind(siren).first();
          if (!r) return json({ ok: true, found: false });
          return json({ ok: true, found: true, item: r });
        }

        if (path === "/api/facets" && request.method === "GET") {
          const tot = await env.DB.prepare("SELECT COUNT(*) AS n FROM artisans_reels").first();
          const reg = await env.DB.prepare("SELECT region FROM artisans_reels WHERE region<>'' GROUP BY region ORDER BY region").all();
          const met = await env.DB.prepare("SELECT metier FROM artisans_reels WHERE metier<>'' GROUP BY metier ORDER BY metier").all();
          return json({ ok: true, total: tot.n, regions: reg.results.map((x) => x.region), metiers: met.results.map((x) => x.metier) });
        }

        if (path === "/api/places" && request.method === "GET") {
          // Avis & notes RÉELS via Google Places (nécessite le secret GOOGLE_API_KEY). Affichage en direct, sans stockage (CGU Google).
          if (!env.GOOGLE_API_KEY) return json({ ok: false, error: "Google Places non configuré (secret GOOGLE_API_KEY manquant)." }, 501);
          const q = clean(url.searchParams.get("q") || "", 140);
          if (!q) return json({ ok: false, error: "Paramètre q requis." }, 400);
          try {
            const g = await fetch("https://places.googleapis.com/v1/places:searchText", {
              method: "POST",
              headers: { "content-type": "application/json", "X-Goog-Api-Key": env.GOOGLE_API_KEY, "X-Goog-FieldMask": "places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.googleMapsUri,places.reviews,places.currentOpeningHours,places.nationalPhoneNumber,places.websiteUri" },
              body: JSON.stringify({ textQuery: q, languageCode: "fr", maxResultCount: 1 })
            });
            const d = await g.json();
            const p = (d.places || [])[0];
            if (!p) return json({ ok: true, found: false });
            return json({
              ok: true, found: true, nom: p.displayName && p.displayName.text, note: p.rating, avis: p.userRatingCount,
              adresse: p.formattedAddress, tel: p.nationalPhoneNumber, site: p.websiteUri, maps: p.googleMapsUri,
              horaires: p.currentOpeningHours && p.currentOpeningHours.weekdayDescriptions,
              reviews: (p.reviews || []).slice(0, 5).map((rv) => ({ auteur: rv.authorAttribution && rv.authorAttribution.displayName, note: rv.rating, texte: rv.text && rv.text.text }))
            });
          } catch (e) { return json({ ok: false, error: "Erreur Google Places." }, 502); }
        }

        if (path === "/api/overrides" && request.method === "GET") {
          const r = await env.DB.prepare("SELECT artisan_id, champs FROM overrides").all();
          const items = {};
          for (const row of r.results) { try { items[row.artisan_id] = JSON.parse(row.champs); } catch { /* ignore */ } }
          return json({ ok: true, items });
        }

        // Indicateurs agrégés (aucune donnée personnelle) — suivi de l'objectif SMART
        if (path === "/api/stats") {
          const rdv = await env.DB.prepare("SELECT COUNT(*) AS n FROM demandes_rdv").first();
          const insc = await env.DB.prepare("SELECT COUNT(*) AS n FROM inscriptions").first();
          const fiches = await env.DB.prepare("SELECT COUNT(*) AS n FROM overrides").first();
          const parStatut = {};
          try {
            const s = await env.DB.prepare("SELECT statut, COUNT(*) AS n FROM demandes_rdv GROUP BY statut").all();
            for (const row of s.results) parStatut[row.statut] = row.n;
          } catch (e) { /* ignore */ }
          return json({ ok: true, demandes_rdv: rdv.n, inscriptions: insc.n, fiches_completees: fiches.n, rdv_par_statut: parStatut });
        }

        // --- Routes admin (protégées par jeton) ---
        if (path.startsWith("/api/admin/")) {
          const token = request.headers.get("x-admin-token") || "";
          if (!env.ADMIN_TOKEN || !safeEq(token, env.ADMIN_TOKEN)) {
            return json({ ok: false, error: "Non autorisé." }, 401);
          }
          if (path === "/api/admin/demandes" && request.method === "GET") {
            const r = await env.DB.prepare("SELECT * FROM demandes_rdv ORDER BY id DESC LIMIT 200").all();
            return json({ ok: true, items: r.results });
          }
          if (path === "/api/admin/inscriptions" && request.method === "GET") {
            const r = await env.DB.prepare("SELECT * FROM inscriptions ORDER BY id DESC LIMIT 200").all();
            return json({ ok: true, items: r.results });
          }
          if (path === "/api/admin/modifications" && request.method === "GET") {
            const r = await env.DB.prepare("SELECT * FROM modifications ORDER BY id DESC LIMIT 200").all();
            return json({ ok: true, items: r.results });
          }
          if (path === "/api/admin/chats" && request.method === "GET") {
            const r = await env.DB.prepare(
              "SELECT thread, COUNT(*) AS n, MAX(cree_le) AS dernier, " +
              "SUM(CASE WHEN expediteur='visiteur' AND lu=0 THEN 1 ELSE 0 END) AS non_lus, " +
              "(SELECT texte FROM messages m2 WHERE m2.thread=messages.thread ORDER BY id DESC LIMIT 1) AS dernier_texte, " +
              "(SELECT email FROM messages m3 WHERE m3.thread=messages.thread AND email IS NOT NULL AND email<>'' ORDER BY id LIMIT 1) AS email " +
              "FROM messages GROUP BY thread ORDER BY dernier DESC LIMIT 200").all();
            return json({ ok: true, items: r.results });
          }
          if (path === "/api/admin/chat" && request.method === "GET") {
            const thread = clean(url.searchParams.get("thread") || "", 64);
            const r = await env.DB.prepare("SELECT expediteur, email, texte, cree_le FROM messages WHERE thread=? ORDER BY id").bind(thread).all();
            await env.DB.prepare("UPDATE messages SET lu=1 WHERE thread=? AND expediteur='visiteur'").bind(thread).run();
            return json({ ok: true, items: r.results });
          }
          if (request.method === "POST") {
            // Modération des fiches complétées
            if (path === "/api/admin/modifications/approve" || path === "/api/admin/modifications/reject") {
              const b = await readJson(request); const id = b && Number(b.id);
              if (!Number.isInteger(id) || id <= 0) return json({ ok: false, error: "id invalide." }, 400);
              const mod = await env.DB.prepare("SELECT * FROM modifications WHERE id=?").bind(id).first();
              if (!mod) return json({ ok: false, error: "Introuvable." }, 404);
              if (path.endsWith("/reject")) {
                await env.DB.prepare("UPDATE modifications SET statut='refusee' WHERE id=?").bind(id).run();
                return json({ ok: true });
              }
              let champs = {}; try { champs = JSON.parse(mod.champs) || {}; } catch { champs = {}; }
              const existing = await env.DB.prepare("SELECT champs FROM overrides WHERE artisan_id=?").bind(mod.artisan_id).first();
              let merged = {}; if (existing) { try { merged = JSON.parse(existing.champs) || {}; } catch { merged = {}; } }
              merged = Object.assign(merged, champs);
              await env.DB.prepare("INSERT INTO overrides (artisan_id, champs, maj_le) VALUES (?,?,datetime('now')) ON CONFLICT(artisan_id) DO UPDATE SET champs=excluded.champs, maj_le=excluded.maj_le")
                .bind(mod.artisan_id, JSON.stringify(merged)).run();
              await env.DB.prepare("UPDATE modifications SET statut='approuvee' WHERE id=?").bind(id).run();
              return json({ ok: true });
            }
            if (path === "/api/admin/chat/reply") {
              const b = await readJson(request);
              const thread = clean(b && b.thread, 64), texte = clean(b && b.texte, 1000);
              if (!thread || !texte) return json({ ok: false, error: "thread/texte requis." }, 400);
              const r = await env.DB.prepare("INSERT INTO messages (thread, expediteur, texte) VALUES (?,?,?)").bind(thread, "admin", texte).run();
              return json({ ok: true, id: r.meta.last_row_id });
            }
            // RGPD : purge des demandes et messages anciens (au moins 180 jours)
            if (path === "/api/admin/purge") {
              const b = await readJson(request);
              const jours = Math.max(180, Number(b && b.jours) || 365);
              const lim = "-" + jours + " days";
              const a = await env.DB.prepare("DELETE FROM demandes_rdv WHERE cree_le < datetime('now', ?)").bind(lim).run();
              const m = await env.DB.prepare("DELETE FROM messages WHERE cree_le < datetime('now', ?)").bind(lim).run();
              return json({ ok: true, jours, demandes_supprimees: a.meta.changes || 0, messages_supprimes: m.meta.changes || 0 });
            }
            const table = path.startsWith("/api/admin/demandes") ? "demandes_rdv"
              : path.startsWith("/api/admin/inscriptions") ? "inscriptions" : null;
            if (!table) return json({ ok: false, error: "Route admin inconnue." }, 404);
            const b = await readJson(request);
            const id = b && Number(b.id);
            if (!id || !Number.isInteger(id)) return json({ ok: false, error: "id invalide." }, 400);
            if (path.endsWith("/update")) {
              const statut = clean(b.statut, 20);
              if (table === "demandes_rdv") {
                if (!STATUTS_RDV.includes(statut)) return json({ ok: false, error: "Statut invalide." }, 400);
                const reponse = clean(b.reponse, 600);
                await env.DB.prepare("UPDATE demandes_rdv SET statut=?, reponse=COALESCE(NULLIF(?, ''), reponse), maj_le=datetime('now') WHERE id=?").bind(statut, reponse, id).run();
                // Prévenir le client de la réponse de l'artisan (si l'email est configuré)
                if (statut === "acceptee" || statut === "refusee") {
                  const d = await env.DB.prepare("SELECT artisan, email, code, date_souhaitee FROM demandes_rdv WHERE id=?").bind(id).first();
                  if (d && d.email) {
                    await notify(env, "Votre demande auprès de " + d.artisan + " : " + LIB_STATUT[statut],
                      `Bonjour,\n\nVotre demande ${d.code || ""} du ${d.date_souhaitee || ""} auprès de ${d.artisan} a été ${LIB_STATUT[statut]}.\n${reponse ? ("\nMessage : " + reponse + "\n") : ""}\nSuivi : ${url.origin}/#suivi\n\nL'équipe Terroir Direct`, d.email);
                  }
                }
                return json({ ok: true });
              }
              if (!["nouvelle", "traitee"].includes(statut)) return json({ ok: false, error: "Statut invalide." }, 400);
              await env.DB.prepare(`UPDATE ${table} SET statut=? WHERE id=?`).bind(statut, id).run();
              return json({ ok: true });
            }
            if (path.endsWith("/delete")) {
              await env.DB.prepare(`DELETE FROM ${table} WHERE id=?`).bind(id).run();
              return json({ ok: true });
            }
          }
          return json({ ok: false, error: "Route admin inconnue." }, 404);
        }

        return json({ ok: false, error: "Route inconnue." }, 404);
      } catch (e) {
        return json({ ok: false, error: "Erreur serveur." }, 500);
      }
    }

    // Tout le reste → fichiers statiques
    return env.ASSETS.fetch(request);
  }
};
