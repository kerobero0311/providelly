// Providelly — Worker : API (D1) + service des fichiers statiques.
import { SERVICES, REGIMES, QUALITE, isAgrement, CRENEAUX, sanitizeChamps, json, memo, isEmail, clean, isSiren, safeEq, readJson, notify, rateLimited, tooMany, noConsent, STATUTS_RDV, LIB_STATUT, siteUrl, icsEvenement, icsCalendrier, reponseFichier } from "./commun.js";
import { routesComptes, routesAdminComptes, utilisateurCourant, prevenirArtisan, repondreDemande, filMessages, ajouterMessage, offresDuMoment, rechercheProduits, rappelsDeLaVeille } from "./comptes.js";
import { routesSeo } from "./seo.js";
import { photosReelles, avecPhoto } from "./photos.js";
export { sanitizeChamps, STATUTS_RDV, SERVICES, REGIMES, QUALITE, isAgrement, CRENEAUX };
const ALIMCONFIANCE = "https://dgal.opendatasoft.com/api/explore/v2.1/catalog/datasets/export_alimconfiance/records";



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


export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Comptes (Google, Microsoft, lien email), espaces particulier et artisan, vitrines
    if (path.startsWith("/auth/") || path.startsWith("/api/compte/") || path.startsWith("/api/espace/") || path === "/api/vitrine" || path === "/api/vue") {
      try { const r = await routesComptes(request, env, url, ctx); if (r) return r; }
      catch (e) { return json({ ok: false, error: "Erreur serveur." }, 500); }
    }
    // Pages d'établissement indexables, sitemaps, QR codes, supports imprimables, fichiers de vérification
    if (!path.startsWith("/api/")) {
      try { const r = await routesSeo(request, env, url); if (r) return r; }
      catch (e) { return new Response("Erreur serveur.", { status: 500 }); }
    }

    if (path.startsWith("/api/")) {
      try {
        if (path === "/api/health") return json({ ok: true, service: "providelly" });

        // --- Demande de rendez-vous (EF3-EF4) ---
        if (path === "/api/rdv" && request.method === "POST") {
          if (await rateLimited(env, request, "rdv", 10)) return tooMany();
          const b = await readJson(request);
          if (!b) return json({ ok: false, error: "Requête invalide." }, 400);
          let artisan = clean(b.artisan, 120); const email = clean(b.email, 160), siren = clean(String(b.siren || ""), 9);
          const date = clean(b.date, 10), creneau = clean(b.creneau, 20), tel = clean(b.tel, 20), besoin = clean(b.besoin, 1500);
          if (!artisan) return json({ ok: false, error: "Artisan manquant." }, 400);
          if (siren && !isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
          if (!isEmail(email)) return json({ ok: false, error: "Email invalide." }, 400);
          if (!dateOk(date)) return json({ ok: false, error: "Date invalide (à partir d'aujourd'hui, dans l'année)." }, 400);
          if (creneau && !CRENEAUX.includes(creneau)) return json({ ok: false, error: "Créneau invalide." }, 400);
          if (tel && !/^[+0-9 .()-]{6,20}$/.test(tel)) return json({ ok: false, error: "Téléphone invalide." }, 400);
          if (besoin.length < 10) return json({ ok: false, error: "Décrivez votre besoin en quelques mots (10 caractères minimum)." }, 400);
          if (b.consent !== true) return noConsent();
          // Nom officiel quand le SIREN est connu : le nom tapé par le visiteur ne part jamais tel quel dans les emails de l'artisan.
          if (siren) { const off = await env.DB.prepare("SELECT nom FROM artisans_reels WHERE siren=?").bind(siren).first(); if (off && off.nom) artisan = clean(off.nom, 120); }
          const code = genCode();
          const moi = await utilisateurCourant(env, request); // client connecté : la demande rejoint son espace
          const r = await env.DB.prepare(
            "INSERT INTO demandes_rdv (artisan, siren, type, regime, date_souhaitee, creneau, email, tel, besoin, code, consentement, utilisateur_id) VALUES (?,?,?,?,?,?,?,?,?,?,1,?)"
          ).bind(artisan, siren || null, clean(b.type, 80), clean(b.regime, 80), date, creneau || null, email, tel || null, besoin, code, moi ? moi.id : null).run();
          if (ctx) ctx.waitUntil(prevenirArtisan(env, siteUrl(env, url), siren, artisan, clean(b.type, 80)));
          await notify(env, "Nouvelle demande de RDV — " + artisan,
            `Artisan : ${artisan}${siren ? " (SIREN " + siren + ")" : ""}\nCode : ${code}\nType : ${clean(b.type, 80)}\nDate : ${date} ${creneau}\nBesoin : ${besoin}`);
          return json({ ok: true, id: r.meta.last_row_id, code });
        }

        // Suivi public d'une demande par son code (aucune donnée personnelle renvoyée)
        if (path === "/api/rdv/suivi" && request.method === "GET") {
          if (await rateLimited(env, request, "suivi", 30)) return tooMany();
          const code = clean(url.searchParams.get("code") || "", 12).toUpperCase();
          if (!isCode(code)) return json({ ok: false, error: "Code de suivi invalide (format TD-XXXX-XXXX)." }, 400);
          const r = await env.DB.prepare("SELECT artisan, siren, type, date_souhaitee, creneau, statut, reponse, devis_montant, devis_detail, devis_validite, devis_statut, cree_le, maj_le FROM demandes_rdv WHERE code=?").bind(code).first();
          if (!r) return json({ ok: true, found: false });
          return json({ ok: true, found: true, item: Object.assign({}, r, { libelle: LIB_STATUT[r.statut] || r.statut }) });
        }

        // Offres du moment publiées par les établissements (accueil), filtrables par département
        if (path === "/api/offres" && request.method === "GET") {
          const dep = clean(url.searchParams.get("departement") || "", 3);
          return json({ ok: true, items: await offresDuMoment(env, /^(\d{2,3}|2[AB])$/.test(dep) ? dep : "") }, 200, { "cache-control": "public, max-age=60" });
        }

        // « Qui vend… ? » : produits, offres et spécialités publiés dans les vitrines
        if (path === "/api/produits" && request.method === "GET") {
          if (await rateLimited(env, request, "prod", 40)) return tooMany();
          const q = clean(url.searchParams.get("q") || "", 60), dep = clean(url.searchParams.get("departement") || "", 3);
          if (q.length < 2) return json({ ok: false, error: "Tapez au moins 2 lettres." }, 400);
          return json({ ok: true, items: await rechercheProduits(env, q, /^(\d{2,3}|2[AB])$/.test(dep) ? dep : "") }, 200, { "cache-control": "public, max-age=60" });
        }

        // Le client annule sa demande avec son code (avant la date, si elle n'est ni déclinée ni clôturée)
        if (path === "/api/rdv/annuler" && request.method === "POST") {
          const o = request.headers.get("origin"); if (!o || o !== url.origin) return json({ ok: false, error: "Origine refusée." }, 403);
          if (await rateLimited(env, request, "annul", 10)) return tooMany();
          const b = await readJson(request);
          const code = clean(String((b && b.code) || ""), 12).toUpperCase();
          if (!isCode(code)) return json({ ok: false, error: "Code de suivi invalide." }, 400);
          const d = await env.DB.prepare("SELECT id, code, artisan, siren, email, statut, date_souhaitee, devis_statut, cree_le FROM demandes_rdv WHERE code=?").bind(code).first();
          if (!d) return json({ ok: false, error: "Aucune demande avec ce code." }, 404);
          if (!["nouvelle", "acceptee"].includes(d.statut)) return json({ ok: false, error: "Cette demande ne peut plus être annulée." }, 409);
          await env.DB.prepare("UPDATE demandes_rdv SET statut='annulee', devis_statut=CASE WHEN devis_statut='propose' THEN 'refuse' ELSE devis_statut END, maj_le=datetime('now') WHERE id=?").bind(d.id).run();
          const motif = clean(String((b && b.motif) || ""), 300);
          await ajouterMessage(env, siteUrl(env, url), d, "client", "❌ Demande annulée par le client." + (motif ? " Motif : " + motif : ""));
          return json({ ok: true });
        }

        // Fil de messages d'une demande, côté client : le code de suivi sert de clé (comme pour le suivi).
        if (path === "/api/rdv/messages" && (request.method === "GET" || request.method === "POST")) {
          if (await rateLimited(env, request, "msgC", 20)) return tooMany();
          const b = request.method === "POST" ? await readJson(request) : null;
          if (request.method === "POST") { const o = request.headers.get("origin"); if (!o || o !== url.origin) return json({ ok: false, error: "Origine refusée." }, 403); }
          const code = clean(String((b ? b.code : url.searchParams.get("code")) || ""), 12).toUpperCase();
          if (!isCode(code)) return json({ ok: false, error: "Code de suivi invalide." }, 400);
          const d = await env.DB.prepare("SELECT id, code, artisan, siren, email, cree_le FROM demandes_rdv WHERE code=?").bind(code).first();
          if (!d) return json({ ok: false, error: "Aucune demande avec ce code." }, 404);
          if (b) { const err = await ajouterMessage(env, siteUrl(env, url), d, "client", b.texte); if (err) return json({ ok: false, error: err }, 400); }
          return json({ ok: true, items: await filMessages(env, d.id, "client") });
        }

        // Ajouter un rendez-vous accepté à son agenda (Google Agenda, Outlook, iPhone) : le code de suivi suffit.
        if (path === "/api/rdv/ics" && request.method === "GET") {
          if (await rateLimited(env, request, "suivi", 30)) return tooMany();
          const code = clean(url.searchParams.get("code") || "", 12).toUpperCase();
          if (!isCode(code)) return json({ ok: false, error: "Code de suivi invalide." }, 400);
          const r = await env.DB.prepare("SELECT d.id, d.artisan, d.siren, d.type, d.date_souhaitee, d.creneau, d.statut, d.reponse, a.adresse, a.cp, a.ville FROM demandes_rdv d LEFT JOIN artisans_reels a ON a.siren=d.siren WHERE d.code=?").bind(code).first();
          if (!r || !["acceptee", "traitee"].includes(r.statut) || !/^\d{4}-\d{2}-\d{2}$/.test(r.date_souhaitee || "")) return json({ ok: false, error: "Ce rendez-vous n'est pas (encore) accepté." }, 404);
          const ev = icsEvenement({
            uid: "rdv-" + r.id + "@providelly", date: r.date_souhaitee, creneau: r.creneau,
            titre: (r.type || "Rendez-vous").split(" (")[0] + " — " + r.artisan,
            description: [r.reponse ? "Message de l'artisan : " + r.reponse : "", "Code de suivi : " + code, "Règlement sur place, chez l'artisan."].filter(Boolean).join("\n"),
            lieu: [r.adresse, r.cp, r.ville].filter(Boolean).join(", "), url: siteUrl(env, url) + "/#suivi/" + code
          });
          return reponseFichier(icsCalendrier("Providelly", [ev]), "text/calendar", "rendez-vous-" + code + ".ics");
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
          if (await rateLimited(env, request, "chatL", 30)) return tooMany(); // le fil se lit avec son seul identifiant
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
          const where = [avecPhoto()], binds = []; // seulement les entreprises avec une vraie photo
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
          const tot = nm ? await env.DB.prepare(`SELECT COUNT(*) AS n FROM artisans_reels ${w}`).bind(...binds).first()
            : await memo(env, "compte:" + w + JSON.stringify(binds), 300000, () => env.DB.prepare(`SELECT COUNT(*) AS n FROM artisans_reels ${w}`).bind(...binds).first());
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

        // Vraies photos des établissements : vitrine, sinon photo de rue Panoramax (auteur et licence fournis)
        if (path === "/api/photos" && request.method === "GET") {
          const sirens = String(url.searchParams.get("s") || "").split(",").map((x) => x.trim()).filter(Boolean);
          if (!sirens.length) return json({ ok: false, error: "SIREN manquant." }, 400);
          if (await rateLimited(env, request, "pho", 60)) return tooMany();
          return json({ ok: true, photos: await photosReelles(env, sirens) });
        }

        if (path === "/api/artisan" && request.method === "GET") {
          const siren = clean(url.searchParams.get("siren") || "", 14);
          if (!isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
          const r = await env.DB.prepare("SELECT * FROM artisans_reels WHERE siren=?").bind(siren).first();
          if (!r) return json({ ok: true, found: false });
          return json({ ok: true, found: true, item: r });
        }

        if (path === "/api/facets" && request.method === "GET") {
          const f = await memo(env, "facets", 600000, async () => {
            const tot = await env.DB.prepare(`SELECT COUNT(*) AS n FROM artisans_reels WHERE ${avecPhoto()}`).first();
            const reg = await env.DB.prepare(`SELECT region FROM artisans_reels WHERE region<>'' AND ${avecPhoto()} GROUP BY region ORDER BY region`).all();
            const met = await env.DB.prepare(`SELECT metier FROM artisans_reels WHERE metier<>'' AND ${avecPhoto()} GROUP BY metier ORDER BY metier`).all();
            return { ok: true, total: tot.n, regions: reg.results.map((x) => x.region), metiers: met.results.map((x) => x.metier) };
          });
          return json(f, 200, { "cache-control": "public, max-age=600" });
        }

        if (path === "/api/places" && request.method === "GET") {
          // Avis & notes RÉELS via Google Places (nécessite le secret GOOGLE_API_KEY). Affichage en direct, sans stockage (CGU Google).
          if (!env.GOOGLE_API_KEY) return json({ ok: false, error: "Google Places non configuré (secret GOOGLE_API_KEY manquant)." }, 501);
          if (await rateLimited(env, request, "places", 20)) return tooMany(); // chaque appel est facturé par Google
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
          { const r = await routesAdminComptes(request, env, url); if (r) return r; }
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
                const ok = await repondreDemande(env, siteUrl(env, url), id, statut, reponse, "admin", null);
                if (!ok) return json({ ok: false, error: "Introuvable." }, 404);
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
  },

  // Tâche planifiée (wrangler.jsonc → triggers.crons) : rappels des rendez-vous du lendemain.
  async scheduled(event, env, ctx) {
    const origin = String(env.SITE_URL || "https://providelly.erroir-irect.workers.dev").replace(/\/$/, "");
    ctx.waitUntil(rappelsDeLaVeille(env, origin, new Date(event && event.scheduledTime ? event.scheduledTime : Date.now())).catch(() => null));
  }
};
