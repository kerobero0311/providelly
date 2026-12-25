// Providelly — comptes et espaces.
// Connexion : Google, Microsoft (OpenID Connect, code + PKCE) ou lien reçu par email.
// Espace particulier : ses demandes, ses devis, ses favoris.
// Espace artisan : demandes et commandes de SON établissement, devis, vitrine personnalisée, indicateurs, abonnement.
// Un compte n'accède à un établissement qu'après vérification par l'équipe (SIRENE ne donne aucun email).
import {
  json, clean, isEmail, isSiren, readJson, notify, rateLimited, tooMany, slug, siteUrl, today, isDate, addDays,
  STATUTS_RDV, LIB_STATUT, SERVICES, REGIMES, sanitizeChamps, icsEvenement, icsCalendrier, reponseFichier, csv
} from "./commun.js";

const COOKIE = "__Host-pv_session";
const SESSION_JOURS = 30;
const enc = new TextEncoder();

// ---------- outils cryptographiques ----------
const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export const aleatoire = (n = 32) => { const b = new Uint8Array(n); crypto.getRandomValues(b); return b64url(b); };
export async function sha256(s) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  return Array.from(h, (x) => x.toString(16).padStart(2, "0")).join("");
}
const sha256b64url = async (s) => b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s))));
const sqlDate = (ms) => new Date(ms).toISOString().replace("T", " ").slice(0, 19);

function lireCookie(request, nom) {
  const c = request.headers.get("cookie") || "";
  for (const part of c.split(/;\s*/)) { const i = part.indexOf("="); if (i > 0 && part.slice(0, i) === nom) return part.slice(i + 1); }
  return "";
}
const cookieSession = (val, maxAge) => `${COOKIE}=${val}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
// Écritures : même origine exigée (en plus du cookie SameSite et du content-type JSON).
const origineOk = (request, url) => request.headers.get("origin") === url.origin;
const interdit = () => json({ ok: false, error: "Origine refusée." }, 403);
const nonConnecte = () => json({ ok: false, error: "Connexion requise.", connexion: true }, 401);

// ---------- sessions ----------
export async function utilisateurCourant(env, request) {
  const brut = lireCookie(request, COOKIE);
  if (!brut || brut.length < 20 || brut.length > 100) return null;
  try {
    const h = await sha256(brut);
    return await env.DB.prepare(
      "SELECT u.id, u.email, u.nom, u.fournisseur FROM sessions s JOIN utilisateurs u ON u.id = s.utilisateur_id " +
      "WHERE s.hash=? AND s.revoquee_le IS NULL AND s.expire_le > datetime('now') AND u.statut='actif'").bind(h).first();
  } catch { return null; }
}
async function ouvrirSession(env, uid) {
  const val = aleatoire(32);
  await env.DB.prepare("INSERT INTO sessions (hash, utilisateur_id, expire_le) VALUES (?,?,?)")
    .bind(await sha256(val), uid, sqlDate(Date.now() + SESSION_JOURS * 864e5)).run();
  await env.DB.prepare("UPDATE utilisateurs SET derniere_connexion=datetime('now') WHERE id=?").bind(uid).run();
  return cookieSession(val, SESSION_JOURS * 86400);
}
async function trouverOuCreer(env, fournisseur, sub, email, nom) {
  const ex = await env.DB.prepare("SELECT id, statut FROM utilisateurs WHERE fournisseur=? AND sub=?").bind(fournisseur, sub).first();
  if (ex) {
    await env.DB.prepare("UPDATE utilisateurs SET email=COALESCE(?, email), nom=COALESCE(?, nom) WHERE id=?").bind(email || null, nom || null, ex.id).run();
    return ex.statut === "actif" ? ex.id : null;
  }
  const r = await env.DB.prepare("INSERT INTO utilisateurs (fournisseur, sub, email, nom) VALUES (?,?,?,?)").bind(fournisseur, sub, email || null, nom || null).run();
  return r.meta.last_row_id;
}
// Retour après connexion : chemin local uniquement (jamais une autre origine).
const retourSur = (s) => (typeof s === "string" && /^\/(?!\/)[A-Za-z0-9._~\-\/?=&#%]*$/.test(s) && s.length <= 200 ? s : "/compte.html");

// ---------- OpenID Connect (Google, Microsoft) ----------
const FOURNISSEURS = {
  google: {
    auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token",
    id: (e) => e.GOOGLE_CLIENT_ID, secret: (e) => e.GOOGLE_CLIENT_SECRET,
    iss: (iss) => iss === "https://accounts.google.com" || iss === "accounts.google.com"
  },
  microsoft: {
    auth: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize", token: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    id: (e) => e.MICROSOFT_CLIENT_ID, secret: (e) => e.MICROSOFT_CLIENT_SECRET,
    iss: (iss) => /^https:\/\/login\.microsoftonline\.com\/[0-9a-f-]{36}\/v2\.0$/.test(iss)
  }
};
export const fournisseursActifs = (env) => ({
  google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  microsoft: !!(env.MICROSOFT_CLIENT_ID && env.MICROSOFT_CLIENT_SECRET),
  email: !!env.RESEND_API_KEY
});
const redirection = (loc, cookie) => new Response(null, { status: 302, headers: Object.assign({ location: loc, "cache-control": "no-store" }, cookie ? { "set-cookie": cookie } : {}) });
const decodeJwt = (t) => {
  const p = String(t || "").split(".")[1]; if (!p) return null;
  try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); } catch { return null; }
};

async function oauthDebut(env, url, nom) {
  const F = FOURNISSEURS[nom];
  if (!F.id(env) || !F.secret(env)) return redirection("/connexion.html?erreur=non_configure&f=" + nom);
  const etat = aleatoire(24), verifier = aleatoire(48), nonce = aleatoire(16);
  await env.DB.prepare("INSERT INTO oauth_etats (etat, fournisseur, verifier, nonce, retour, expire_le) VALUES (?,?,?,?,?,?)")
    .bind(etat, nom, verifier, nonce, retourSur(url.searchParams.get("retour")), sqlDate(Date.now() + 600e3)).run();
  const q = new URL(F.auth);
  q.searchParams.set("client_id", F.id(env));
  q.searchParams.set("response_type", "code");
  q.searchParams.set("redirect_uri", url.origin + "/auth/" + nom + "/retour");
  q.searchParams.set("scope", "openid email profile");
  q.searchParams.set("state", etat);
  q.searchParams.set("nonce", nonce);
  q.searchParams.set("code_challenge", await sha256b64url(verifier));
  q.searchParams.set("code_challenge_method", "S256");
  q.searchParams.set("prompt", "select_account");
  return redirection(q.toString());
}

async function oauthRetour(env, url, nom) {
  const F = FOURNISSEURS[nom], erreur = (c) => redirection("/connexion.html?erreur=" + c);
  const code = url.searchParams.get("code"), etat = url.searchParams.get("state");
  if (!code || !etat || etat.length > 64) return erreur("refus");
  // Usage unique atomique (comme le lien de connexion) : l'état est consommé par la requête qui le vérifie.
  const pris = await env.DB.prepare("UPDATE oauth_etats SET expire_le='2000-01-01 00:00:00' WHERE etat=? AND fournisseur=? AND expire_le > datetime('now')").bind(etat, nom).run();
  if (!pris.meta.changes) return erreur("expire");
  const e = await env.DB.prepare("SELECT * FROM oauth_etats WHERE etat=? AND fournisseur=?").bind(etat, nom).first();
  if (!e) return erreur("expire");
  let tok;
  try {
    const r = await fetch(F.token, {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: url.origin + "/auth/" + nom + "/retour", client_id: F.id(env), client_secret: F.secret(env), code_verifier: e.verifier })
    });
    tok = await r.json();
    if (!r.ok) return erreur("jeton");
  } catch { return erreur("jeton"); }
  // Jeton d'identité reçu directement du fournisseur en TLS (OpenID Connect § 3.1.3.7) : on contrôle ses revendications.
  const c = decodeJwt(tok && tok.id_token);
  if (!c || c.aud !== F.id(env) || !F.iss(c.iss) || !(c.exp * 1000 > Date.now()) || c.nonce !== e.nonce || !c.sub) return erreur("jeton");
  if (nom === "google" && c.email_verified === false) return erreur("email");
  const email = clean(String(c.email || c.preferred_username || ""), 160).toLowerCase();
  const uid = await trouverOuCreer(env, nom, String(c.sub), isEmail(email) ? email : null, clean(String(c.name || ""), 120));
  if (!uid) return erreur("suspendu");
  return redirection(e.retour || "/compte.html", await ouvrirSession(env, uid));
}

// ---------- abonnement : gratuit jusqu'au seuil de clients, puis Pro ----------
export const reglesAbonnement = (env) => ({
  seuil: Math.max(1, Number(env.SEUIL_CLIENTS) || 15), // clients différents servis sur 30 jours glissants
  jours: 30, grace: 30,
  prix: env.PRIX_PRO || "19 € HT / mois"
});
export async function etatAbonnement(env, siren, majBase = true) {
  const R = reglesAbonnement(env);
  const c = await env.DB.prepare(
    "SELECT COUNT(DISTINCT lower(email)) AS n FROM demandes_rdv WHERE siren=? AND statut IN ('acceptee','traitee') AND cree_le >= datetime('now', ?)"
  ).bind(siren, "-" + R.jours + " days").first();
  const clients = (c && c.n) || 0;
  let a = await env.DB.prepare("SELECT * FROM abonnements WHERE siren=?").bind(siren).first();
  const auj = today();
  const out = { clients, seuil: R.seuil, prix: R.prix, formule: (a && a.formule) || "gratuit", pro_jusquau: (a && a.pro_jusquau) || null, seuil_atteint_le: (a && a.seuil_atteint_le) || null };
  if (out.formule === "pro" && out.pro_jusquau && out.pro_jusquau >= auj) return Object.assign(out, { etat: "pro" });
  if (clients >= R.seuil) {
    if (!out.seuil_atteint_le) {
      out.seuil_atteint_le = auj;
      if (majBase) await env.DB.prepare("INSERT INTO abonnements (siren, seuil_atteint_le) VALUES (?,?) ON CONFLICT(siren) DO UPDATE SET seuil_atteint_le=excluded.seuil_atteint_le, maj_le=datetime('now')").bind(siren, auj).run();
    }
    const fin = addDays(out.seuil_atteint_le, R.grace);
    return Object.assign(out, { etat: auj <= fin ? "grace" : "limite", grace_jusquau: fin });
  }
  if (out.seuil_atteint_le && majBase) await env.DB.prepare("UPDATE abonnements SET seuil_atteint_le=NULL, maj_le=datetime('now') WHERE siren=?").bind(siren).run();
  out.seuil_atteint_le = null;
  return Object.assign(out, { etat: clients >= Math.ceil(R.seuil * 0.8) ? "seuil_proche" : "gratuit" });
}

// ---------- vitrine personnalisée ----------
const https = (s, max = 400) => { const v = clean(String(s || ""), max); return /^https:\/\/[^\s"'<>]+$/i.test(v) ? v : ""; };
const prix = (x) => { const n = Number(String(x ?? "").replace(",", ".")); return Number.isFinite(n) && n >= 0 && n <= 100000 && String(x ?? "").trim() !== "" ? Math.round(n * 100) / 100 : null; };
export const RESEAUX = ["instagram", "facebook", "tiktok", "youtube", "linkedin", "x", "pinterest"];
export const COULEURS = ["vert", "ocre", "bordeaux", "bleu", "ardoise"];
const OFFRES = ["promo", "offre", "nouveaute", "evenement"];
// Horaires de la semaine : { lun: [["07:00","13:00"],["15:00","19:30"]], … } — deux plages par jour au plus.
export const JOURS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
function horairesSemaine(h) {
  if (!h || typeof h !== "object") return null;
  const out = {};
  for (const j of JOURS) {
    const plages = (Array.isArray(h[j]) ? h[j] : []).slice(0, 2)
      .filter((x) => Array.isArray(x) && HEURE.test(x[0]) && HEURE.test(x[1]) && x[0] < x[1]).map((x) => [x[0], x[1]]);
    plages.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    if (plages.length === 2 && plages[1][0] < plages[0][1]) plages.pop(); // plages qui se chevauchent : on garde la première
    if (plages.length) out[j] = plages;
  }
  return Object.keys(out).length ? out : null;
}
// Fermeture exceptionnelle (congés, inventaire…) : du … au … + message court, affichée tant qu'elle n'est pas passée.
function fermeture(f) {
  if (!f || typeof f !== "object" || !isDate(f.du) || !isDate(f.au) || f.au < f.du) return null;
  return { du: f.du, au: f.au, message: clean(String(f.message || ""), 160) };
}
// Vidéo : YouTube, Vimeo ou Dailymotion (lecteur intégré, URL normalisée)
export function video(u) {
  const v = https(u);
  let m = v.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return { type: "youtube", id: m[1] };
  m = v.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d{5,12})/);
  if (m) return { type: "vimeo", id: m[1] };
  m = v.match(/^https:\/\/(?:www\.)?dailymotion\.com\/video\/([a-zA-Z0-9]{5,12})/);
  if (m) return { type: "dailymotion", id: m[1] };
  return null;
}
export function sanitizeVitrine(o) {
  if (!o || typeof o !== "object") return null;
  const t = (k, max) => clean(String(o[k] || ""), max);
  const arr = (k, max) => (Array.isArray(o[k]) ? o[k].slice(0, max) : []);
  const out = {
    accroche: t("accroche", 140), presentation: t("presentation", 3000), histoire: t("histoire", 1500),
    telephone: /^[+0-9 .()-]{6,20}$/.test(t("telephone", 20)) ? t("telephone", 20) : "",
    email_contact: isEmail(t("email_contact", 160)) ? t("email_contact", 160) : "",
    site: https(o.site, 200), horaires: t("horaires", 400), adresse_retrait: t("adresse_retrait", 200),
    couverture: https(o.couverture), couleur: COULEURS.includes(o.couleur) ? o.couleur : "vert",
    photos: arr("photos", 8).map((p) => ({ url: https(p && p.url), legende: clean(String((p && p.legende) || ""), 120) })).filter((p) => p.url),
    videos: arr("videos", 3).map((v) => video(typeof v === "string" ? v : v && v.url)).filter(Boolean),
    reseaux: {}, liens: arr("liens", 6).map((l) => ({ titre: clean(String((l && l.titre) || ""), 60), url: https(l && l.url) })).filter((l) => l.titre && l.url),
    produits: arr("produits", 40).map((p) => ({
      nom: clean(String((p && p.nom) || ""), 80), categorie: clean(String((p && p.categorie) || ""), 40),
      prix: prix(p && p.prix), unite: clean(String((p && p.unite) || ""), 30), description: clean(String((p && p.description) || ""), 200)
    })).filter((p) => p.nom),
    offres: arr("offres", 6).map((p) => ({
      type: OFFRES.includes(p && p.type) ? p.type : "offre", titre: clean(String((p && p.titre) || ""), 80), description: clean(String((p && p.description) || ""), 300),
      prix: prix(p && p.prix), prix_barre: prix(p && p.prix_barre), jusquau: isDate(p && p.jusquau) ? p.jusquau : ""
    })).filter((p) => p.titre),
    articles: arr("articles", 10).map((p) => ({ titre: clean(String((p && p.titre) || ""), 100), texte: clean(String((p && p.texte) || ""), 3000), date: isDate(p && p.date) ? p.date : today() })).filter((p) => p.titre && p.texte),
    specialites: arr("specialites", 8).map((s) => clean(String(s || ""), 40)).filter(Boolean),
    services: arr("services", 10).filter((x) => SERVICES.includes(x)),
    regimes: arr("regimes", 10).filter((x) => REGIMES.includes(x)),
    devis: o.devis !== false, commandes: o.commandes !== false,
    fermeture: fermeture(o.fermeture),
    horaires_semaine: horairesSemaine(o.horaires_semaine),
    faq: arr("faq", 8).map((x) => ({ q: clean(String((x && x.q) || ""), 150), r: clean(String((x && x.r) || ""), 600) })).filter((x) => x.q && x.r)
  };
  const rs = o.reseaux && typeof o.reseaux === "object" ? o.reseaux : {};
  for (const k of RESEAUX) { const v = https(rs[k], 200); if (v) out.reseaux[k] = v; }
  return out;
}
// Ce que le public voit : offres expirées retirées ; au-delà du seuil sans abonnement (après la grâce), vitrine de base.
export function vitrinePublique(v, etat) {
  if (!v) return null;
  const auj = today(), p = Object.assign({}, v);
  p.offres = (v.offres || []).filter((o) => !o.jusquau || o.jusquau >= auj);
  p.fermeture = v.fermeture && v.fermeture.au >= auj ? Object.assign({}, v.fermeture, { en_cours: v.fermeture.du <= auj }) : null;
  if (etat === "limite") {
    Object.assign(p, { produits: [], offres: [], articles: [], videos: [], liens: [], photos: (v.photos || []).slice(0, 3), limitee: true });
  }
  return p;
}
export async function lireVitrine(env, siren, publique = true) {
  const r = await env.DB.prepare("SELECT contenu, masquee, maj_le FROM vitrines WHERE siren=?").bind(siren).first();
  if (!r) return null;
  let v = null; try { v = JSON.parse(r.contenu); } catch { v = null; }
  if (!v) return null;
  if (!publique) return Object.assign(v, { masquee: !!r.masquee, maj_le: r.maj_le });
  if (r.masquee) return null;
  const a = await etatAbonnement(env, siren, false);
  return Object.assign(vitrinePublique(v, a.etat), { maj_le: r.maj_le });
}

// ---------- réponse à une demande (admin ou artisan) ----------
export async function repondreDemande(env, origin, id, statut, reponse, par, siren) {
  const where = siren ? "id=? AND siren=?" : "id=?";
  const binds = siren ? [id, siren] : [id];
  const d = await env.DB.prepare(`SELECT id, artisan, email, code, date_souhaitee FROM demandes_rdv WHERE ${where}`).bind(...binds).first();
  if (!d) return false;
  await env.DB.prepare("UPDATE demandes_rdv SET statut=?, reponse=COALESCE(NULLIF(?, ''), reponse), repondu_par=?, maj_le=datetime('now') WHERE id=?").bind(statut, reponse || "", par, id).run();
  if ((statut === "acceptee" || statut === "refusee") && d.email) {
    await notify(env, "Votre demande auprès de " + d.artisan + " : " + LIB_STATUT[statut],
      `Bonjour,\n\nVotre demande ${d.code || ""} du ${d.date_souhaitee || ""} auprès de ${d.artisan} a été ${LIB_STATUT[statut]}.\n${reponse ? ("\nMessage : " + reponse + "\n") : ""}\nSuivi : ${origin}/#suivi/${d.code || ""}\n\nL'équipe Providelly`, d.email);
  }
  return true;
}
// Nouvelle demande : prévenir l'établissement s'il a un espace actif (sans les coordonnées du client dans l'email).
export async function prevenirArtisan(env, origin, siren, artisan, type) {
  if (!siren) return;
  try {
    const c = await env.DB.prepare("SELECT u.email FROM comptes_artisans c JOIN utilisateurs u ON u.id=c.utilisateur_id WHERE c.siren=? AND c.statut='actif' AND u.statut='actif'").bind(siren).first();
    if (c && c.email) await notify(env, "Nouvelle demande sur Providelly — " + artisan, `Bonjour,\n\nVous avez reçu une nouvelle demande (${type || "demande"}).\nRépondez depuis votre espace : ${origin}/artisan.html\n\nL'équipe Providelly`, c.email);
  } catch { /* non bloquant */ }
}

// ---------- fil de messages d'une demande (client ↔ artisan, l'équipe peut intervenir) ----------
const NB_MESSAGES = (lecteur) => `(SELECT COUNT(*) FROM messages_demandes m WHERE m.demande_id=demandes_rdv.id) AS nb_messages, (SELECT COUNT(*) FROM messages_demandes m WHERE m.demande_id=demandes_rdv.id AND m.auteur<>'${lecteur}' AND m.lu_le IS NULL) AS non_lus`;
export async function filMessages(env, demandeId, lecteur) {
  const r = await env.DB.prepare("SELECT id, auteur, texte, cree_le FROM messages_demandes WHERE demande_id=? ORDER BY id LIMIT 200").bind(demandeId).all();
  if (lecteur !== "equipe") await env.DB.prepare("UPDATE messages_demandes SET lu_le=datetime('now') WHERE demande_id=? AND auteur<>? AND lu_le IS NULL").bind(demandeId, lecteur).run();
  return r.results;
}
// d : { id, code, artisan, siren, email, cree_le } ; renvoie un message d'erreur ou null.
export async function ajouterMessage(env, origin, d, auteur, texteBrut) {
  const texte = clean(String(texteBrut || ""), 1000);
  if (texte.length < 2) return "Message vide.";
  if (d.cree_le && d.cree_le < new Date(Date.now() - 180 * 864e5).toISOString().replace("T", " ").slice(0, 19)) return "Cette demande est trop ancienne pour recevoir des messages.";
  const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM messages_demandes WHERE demande_id=?").bind(d.id).first();
  if (n.n >= 200) return "Ce fil a atteint sa limite de messages.";
  await env.DB.prepare("INSERT INTO messages_demandes (demande_id, auteur, texte) VALUES (?,?,?)").bind(d.id, auteur, texte).run();
  try {
    if (auteur === "client") {
      const c = d.siren && await env.DB.prepare("SELECT u.email FROM comptes_artisans c JOIN utilisateurs u ON u.id=c.utilisateur_id WHERE c.siren=? AND c.statut='actif' AND u.statut='actif'").bind(d.siren).first();
      if (c && c.email) await notify(env, "Nouveau message du client — " + d.code, `Le client de la demande ${d.code} vous écrit :\n\n« ${texte} »\n\nRépondre : ${origin}/artisan.html`, c.email);
      else await notify(env, "Message client (espace non ouvert) — " + d.code, `Demande ${d.code} pour ${d.artisan} :\n\n« ${texte} »\n\nÀ transmettre depuis admin.html.`);
    } else {
      await notify(env, "Message de " + d.artisan + " — " + d.code, `Bonjour,\n\n${auteur === "equipe" ? "L'équipe Providelly" : d.artisan} vous écrit au sujet de votre demande ${d.code} :\n\n« ${texte} »\n\nRépondre : ${origin}/#suivi/${d.code}\n\nL'équipe Providelly`, d.email);
    }
  } catch { /* non bloquant */ }
  return null;
}

// ---------- offres du moment (accueil) : vitrines visibles, offres non expirées ----------
export async function offresDuMoment(env, departement) {
  const r = await env.DB.prepare("SELECT v.siren, v.contenu, a.nom, a.metier, a.ville, a.departement FROM vitrines v JOIN artisans_reels a ON a.siren=v.siren WHERE v.masquee=0" + (departement ? " AND a.departement=?" : "") + " ORDER BY v.maj_le DESC LIMIT 300")
    .bind(...(departement ? [departement] : [])).all();
  const auj = today(), out = [];
  for (const row of r.results) {
    let v; try { v = JSON.parse(row.contenu); } catch { continue; }
    const offres = (v.offres || []).filter((o) => !o.jusquau || o.jusquau >= auj);
    if (!offres.length) continue;
    if ((await etatAbonnement(env, row.siren, false)).etat === "limite") continue; // vitrine réduite : offres masquées
    for (const o of offres) out.push({ siren: row.siren, nom: row.nom, metier: row.metier, ville: row.ville, page: "/etablissement/" + row.siren + "-" + slug(row.nom), couleur: v.couleur || "vert", ...o });
    if (out.length >= 60) break;
  }
  out.sort((x, y) => (x.jusquau || "9999") < (y.jusquau || "9999") ? -1 : 1); // celles qui finissent bientôt d'abord
  return out.slice(0, 24);
}

// ---------- « Qui vend… ? » : recherche dans les produits, offres et spécialités des vitrines ----------
const norm = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
export async function rechercheProduits(env, q, departement) {
  const mots = norm(q).split(/[^a-z0-9]+/).filter((m) => m.length >= 2).slice(0, 5);
  if (!mots.length) return [];
  const r = await env.DB.prepare("SELECT v.siren, v.contenu, a.nom, a.metier, a.ville, a.departement FROM vitrines v JOIN artisans_reels a ON a.siren=v.siren WHERE v.masquee=0" + (departement ? " AND a.departement=?" : "") + " ORDER BY v.maj_le DESC LIMIT 500")
    .bind(...(departement ? [departement] : [])).all();
  const auj = today(), out = [];
  const colle = (...t) => { const n = norm(t.join(" ")); return mots.every((m) => n.includes(m)); };
  for (const row of r.results) {
    let v; try { v = JSON.parse(row.contenu); } catch { continue; }
    const base = { siren: row.siren, artisan: row.nom, metier: row.metier, ville: row.ville, page: "/etablissement/" + row.siren + "-" + slug(row.nom) };
    const limite = (await etatAbonnement(env, row.siren, false)).etat === "limite";
    if (!limite) {
      for (const pr of v.produits || []) if (colle(pr.nom, pr.categorie, pr.description)) out.push({ ...base, genre: "produit", nom: pr.nom, prix: pr.prix, unite: pr.unite, description: pr.description });
      for (const o of v.offres || []) if ((!o.jusquau || o.jusquau >= auj) && colle(o.titre, o.description)) out.push({ ...base, genre: "offre", nom: o.titre, prix: o.prix, description: o.description, jusquau: o.jusquau });
    }
    for (const sp of v.specialites || []) if (colle(sp)) out.push({ ...base, genre: "specialite", nom: sp });
    if (out.length >= 60) break;
  }
  return out.slice(0, 40);
}

// ---------- rappel la veille (tâche planifiée quotidienne) ----------
// Rendez-vous acceptés du lendemain (heure de Paris) : un email au client, un récapitulatif à chaque artisan.
export async function rappelsDeLaVeille(env, origin, maintenant = new Date()) {
  if (!env.RESEND_API_KEY) return { envoyes: 0, raison: "RESEND_API_KEY absent" };
  const jourParis = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(maintenant);
  const demain = addDays(jourParis, 1);
  const r = await env.DB.prepare("SELECT id, code, artisan, siren, email, type, creneau, reponse, devis_statut, devis_montant FROM demandes_rdv WHERE statut='acceptee' AND date_souhaitee=? LIMIT 500").bind(demain).all();
  let envoyes = 0; const parSiren = {};
  for (const d of r.results) {
    await notify(env, "Rappel : demain chez " + d.artisan, `Bonjour,\n\nPetit rappel : votre rendez-vous ${(d.type || "").split(" (")[0].toLowerCase()} chez ${d.artisan} est prévu demain${d.creneau && d.creneau !== "Indifférent" ? " (" + d.creneau.toLowerCase() + ")" : ""}.${d.reponse ? "\nMessage de l'artisan : " + d.reponse : ""}${d.devis_statut === "accepte" ? "\nDevis accepté : " + Number(d.devis_montant).toFixed(2).replace(".", ",") + " €, à régler sur place." : ""}\n\nUn empêchement ? Prévenez l'artisan ou annulez : ${origin}/#suivi/${d.code}\n\nL'équipe Providelly`, d.email);
    envoyes++;
    if (d.siren) (parSiren[d.siren] = parSiren[d.siren] || []).push(d);
  }
  for (const [siren, liste] of Object.entries(parSiren)) {
    const c = await env.DB.prepare("SELECT u.email FROM comptes_artisans c JOIN utilisateurs u ON u.id=c.utilisateur_id WHERE c.siren=? AND c.statut='actif' AND u.statut='actif'").bind(siren).first();
    if (!c || !c.email) continue;
    await notify(env, "Vos rendez-vous de demain (" + liste.length + ")", `Bonjour,\n\nRendez-vous acceptés pour demain :\n${liste.map((d) => "- " + d.code + " · " + (d.type || "").split(" (")[0] + (d.creneau ? " · " + d.creneau : "")).join("\n")}\n\nDétails : ${origin}/artisan.html\n\nL'équipe Providelly`, c.email);
    envoyes++;
  }
  return { envoyes, demain };
}

const CHAMPS_DEMANDE = "id, artisan, siren, type, regime, date_souhaitee, creneau, besoin, code, statut, reponse, repondu_par, devis_montant, devis_detail, devis_validite, devis_statut, cree_le, maj_le";

// Établissements actifs d'un compte ; `siren` choisit parmi eux.
async function comptesArtisan(env, uid) {
  const r = await env.DB.prepare("SELECT c.id, c.siren, c.statut, c.cree_le, a.nom, a.metier, a.ville FROM comptes_artisans c LEFT JOIN artisans_reels a ON a.siren=c.siren WHERE c.utilisateur_id=? ORDER BY c.id DESC").bind(uid).all();
  return r.results;
}
async function etablissement(env, uid, siren) {
  const r = await env.DB.prepare("SELECT siren FROM comptes_artisans WHERE utilisateur_id=? AND statut='actif'" + (siren ? " AND siren=?" : "") + " ORDER BY id LIMIT 1").bind(...(siren ? [uid, siren] : [uid])).first();
  return r ? r.siren : null;
}

// ---------- routes publiques et espaces ----------
export async function routesComptes(request, env, url, ctx) {
  const path = url.pathname, M = request.method;

  // Connexion OpenID Connect
  const mo = path.match(/^\/auth\/(google|microsoft)(\/retour)?$/);
  if (mo && M === "GET") {
    if (await rateLimited(env, request, "auth", 20)) return redirection("/connexion.html?erreur=trop");
    return mo[2] ? oauthRetour(env, url, mo[1]) : oauthDebut(env, url, mo[1]);
  }
  if (!path.startsWith("/api/compte/") && !path.startsWith("/api/espace/") && path !== "/api/vitrine" && path !== "/api/vue") return null;

  // Vitrine publique d'un établissement + compteur de vues (agrégé par jour, sans donnée personnelle)
  if (path === "/api/vitrine" && M === "GET") {
    const siren = clean(url.searchParams.get("siren") || "", 9);
    if (!isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
    return json({ ok: true, vitrine: await lireVitrine(env, siren) });
  }
  if (path === "/api/vue" && M === "POST") {
    const b = await readJson(request); const siren = b && clean(String(b.siren || ""), 9);
    if (!isSiren(siren)) return json({ ok: false }, 400);
    if (!(await rateLimited(env, request, "vue" + siren, 2))) {
      await env.DB.prepare("INSERT INTO vues_fiches (siren, jour, n) VALUES (?,?,1) ON CONFLICT(siren, jour) DO UPDATE SET n=n+1").bind(siren, today()).run();
    }
    return json({ ok: true });
  }

  // Qui suis-je ? (et quelles méthodes de connexion sont actives)
  if (path === "/api/compte/moi" && M === "GET") {
    const u = await utilisateurCourant(env, request);
    if (!u) return json({ ok: true, connecte: false, fournisseurs: fournisseursActifs(env) });
    return json({ ok: true, connecte: true, utilisateur: { email: u.email, nom: u.nom, fournisseur: u.fournisseur }, etablissements: await comptesArtisan(env, u.id), fournisseurs: fournisseursActifs(env) });
  }

  // Lien de connexion par email (réponse identique que l'adresse soit connue ou non)
  if (path === "/api/compte/lien" && M === "POST") {
    if (!origineOk(request, url)) return interdit();
    if (await rateLimited(env, request, "lien", 5)) return tooMany();
    const b = await readJson(request); const email = clean(String((b && b.email) || ""), 160).toLowerCase();
    if (!isEmail(email)) return json({ ok: false, error: "Email invalide." }, 400);
    if (env.RESEND_API_KEY) {
      const uid = await trouverOuCreer(env, "email", email, email, null);
      if (uid) {
        const lien = await creerJeton(env, uid, "email", url, retourSur(b && b.retour));
        await notify(env, "Votre lien de connexion Providelly", `Bonjour,\n\nPour vous connecter à Providelly, ouvrez ce lien (valable 15 minutes, une seule fois) :\n${lien}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.\n\nL'équipe Providelly`, email);
      }
    }
    return json({ ok: true, envoi_actif: !!env.RESEND_API_KEY, message: "Si l'adresse est valide, un lien de connexion vient d'y être envoyé." });
  }
  if (path === "/api/compte/session" && M === "POST") {
    if (!origineOk(request, url)) return interdit();
    if (await rateLimited(env, request, "session", 10)) return tooMany();
    const b = await readJson(request); const jeton = clean(String((b && b.jeton) || ""), 100);
    if (jeton.length < 20) return json({ ok: false, error: "Lien invalide." }, 401);
    const h = await sha256(jeton);
    // Usage unique atomique : le jeton est marqué utilisé dans la même requête qui le vérifie (double clic, deux onglets).
    const pris = await env.DB.prepare("UPDATE jetons_connexion SET utilise_le=datetime('now') WHERE hash=? AND utilise_le IS NULL AND expire_le > datetime('now')").bind(h).run();
    if (!pris.meta.changes) return json({ ok: false, error: "Lien expiré ou déjà utilisé." }, 401);
    const j = await env.DB.prepare("SELECT utilisateur_id FROM jetons_connexion WHERE hash=?").bind(h).first();
    const u = await env.DB.prepare("SELECT statut FROM utilisateurs WHERE id=?").bind(j.utilisateur_id).first();
    if (!u || u.statut !== "actif") return json({ ok: false, error: "Compte suspendu." }, 401);
    return json({ ok: true, retour: retourSur(b && b.retour) }, 200, { "set-cookie": await ouvrirSession(env, j.utilisateur_id) });
  }
  if (path === "/api/compte/deconnexion" && M === "POST") {
    if (!origineOk(request, url)) return interdit();
    const brut = lireCookie(request, COOKIE);
    if (brut) await env.DB.prepare("UPDATE sessions SET revoquee_le=datetime('now') WHERE hash=?").bind(await sha256(brut)).run();
    return json({ ok: true }, 200, { "set-cookie": cookieSession("", 0) });
  }

  // Tout le reste exige une session
  const u = await utilisateurCourant(env, request);
  if (!u) return nonConnecte();
  if (M === "POST" && !origineOk(request, url)) return interdit();

  // ===== Espace particulier =====
  if (path === "/api/compte/demandes" && M === "GET") {
    const r = await env.DB.prepare(`SELECT ${CHAMPS_DEMANDE}, ${NB_MESSAGES("client")} FROM demandes_rdv WHERE utilisateur_id=? ORDER BY id DESC LIMIT 200`).bind(u.id).all();
    return json({ ok: true, items: r.results.map((d) => Object.assign(d, { libelle: LIB_STATUT[d.statut] || d.statut })) });
  }
  // Rattacher une demande faite sans compte : le code de suivi prouve qu'elle est à vous.
  if (path === "/api/compte/rattacher" && M === "POST") {
    if (await rateLimited(env, request, "ratt", 10)) return tooMany();
    const b = await readJson(request); const code = clean(String((b && b.code) || ""), 12).toUpperCase();
    if (!/^TD-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(code)) return json({ ok: false, error: "Code invalide (format TD-XXXX-XXXX)." }, 400);
    const r = await env.DB.prepare("UPDATE demandes_rdv SET utilisateur_id=? WHERE code=? AND (utilisateur_id IS NULL OR utilisateur_id=?)").bind(u.id, code, u.id).run();
    return r.meta.changes ? json({ ok: true }) : json({ ok: false, error: "Aucune demande avec ce code." }, 404);
  }
  if (path === "/api/compte/devis" && M === "POST") {
    const b = await readJson(request); const id = Number(b && b.id), decision = b && b.decision;
    if (!Number.isInteger(id) || !["accepte", "refuse"].includes(decision)) return json({ ok: false, error: "Requête invalide." }, 400);
    const d = await env.DB.prepare("SELECT id, siren, artisan, code FROM demandes_rdv WHERE id=? AND utilisateur_id=? AND devis_statut='propose'").bind(id, u.id).first();
    if (!d) return json({ ok: false, error: "Devis introuvable." }, 404);
    await env.DB.prepare("UPDATE demandes_rdv SET devis_statut=?, maj_le=datetime('now') WHERE id=?").bind(decision, id).run();
    const c = d.siren && await env.DB.prepare("SELECT u.email FROM comptes_artisans c JOIN utilisateurs u ON u.id=c.utilisateur_id WHERE c.siren=? AND c.statut='actif'").bind(d.siren).first();
    await notify(env, "Devis " + (decision === "accepte" ? "accepté" : "refusé") + " — " + d.code, `Le client a ${decision === "accepte" ? "accepté" : "refusé"} le devis de la demande ${d.code}.\nEspace : ${siteUrl(env, url)}/artisan.html`, c && c.email);
    return json({ ok: true });
  }
  // Actus de mes artisans favoris : offres en cours et actualités récentes de leurs vitrines
  if (path === "/api/compte/actus" && M === "GET") {
    const f = await env.DB.prepare("SELECT f.siren, a.nom, a.ville FROM favoris f JOIN artisans_reels a ON a.siren=f.siren WHERE f.utilisateur_id=? LIMIT 100").bind(u.id).all();
    const items = [], limite = addDays(today(), -60);
    for (const x of f.results) {
      const v = await lireVitrine(env, x.siren);
      if (!v) continue;
      const page = "/etablissement/" + x.siren + "-" + slug(x.nom);
      for (const o of v.offres || []) items.push({ genre: "offre", nom: x.nom, ville: x.ville, page, titre: o.titre, texte: o.description, prix: o.prix, prix_barre: o.prix_barre, date: o.jusquau || "", type: o.type });
      for (const a of v.articles || []) if (a.date >= limite) items.push({ genre: "article", nom: x.nom, ville: x.ville, page, titre: a.titre, texte: a.texte.slice(0, 300), date: a.date });
      if (v.fermeture) items.push({ genre: "fermeture", nom: x.nom, ville: x.ville, page, titre: "Fermeture exceptionnelle", texte: v.fermeture.message || "", date: v.fermeture.du, au: v.fermeture.au });
    }
    items.sort((a, b) => (a.genre === "article" ? b.date.localeCompare(a.date) : 0) || (a.genre < b.genre ? -1 : 1));
    return json({ ok: true, items: items.slice(0, 60), favoris: f.results.length });
  }
  if (path === "/api/compte/favoris" && M === "GET") {
    const r = await env.DB.prepare("SELECT f.siren, a.nom, a.metier, a.ville FROM favoris f LEFT JOIN artisans_reels a ON a.siren=f.siren WHERE f.utilisateur_id=? ORDER BY f.cree_le DESC LIMIT 200").bind(u.id).all();
    return json({ ok: true, items: r.results });
  }
  if (path === "/api/compte/favoris" && M === "POST") {
    const b = await readJson(request); const siren = clean(String((b && b.siren) || ""), 9);
    if (!isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
    if (b.actif === false) await env.DB.prepare("DELETE FROM favoris WHERE utilisateur_id=? AND siren=?").bind(u.id, siren).run();
    else await env.DB.prepare("INSERT OR IGNORE INTO favoris (utilisateur_id, siren) VALUES (?,?)").bind(u.id, siren).run();
    return json({ ok: true });
  }

  // ===== Espace artisan =====
  // Demander l'accès à un établissement : l'équipe vérifie puis valide.
  if (path === "/api/espace/rattacher" && M === "POST") {
    if (await rateLimited(env, request, "rattE", 5)) return tooMany();
    const b = await readJson(request); const siren = clean(String((b && b.siren) || "").replace(/\s/g, ""), 9);
    if (!isSiren(siren)) return json({ ok: false, error: "SIREN invalide (9 chiffres)." }, 400);
    const a = await env.DB.prepare("SELECT nom FROM artisans_reels WHERE siren=?").bind(siren).first();
    if (!a) return json({ ok: false, error: "Établissement introuvable dans l'annuaire. Écrivez-nous via la messagerie." }, 404);
    const actif = await env.DB.prepare("SELECT utilisateur_id FROM comptes_artisans WHERE siren=? AND statut='actif'").bind(siren).first();
    if (actif && actif.utilisateur_id !== u.id) return json({ ok: false, error: "Cet établissement a déjà un espace. Contactez-nous via la messagerie si c'est une erreur." }, 409);
    if (actif) return json({ ok: true, deja: true });
    const att = await env.DB.prepare("SELECT COUNT(*) AS n FROM comptes_artisans WHERE utilisateur_id=? AND statut='en_attente'").bind(u.id).first();
    if (att.n >= 3) return json({ ok: false, error: "Vous avez déjà 3 demandes en attente." }, 429);
    const ex = await env.DB.prepare("SELECT id FROM comptes_artisans WHERE utilisateur_id=? AND siren=? AND statut='en_attente'").bind(u.id, siren).first();
    if (!ex) await env.DB.prepare("INSERT INTO comptes_artisans (utilisateur_id, siren, preuve) VALUES (?,?,?)").bind(u.id, siren, clean(String((b && b.preuve) || ""), 300)).run();
    await notify(env, "Demande d'espace artisan — " + a.nom, `SIREN ${siren} (${a.nom})\nCompte : ${u.email || u.fournisseur}\nPreuve proposée : ${clean(String((b && b.preuve) || ""), 300)}\nÀ vérifier dans admin.html, onglet Comptes.`);
    return json({ ok: true, en_attente: true });
  }

  if (!path.startsWith("/api/espace/")) return json({ ok: false, error: "Route inconnue." }, 404);
  const siren = await etablissement(env, u.id, clean(url.searchParams.get("siren") || "", 9) || null);
  if (!siren) return json({ ok: false, error: "Aucun établissement validé pour ce compte.", rattacher: true }, 403);

  if (path === "/api/espace/tableau" && M === "GET") {
    const fiche = await env.DB.prepare("SELECT * FROM artisans_reels WHERE siren=?").bind(siren).first();
    const vues = await env.DB.prepare("SELECT jour, n FROM vues_fiches WHERE siren=? AND jour >= ? ORDER BY jour").bind(siren, addDays(today(), -29)).all();
    const st = await env.DB.prepare("SELECT statut, COUNT(*) AS n FROM demandes_rdv WHERE siren=? GROUP BY statut").bind(siren).all();
    const parStatut = {}; for (const r of st.results) parStatut[r.statut] = r.n;
    const d30 = await env.DB.prepare("SELECT COUNT(*) AS n FROM demandes_rdv WHERE siren=? AND cree_le >= datetime('now','-30 days')").bind(siren).first();
    const delai = await env.DB.prepare("SELECT AVG((julianday(maj_le)-julianday(cree_le))*24) AS h FROM demandes_rdv WHERE siren=? AND repondu_par IS NOT NULL AND maj_le IS NOT NULL").bind(siren).first();
    const dv = await env.DB.prepare("SELECT devis_statut, COUNT(*) AS n, SUM(devis_montant) AS montant FROM demandes_rdv WHERE siren=? AND devis_statut IS NOT NULL GROUP BY devis_statut").bind(siren).all();
    const parJour = await env.DB.prepare("SELECT substr(cree_le,1,10) AS jour, COUNT(*) AS n FROM demandes_rdv WHERE siren=? AND cree_le >= datetime('now','-30 days') GROUP BY jour").bind(siren).all();
    const decidees = (parStatut.acceptee || 0) + (parStatut.traitee || 0) + (parStatut.refusee || 0);
    const vitrine = await lireVitrine(env, siren, false);
    const msgs = await env.DB.prepare("SELECT COUNT(*) AS n FROM messages_demandes m JOIN demandes_rdv d ON d.id=m.demande_id WHERE d.siren=? AND m.auteur<>'artisan' AND m.lu_le IS NULL").bind(siren).first();
    return json({
      ok: true, siren, fiche,
      indicateurs: {
        vues_30j: vues.results.reduce((s, r) => s + r.n, 0), vues: vues.results, demandes_par_jour: parJour.results,
        demandes_30j: d30.n, par_statut: parStatut, messages_non_lus: msgs.n,
        taux_acceptation: decidees ? Math.round(100 * ((parStatut.acceptee || 0) + (parStatut.traitee || 0)) / decidees) : null,
        delai_reponse_h: delai && delai.h != null ? Math.round(delai.h * 10) / 10 : null,
        devis: dv.results,
        vitrine_remplie: vitrine ? ["accroche", "presentation", "horaires", "telephone"].filter((k) => vitrine[k]).length + (vitrine.photos.length ? 1 : 0) + (vitrine.produits.length ? 1 : 0) : 0
      },
      abonnement: await etatAbonnement(env, siren),
      lien_public: siteUrl(env, url) + "/etablissement/" + siren + "-" + slug(fiche && fiche.nom)
    });
  }
  if (path === "/api/espace/demandes" && M === "GET") {
    const statut = clean(url.searchParams.get("statut") || "", 20);
    const r = await env.DB.prepare(`SELECT ${CHAMPS_DEMANDE}, email, tel, ${NB_MESSAGES("artisan")} FROM demandes_rdv WHERE siren=?${STATUTS_RDV.includes(statut) ? " AND statut=?" : ""} ORDER BY id DESC LIMIT 300`)
      .bind(...(STATUTS_RDV.includes(statut) ? [siren, statut] : [siren])).all();
    return json({ ok: true, items: r.results });
  }
  if (path === "/api/espace/demandes/repondre" && M === "POST") {
    const b = await readJson(request); const id = Number(b && b.id), statut = clean(String((b && b.statut) || ""), 20);
    if (!Number.isInteger(id) || !["acceptee", "refusee", "traitee"].includes(statut)) return json({ ok: false, error: "Requête invalide." }, 400);
    const ok = await repondreDemande(env, siteUrl(env, url), id, statut, clean(String(b.reponse || ""), 600), "artisan", siren);
    return ok ? json({ ok: true }) : json({ ok: false, error: "Demande introuvable." }, 404);
  }
  if (path === "/api/espace/demandes/devis" && M === "POST") {
    const b = await readJson(request); const id = Number(b && b.id), montant = prix(b && b.montant), detail = clean(String((b && b.detail) || ""), 1500);
    const validite = isDate(b && b.validite) ? b.validite : addDays(today(), 30);
    if (!Number.isInteger(id) || montant == null || detail.length < 5) return json({ ok: false, error: "Montant et détail du devis requis." }, 400);
    const d = await env.DB.prepare("SELECT email, code, artisan FROM demandes_rdv WHERE id=? AND siren=?").bind(id, siren).first();
    if (!d) return json({ ok: false, error: "Demande introuvable." }, 404);
    await env.DB.prepare("UPDATE demandes_rdv SET devis_montant=?, devis_detail=?, devis_validite=?, devis_statut='propose', statut=CASE WHEN statut='nouvelle' THEN 'acceptee' ELSE statut END, repondu_par='artisan', maj_le=datetime('now') WHERE id=?")
      .bind(montant, detail, validite, id).run();
    await notify(env, "Devis de " + d.artisan + " — " + montant.toFixed(2).replace(".", ",") + " €",
      `Bonjour,\n\n${d.artisan} vous propose un devis pour votre demande ${d.code} :\n\n${detail}\n\nMontant : ${montant.toFixed(2).replace(".", ",")} € (valable jusqu'au ${validite.split("-").reverse().join("/")}).\nRéglé directement chez l'artisan : Providelly ne prend aucun paiement.\n\nConsulter : ${siteUrl(env, url)}/#suivi/${d.code}\n\nL'équipe Providelly`, d.email);
    return json({ ok: true });
  }
  // Export des demandes (Excel) et agenda des rendez-vous acceptés (Google Agenda, Outlook, téléphone)
  if (path === "/api/espace/messages" && (M === "GET" || M === "POST")) {
    const b = M === "POST" ? await readJson(request) : null;
    const id = Number(M === "POST" ? b && b.id : url.searchParams.get("id"));
    const d = Number.isInteger(id) && await env.DB.prepare("SELECT id, code, artisan, siren, email, cree_le FROM demandes_rdv WHERE id=? AND siren=?").bind(id, siren).first();
    if (!d) return json({ ok: false, error: "Demande introuvable." }, 404);
    if (M === "POST") {
      if (await rateLimited(env, request, "msgA", 20)) return tooMany();
      const err = await ajouterMessage(env, siteUrl(env, url), d, "artisan", b.texte);
      if (err) return json({ ok: false, error: err }, 400);
    }
    return json({ ok: true, items: await filMessages(env, d.id, "artisan") });
  }
  if (path === "/api/espace/demandes.csv" && M === "GET") {
    const r = await env.DB.prepare(`SELECT ${CHAMPS_DEMANDE}, email, tel FROM demandes_rdv WHERE siren=? ORDER BY id DESC LIMIT 5000`).bind(siren).all();
    const lignes = [["Code", "Reçue le", "Objet", "Date souhaitée", "Créneau", "Régime", "Besoin", "Statut", "Réponse", "Devis (€)", "Devis", "Email client", "Téléphone"]];
    for (const d of r.results) lignes.push([d.code, d.cree_le, d.type, d.date_souhaitee, d.creneau, d.regime, d.besoin, LIB_STATUT[d.statut] || d.statut, d.reponse, d.devis_montant == null ? "" : String(d.devis_montant).replace(".", ","), d.devis_statut || "", d.email, d.tel]);
    return reponseFichier(csv(lignes), "text/csv", `demandes-providelly-${siren}-${today()}.csv`);
  }
  if (path === "/api/espace/agenda.ics" && M === "GET") {
    const r = await env.DB.prepare("SELECT id, code, type, date_souhaitee, creneau, besoin, regime, email, tel, devis_montant, devis_statut FROM demandes_rdv WHERE siren=? AND statut IN ('acceptee','traitee') AND date_souhaitee >= ? ORDER BY date_souhaitee LIMIT 500")
      .bind(siren, addDays(today(), -60)).all();
    const base = siteUrl(env, url);
    const ev = r.results.filter((d) => isDate(d.date_souhaitee)).map((d) => icsEvenement({
      uid: "rdv-" + d.id + "@providelly", date: d.date_souhaitee, creneau: d.creneau, titre: (d.type || "Rendez-vous").split(" (")[0] + " — " + d.code,
      description: [d.besoin, d.regime ? "Régime : " + d.regime : "", "Client : " + (d.email || "") + (d.tel ? " · " + d.tel : ""), d.devis_statut === "accepte" ? "Devis accepté : " + d.devis_montant + " €" : ""].filter(Boolean).join("\n"),
      url: base + "/artisan.html"
    }));
    return reponseFichier(icsCalendrier("Providelly — rendez-vous", ev), "text/calendar", "agenda-providelly.ics");
  }
  if (path === "/api/espace/vitrine" && M === "GET") {
    return json({ ok: true, vitrine: await lireVitrine(env, siren, false) });
  }
  if (path === "/api/espace/vitrine" && M === "POST") {
    if (await rateLimited(env, request, "vit", 20)) return tooMany();
    const b = await readJson(request, 60000);
    const v = sanitizeVitrine(b && b.vitrine);
    if (!v) return json({ ok: false, error: "Contenu invalide." }, 400);
    await env.DB.prepare("INSERT INTO vitrines (siren, contenu, maj_le) VALUES (?,?,datetime('now')) ON CONFLICT(siren) DO UPDATE SET contenu=excluded.contenu, maj_le=excluded.maj_le")
      .bind(siren, JSON.stringify(v)).run();
    const f = await env.DB.prepare("SELECT nom FROM artisans_reels WHERE siren=?").bind(siren).first();
    const page = siteUrl(env, url) + "/etablissement/" + siren + "-" + slug(f && f.nom);
    if (ctx && env.INDEXNOW_KEY) ctx.waitUntil(indexNow(env, url, [page]));
    return json({ ok: true, vitrine: v, page });
  }
  // Signes de qualité / agrément : ils engagent la confiance du site, donc validation par l'équipe.
  if (path === "/api/espace/fiche" && M === "POST") {
    const b = await readJson(request); const champs = sanitizeChamps(b && b.champs);
    if (!champs) return json({ ok: false, error: "Aucun champ valide." }, 400);
    const f = await env.DB.prepare("SELECT nom FROM artisans_reels WHERE siren=?").bind(siren).first();
    await env.DB.prepare("INSERT INTO modifications (artisan_id, artisan_nom, email, champs) VALUES (?,?,?,?)")
      .bind(Number(siren), "[espace vérifié] " + ((f && f.nom) || siren), u.email || "", JSON.stringify(champs)).run();
    return json({ ok: true });
  }
  return json({ ok: false, error: "Route inconnue." }, 404);
}

async function creerJeton(env, uid, par, url, retour) {
  const jeton = aleatoire(32);
  await env.DB.prepare("INSERT INTO jetons_connexion (hash, utilisateur_id, expire_le, cree_par) VALUES (?,?,?,?)")
    .bind(await sha256(jeton), uid, sqlDate(Date.now() + (par === "admin" ? 72 * 3600e3 : 900e3)), par).run();
  return url.origin + "/connexion.html#jeton=" + jeton + (retour ? "&retour=" + encodeURIComponent(retour) : "");
}

// IndexNow (Bing, Yandex, Seznam…) : signale une page mise à jour. Google ne l'utilise pas (sitemap + Search Console).
export async function indexNow(env, url, urls) {
  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST", headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(siteUrl(env, url)).host, key: env.INDEXNOW_KEY, keyLocation: siteUrl(env, url) + "/" + env.INDEXNOW_KEY + ".txt", urlList: urls })
    });
  } catch { /* non bloquant */ }
}

// ---------- routes admin (jeton déjà vérifié par index.js) ----------
export async function routesAdminComptes(request, env, url) {
  const path = url.pathname, M = request.method;
  if (path === "/api/admin/comptes" && M === "GET") {
    const r = await env.DB.prepare(
      "SELECT c.*, u.email, u.fournisseur, u.nom AS personne, a.nom AS etablissement, a.ville FROM comptes_artisans c " +
      "JOIN utilisateurs u ON u.id=c.utilisateur_id LEFT JOIN artisans_reels a ON a.siren=c.siren ORDER BY CASE c.statut WHEN 'en_attente' THEN 0 ELSE 1 END, c.id DESC LIMIT 300").all();
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM utilisateurs").first();
    return json({ ok: true, items: r.results, utilisateurs: n.n });
  }
  if (path === "/api/admin/comptes/decider" && M === "POST") {
    const b = await readJson(request); const id = Number(b && b.id), statut = b && b.statut;
    if (!Number.isInteger(id) || !["actif", "refuse", "suspendu"].includes(statut)) return json({ ok: false, error: "Requête invalide." }, 400);
    const c = await env.DB.prepare("SELECT c.*, u.email FROM comptes_artisans c JOIN utilisateurs u ON u.id=c.utilisateur_id WHERE c.id=?").bind(id).first();
    if (!c) return json({ ok: false, error: "Introuvable." }, 404);
    const verification = ["domaine", "rappel", "visite", "autre"].includes(b.verification) ? b.verification : null;
    if (statut === "actif") {
      if (!verification) return json({ ok: false, error: "Indiquez comment l'identité a été vérifiée." }, 400);
      const autre = await env.DB.prepare("SELECT id FROM comptes_artisans WHERE siren=? AND statut='actif' AND id<>?").bind(c.siren, id).first();
      if (autre) return json({ ok: false, error: "Un autre compte est déjà actif pour ce SIREN." }, 409);
    }
    await env.DB.prepare("UPDATE comptes_artisans SET statut=?, verification=COALESCE(?, verification), note=COALESCE(NULLIF(?, ''), note), decide_le=datetime('now') WHERE id=?")
      .bind(statut, verification, clean(String(b.note || ""), 300), id).run();
    if (statut === "actif") await notify(env, "Votre espace artisan Providelly est ouvert", `Bonjour,\n\nVotre établissement (SIREN ${c.siren}) est rattaché à votre compte.\nConnectez-vous : ${siteUrl(env, url)}/artisan.html\n\nL'équipe Providelly`, c.email);
    return json({ ok: true });
  }
  // Repli sans email : l'équipe transmet elle-même un lien de connexion (valable 72 h, une fois).
  if (path === "/api/admin/comptes/lien" && M === "POST") {
    const b = await readJson(request); const uid = Number(b && b.utilisateur_id);
    if (!Number.isInteger(uid)) return json({ ok: false, error: "utilisateur_id requis." }, 400);
    const u = await env.DB.prepare("SELECT id FROM utilisateurs WHERE id=?").bind(uid).first();
    if (!u) return json({ ok: false, error: "Introuvable." }, 404);
    return json({ ok: true, lien: await creerJeton(env, uid, "admin", url, "/artisan.html") });
  }
  // Ouvrir directement un espace depuis une inscription (artisan sans compte Google/Microsoft)
  if (path === "/api/admin/comptes/ouvrir" && M === "POST") {
    const b = await readJson(request); const iid = Number(b && b.inscription_id);
    const verification = ["domaine", "rappel", "visite", "autre"].includes(b && b.verification) ? b.verification : null;
    if (!Number.isInteger(iid) || !verification) return json({ ok: false, error: "Inscription et mode de vérification requis." }, 400);
    const i = await env.DB.prepare("SELECT * FROM inscriptions WHERE id=?").bind(iid).first();
    if (!i || !isSiren(i.siren || "")) return json({ ok: false, error: "Inscription sans SIREN valide." }, 400);
    if (await env.DB.prepare("SELECT id FROM comptes_artisans WHERE siren=? AND statut='actif'").bind(i.siren).first()) return json({ ok: false, error: "Un compte est déjà actif pour ce SIREN." }, 409);
    const email = String(i.email).toLowerCase();
    const uid = await trouverOuCreer(env, "email", email, email, null);
    await env.DB.prepare("INSERT INTO comptes_artisans (utilisateur_id, siren, statut, verification, note, decide_le) VALUES (?,?,'actif',?,?,datetime('now'))")
      .bind(uid, i.siren, verification, clean(String(b.note || ""), 300)).run();
    await env.DB.prepare("UPDATE inscriptions SET statut='traitee' WHERE id=?").bind(iid).run();
    return json({ ok: true, lien: await creerJeton(env, uid, "admin", url, "/artisan.html") });
  }
  if (path === "/api/admin/abonnements" && M === "GET") {
    const r = await env.DB.prepare(
      "SELECT DISTINCT x.siren, a.nom, a.ville FROM (SELECT siren FROM comptes_artisans WHERE statut='actif' UNION SELECT siren FROM abonnements) x LEFT JOIN artisans_reels a ON a.siren=x.siren LIMIT 500").all();
    const items = [];
    for (const row of r.results) items.push(Object.assign(row, await etatAbonnement(env, row.siren, false)));
    items.sort((p, q) => q.clients - p.clients);
    return json({ ok: true, regles: reglesAbonnement(env), items });
  }
  if (path === "/api/admin/abonnements" && M === "POST") {
    const b = await readJson(request); const siren = clean(String((b && b.siren) || ""), 9);
    if (!isSiren(siren) || !["gratuit", "pro"].includes(b.formule)) return json({ ok: false, error: "Requête invalide." }, 400);
    const fin = b.formule === "pro" ? (isDate(b.pro_jusquau) ? b.pro_jusquau : addDays(today(), 31)) : null;
    await env.DB.prepare("INSERT INTO abonnements (siren, formule, pro_jusquau, note) VALUES (?,?,?,?) ON CONFLICT(siren) DO UPDATE SET formule=excluded.formule, pro_jusquau=excluded.pro_jusquau, note=COALESCE(excluded.note, note), maj_le=datetime('now')")
      .bind(siren, b.formule, fin, clean(String(b.note || ""), 300) || null).run();
    return json({ ok: true, pro_jusquau: fin });
  }
  // Vue d'ensemble pour l'équipe : comptes, espaces, demandes, devis, vues, abonnements
  // L'équipe lit le fil d'une demande et peut y écrire (transmission pendant la phase pilote, artisans sans espace)
  if (path === "/api/admin/messages" && (M === "GET" || M === "POST")) {
    const b = M === "POST" ? await readJson(request) : null;
    const id = Number(M === "POST" ? b && b.id : url.searchParams.get("id"));
    const d = Number.isInteger(id) && await env.DB.prepare("SELECT id, code, artisan, siren, email, cree_le FROM demandes_rdv WHERE id=?").bind(id).first();
    if (!d) return json({ ok: false, error: "Demande introuvable." }, 404);
    if (M === "POST") { const err = await ajouterMessage(env, siteUrl(env, url), d, "equipe", b.texte); if (err) return json({ ok: false, error: err }, 400); }
    return json({ ok: true, items: await filMessages(env, d.id, "equipe") });
  }
  if (path === "/api/admin/stats" && M === "GET") {
    const un = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).first()) || {};
    const [u, u30, ca, cat, d30, dv, vues, vit, pro, fav] = await Promise.all([
      un("SELECT COUNT(*) AS n FROM utilisateurs"),
      un("SELECT COUNT(*) AS n FROM utilisateurs WHERE cree_le >= datetime('now','-30 days')"),
      un("SELECT COUNT(*) AS n FROM comptes_artisans WHERE statut='actif'"),
      un("SELECT COUNT(*) AS n FROM comptes_artisans WHERE statut='en_attente'"),
      un("SELECT COUNT(*) AS n, SUM(CASE WHEN statut IN ('acceptee','traitee') THEN 1 ELSE 0 END) AS abouties, SUM(CASE WHEN repondu_par='artisan' THEN 1 ELSE 0 END) AS par_artisan FROM demandes_rdv WHERE cree_le >= datetime('now','-30 days')"),
      un("SELECT COUNT(*) AS n, SUM(CASE WHEN devis_statut='accepte' THEN 1 ELSE 0 END) AS acceptes, SUM(CASE WHEN devis_statut='accepte' THEN devis_montant ELSE 0 END) AS montant FROM demandes_rdv WHERE devis_statut IS NOT NULL"),
      un("SELECT COALESCE(SUM(n),0) AS n, COUNT(DISTINCT siren) AS fiches FROM vues_fiches WHERE jour >= ?", addDays(today(), -29)),
      un("SELECT COUNT(*) AS n, SUM(masquee) AS masquees FROM vitrines"),
      un("SELECT COUNT(*) AS n FROM abonnements WHERE formule='pro' AND pro_jusquau >= ?", today()),
      un("SELECT COUNT(*) AS n FROM favoris")
    ]);
    const parJour = await env.DB.prepare("SELECT substr(cree_le,1,10) AS jour, COUNT(*) AS n FROM demandes_rdv WHERE cree_le >= datetime('now','-30 days') GROUP BY jour ORDER BY jour").all();
    const top = await env.DB.prepare("SELECT v.siren, a.nom, a.ville, SUM(v.n) AS n FROM vues_fiches v LEFT JOIN artisans_reels a ON a.siren=v.siren WHERE v.jour >= ? GROUP BY v.siren ORDER BY n DESC LIMIT 10").bind(addDays(today(), -29)).all();
    return json({ ok: true, stats: {
      utilisateurs: u.n || 0, utilisateurs_30j: u30.n || 0, espaces_actifs: ca.n || 0, espaces_a_verifier: cat.n || 0,
      demandes_30j: d30.n || 0, abouties_30j: d30.abouties || 0, repondues_par_artisan_30j: d30.par_artisan || 0,
      devis: dv.n || 0, devis_acceptes: dv.acceptes || 0, devis_montant_accepte: Math.round((dv.montant || 0) * 100) / 100,
      vues_30j: vues.n || 0, fiches_vues_30j: vues.fiches || 0, vitrines: vit.n || 0, vitrines_masquees: vit.masquees || 0, pro_actifs: pro.n || 0, favoris: fav.n || 0,
      demandes_par_jour: parJour.results, top_fiches: top.results
    } });
  }
  if (path === "/api/admin/vitrines" && M === "GET") {
    const r = await env.DB.prepare("SELECT v.siren, v.masquee, v.maj_le, a.nom, a.ville, length(v.contenu) AS taille FROM vitrines v LEFT JOIN artisans_reels a ON a.siren=v.siren ORDER BY v.maj_le DESC LIMIT 300").all();
    return json({ ok: true, items: r.results });
  }
  if (path === "/api/admin/vitrines/masquer" && M === "POST") {
    const b = await readJson(request); const siren = clean(String((b && b.siren) || ""), 9);
    if (!isSiren(siren)) return json({ ok: false, error: "SIREN invalide." }, 400);
    await env.DB.prepare("UPDATE vitrines SET masquee=? WHERE siren=?").bind(b.masquee ? 1 : 0, siren).run();
    return json({ ok: true });
  }
  return null;
}
