// L4 — Espace artisan (API) : comptes, lien de connexion, sessions, demandes et devis de SON établissement,
// vitrine, abonnement, connexion OpenID Connect (sans appel réseau).
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { sanitizeVitrine, vitrinePublique, video } from "../src/comptes.js";
import { makeDB } from "./d1.mjs";

const TOKEN = "jeton-admin-test-456";
const ORIGINE = "https://pv.test";
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

function freshEnv(extra = {}) {
  const db = makeDB("../schema.sql");
  db.raw.exec("INSERT INTO artisans_reels (siren, nom, metier, ville, departement, region) VALUES " +
    "('123456789','Boulangerie Test','Boulanger-pâtissier','Beauvais','60','Hauts-de-France')," +
    "('987654321','Boucherie Lyon','Boucher-charcutier','Lyon','69','Auvergne-Rhône-Alpes')");
  return Object.assign({ DB: db, ADMIN_TOKEN: TOKEN, ASSETS: { fetch: async () => new Response("static") } }, extra);
}

// cookie : valeur de session ; origin : false pour l'omettre ; ip : seau anti-spam
async function call(env, path, { method = "GET", body, admin = false, cookie, origin = true, ip = "5.6.7.8" } = {}) {
  const headers = { "CF-Connecting-IP": ip };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (admin) headers["x-admin-token"] = TOKEN;
  if (cookie) headers.cookie = "__Host-pv_session=" + cookie;
  if (origin && method !== "GET") headers.origin = ORIGINE;
  const res = await worker.fetch(new Request(ORIGINE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, redirect: "manual" }), env);
  const setCookie = res.headers.get("set-cookie") || "";
  const m = setCookie.match(/__Host-pv_session=([^;]*)/);
  return { status: res.status, headers: res.headers, setCookie, session: m ? m[1] : null, data: await res.json().catch(() => null) };
}
const jetonDe = (lien) => new URL(lien).hash.match(/jeton=([^&]+)/)[1];

// Ouvre un espace artisan actif via l'admin (repli sans email) et renvoie le cookie de session.
async function artisanConnecte(env, siren = "123456789", email = "pro@exemple.fr") {
  env.DB.raw.prepare("INSERT INTO inscriptions (etablissement, siren, email) VALUES (?,?,?)").run("Établissement " + siren, siren, email);
  const iid = env.DB.raw.prepare("SELECT MAX(id) AS id FROM inscriptions").get().id;
  const o = await call(env, "/api/admin/comptes/ouvrir", { method: "POST", admin: true, body: { inscription_id: iid, verification: "rappel" } });
  assert.equal(o.status, 200, JSON.stringify(o.data));
  const s = await call(env, "/api/compte/session", { method: "POST", body: { jeton: jetonDe(o.data.lien) } });
  assert.equal(s.status, 200);
  assert.ok(s.session && s.session.length >= 40);
  return s.session;
}
// Particulier connecté (compte email créé directement, lien généré par l'admin).
async function particulierConnecte(env, email = "client@exemple.fr") {
  const r = env.DB.raw.prepare("INSERT INTO utilisateurs (fournisseur, sub, email) VALUES ('email', ?, ?)").run(email, email);
  const l = await call(env, "/api/admin/comptes/lien", { method: "POST", admin: true, body: { utilisateur_id: Number(r.lastInsertRowid) } });
  const s = await call(env, "/api/compte/session", { method: "POST", body: { jeton: jetonDe(l.data.lien) } });
  return s.session;
}
async function demande(env, siren, email, ip) {
  const r = await call(env, "/api/rdv", { method: "POST", ip, body: { artisan: "X", siren, type: "Demande de devis", date: inDays(5), creneau: "Matin", email, besoin: "Pièce montée pour 30 personnes", consent: true } });
  assert.equal(r.status, 200);
  return r.data;
}

test("sans session : espaces fermés, moi = non connecté, méthodes de connexion annoncées", async () => {
  const env = freshEnv();
  const moi = await call(env, "/api/compte/moi");
  assert.equal(moi.data.connecte, false);
  assert.deepEqual(moi.data.fournisseurs, { google: false, microsoft: false, email: false });
  assert.equal((await call(env, "/api/espace/tableau")).status, 401);
  assert.equal((await call(env, "/api/compte/demandes")).status, 401);
  assert.equal((await call(env, "/api/espace/demandes", { cookie: "x".repeat(43) })).status, 401, "cookie inconnu refusé");
});

test("lien de connexion : origine exigée, réponse neutre, aucun compte créé sans envoi d'email", async () => {
  const env = freshEnv();
  assert.equal((await call(env, "/api/compte/lien", { method: "POST", origin: false, body: { email: "a@b.fr" } })).status, 403);
  assert.equal((await call(env, "/api/compte/lien", { method: "POST", body: { email: "pas-un-email" } })).status, 400);
  const r = await call(env, "/api/compte/lien", { method: "POST", body: { email: "a@b.fr" } });
  assert.equal(r.data.ok, true);
  assert.equal(r.data.envoi_actif, false);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM utilisateurs").get().n, 0);
});

test("jeton de connexion : usage unique, cookie __Host- HttpOnly, retour local seulement, déconnexion", async () => {
  const env = freshEnv();
  env.DB.raw.prepare("INSERT INTO utilisateurs (fournisseur, sub, email) VALUES ('email','u@x.fr','u@x.fr')").run();
  const l = await call(env, "/api/admin/comptes/lien", { method: "POST", admin: true, body: { utilisateur_id: 1 } });
  assert.match(l.data.lien, /^https:\/\/pv\.test\/connexion\.html#jeton=[A-Za-z0-9_-]{40,}/);
  const jeton = jetonDe(l.data.lien);
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM jetons_connexion WHERE hash=?").get(jeton).n, 0, "le jeton n'est stocké que haché");

  const s = await call(env, "/api/compte/session", { method: "POST", body: { jeton, retour: "//evil.example/x" } });
  assert.equal(s.status, 200);
  assert.equal(s.data.retour, "/compte.html", "pas de redirection vers une autre origine");
  assert.match(s.setCookie, /HttpOnly/);
  assert.match(s.setCookie, /Secure/);
  assert.match(s.setCookie, /Path=\//);
  assert.equal((await call(env, "/api/compte/session", { method: "POST", body: { jeton } })).status, 401, "jeton déjà utilisé");

  const moi = await call(env, "/api/compte/moi", { cookie: s.session });
  assert.equal(moi.data.connecte, true);
  assert.equal(moi.data.utilisateur.email, "u@x.fr");

  const d = await call(env, "/api/compte/deconnexion", { method: "POST", cookie: s.session });
  assert.match(d.setCookie, /Max-Age=0/);
  assert.equal((await call(env, "/api/compte/moi", { cookie: s.session })).data.connecte, false, "session révoquée");
});

test("espace artisan : ne voit et ne répond qu'aux demandes de SON SIREN", async () => {
  const env = freshEnv();
  const a = await demande(env, "123456789", "c1@exemple.fr", "9.9.9.1");
  const b = await demande(env, "987654321", "c2@exemple.fr", "9.9.9.2");
  const sess = await artisanConnecte(env);

  const moi = await call(env, "/api/compte/moi", { cookie: sess });
  assert.equal(moi.data.etablissements[0].siren, "123456789");
  assert.equal(moi.data.etablissements[0].statut, "actif");

  const liste = await call(env, "/api/espace/demandes", { cookie: sess });
  assert.deepEqual(liste.data.items.map((d) => d.id), [a.id]);
  assert.equal(liste.data.items[0].email, "c1@exemple.fr", "l'artisan voit le contact de SES clients");

  assert.equal((await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie: sess, body: { id: b.id, statut: "acceptee" } })).status, 404, "demande d'un autre établissement");
  assert.equal((await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie: sess, origin: false, body: { id: a.id, statut: "acceptee" } })).status, 403, "origine exigée");
  assert.equal((await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie: sess, body: { id: a.id, statut: "nouvelle" } })).status, 400);

  const ok = await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie: sess, body: { id: a.id, statut: "acceptee", reponse: "Samedi 10 h, c'est noté" } });
  assert.equal(ok.data.ok, true);
  const suivi = await call(env, "/api/rdv/suivi?code=" + a.code);
  assert.equal(suivi.data.item.statut, "acceptee");
  assert.equal(suivi.data.item.reponse, "Samedi 10 h, c'est noté");
  assert.equal(env.DB.raw.prepare("SELECT repondu_par FROM demandes_rdv WHERE id=?").get(a.id).repondu_par, "artisan");
  assert.equal(env.DB.raw.prepare("SELECT statut FROM demandes_rdv WHERE id=?").get(b.id).statut, "nouvelle", "l'autre demande est intacte");

  const t = await call(env, "/api/espace/tableau", { cookie: sess });
  assert.equal(t.data.siren, "123456789");
  assert.equal(t.data.indicateurs.demandes_30j, 1);
  assert.equal(t.data.indicateurs.taux_acceptation, 100);
  assert.match(t.data.lien_public, /\/etablissement\/123456789-boulangerie-test$/);
  assert.equal((await call(env, "/api/espace/tableau?siren=987654321", { cookie: sess })).status, 403, "SIREN non rattaché");
});

test("rattachement : validation par l'équipe, un seul compte actif par SIREN", async () => {
  const env = freshEnv();
  await artisanConnecte(env, "123456789", "pro@exemple.fr");
  const autre = await particulierConnecte(env, "autre@exemple.fr");
  assert.equal((await call(env, "/api/espace/tableau", { cookie: autre })).status, 403, "pas d'espace sans validation");
  assert.equal((await call(env, "/api/espace/rattacher", { method: "POST", cookie: autre, body: { siren: "123 456 789" } })).status, 409, "SIREN déjà pris");
  assert.equal((await call(env, "/api/espace/rattacher", { method: "POST", cookie: autre, body: { siren: "111111111" } })).status, 404);
  const r = await call(env, "/api/espace/rattacher", { method: "POST", cookie: autre, body: { siren: "987654321", preuve: "Kbis" } });
  assert.equal(r.data.en_attente, true);
  assert.equal((await call(env, "/api/espace/tableau", { cookie: autre })).status, 403, "toujours en attente");

  const liste = await call(env, "/api/admin/comptes", { admin: true });
  const enAttente = liste.data.items.find((c) => c.statut === "en_attente");
  assert.equal(enAttente.siren, "987654321");
  assert.equal((await call(env, "/api/admin/comptes/decider", { method: "POST", admin: true, body: { id: enAttente.id, statut: "actif" } })).status, 400, "mode de vérification obligatoire");
  assert.equal((await call(env, "/api/admin/comptes/decider", { method: "POST", admin: true, body: { id: enAttente.id, statut: "actif", verification: "domaine" } })).data.ok, true);
  assert.equal((await call(env, "/api/espace/tableau", { cookie: autre })).data.siren, "987654321");
  assert.equal((await call(env, "/api/admin/comptes")).status, 401, "routes admin protégées");
});

test("devis : proposé par l'artisan, accepté par le client qui a rattaché sa demande par son code", async () => {
  const env = freshEnv();
  const d = await demande(env, "123456789", "client@exemple.fr", "9.9.9.3");
  const pro = await artisanConnecte(env);
  const client = await particulierConnecte(env, "client@exemple.fr");

  assert.equal((await call(env, "/api/espace/demandes/devis", { method: "POST", cookie: pro, body: { id: d.id, montant: "abc", detail: "Pièce montée" } })).status, 400);
  const dv = await call(env, "/api/espace/demandes/devis", { method: "POST", cookie: pro, body: { id: d.id, montant: "84,5", detail: "Pièce montée 30 choux" } });
  assert.equal(dv.data.ok, true);

  assert.equal((await call(env, "/api/compte/devis", { method: "POST", cookie: client, body: { id: d.id, decision: "accepte" } })).status, 404, "pas encore rattachée");
  assert.equal((await call(env, "/api/compte/rattacher", { method: "POST", cookie: client, body: { code: "TD-ZZZZ-ZZZZ" } })).status, 404);
  assert.equal((await call(env, "/api/compte/rattacher", { method: "POST", cookie: client, body: { code: d.code.toLowerCase() } })).data.ok, true);

  const mes = await call(env, "/api/compte/demandes", { cookie: client });
  assert.equal(mes.data.items.length, 1);
  assert.equal(mes.data.items[0].devis_montant, 84.5);
  assert.equal(mes.data.items[0].devis_statut, "propose");
  assert.equal(mes.data.items[0].statut, "acceptee", "un devis vaut acceptation de la demande");
  assert.equal(mes.data.items[0].email, undefined, "l'espace particulier ne renvoie pas les coordonnées");

  assert.equal((await call(env, "/api/compte/devis", { method: "POST", cookie: client, body: { id: d.id, decision: "accepte" } })).data.ok, true);
  assert.equal((await call(env, "/api/compte/devis", { method: "POST", cookie: client, body: { id: d.id, decision: "refuse" } })).status, 404, "décision unique");

  // Une demande faite connecté rejoint directement l'espace du client
  const r = await call(env, "/api/rdv", { method: "POST", cookie: client, ip: "9.9.9.4", body: { artisan: "X", siren: "987654321", type: "Commande sur-mesure", date: inDays(4), creneau: "Soir", email: "client@exemple.fr", besoin: "Colis de viande pour 6", consent: true } });
  assert.equal(r.status, 200);
  assert.equal((await call(env, "/api/compte/demandes", { cookie: client })).data.items.length, 2);
});

test("favoris du particulier", async () => {
  const env = freshEnv();
  const c = await particulierConnecte(env);
  assert.equal((await call(env, "/api/compte/favoris", { method: "POST", cookie: c, body: { siren: "12" } })).status, 400);
  await call(env, "/api/compte/favoris", { method: "POST", cookie: c, body: { siren: "123456789" } });
  await call(env, "/api/compte/favoris", { method: "POST", cookie: c, body: { siren: "123456789" } });
  let f = await call(env, "/api/compte/favoris", { cookie: c });
  assert.deepEqual(f.data.items.map((x) => x.nom), ["Boulangerie Test"]);
  await call(env, "/api/compte/favoris", { method: "POST", cookie: c, body: { siren: "123456789", actif: false } });
  f = await call(env, "/api/compte/favoris", { cookie: c });
  assert.equal(f.data.items.length, 0);
});

test("vitrine : contenu assaini, publiée directement, masquable par l'équipe", async () => {
  const env = freshEnv();
  const pro = await artisanConnecte(env);
  const v = await call(env, "/api/espace/vitrine", { method: "POST", cookie: pro, body: { vitrine: {
    accroche: "Pain au levain depuis 1982", site: "javascript:alert(1)", couleur: "fuchsia",
    photos: [{ url: "http://non-https.fr/a.jpg" }, { url: "https://img.exemple.fr/a.jpg", legende: "Fournil" }],
    videos: ["https://youtu.be/dQw4w9WgXcQ", "https://evil.example/v"],
    reseaux: { instagram: "https://instagram.com/boulangerie", myspace: "https://myspace.com/x" },
    produits: [{ nom: "Baguette", prix: "1,20" }, { nom: "" }],
    offres: [{ titre: "Galette", jusquau: "2000-01-01" }, { titre: "Bûche", jusquau: inDays(10) }],
    services: ["Livraison", "Téléportation"]
  } } });
  assert.equal(v.status, 200);
  assert.equal(v.data.vitrine.site, "");
  assert.equal(v.data.vitrine.couleur, "vert");
  assert.deepEqual(v.data.vitrine.photos, [{ url: "https://img.exemple.fr/a.jpg", legende: "Fournil" }]);
  assert.deepEqual(v.data.vitrine.videos, [{ type: "youtube", id: "dQw4w9WgXcQ" }]);
  assert.deepEqual(v.data.vitrine.reseaux, { instagram: "https://instagram.com/boulangerie" });
  assert.deepEqual(v.data.vitrine.produits.map((p) => p.prix), [1.2]);
  assert.deepEqual(v.data.vitrine.services, ["Livraison"]);

  const pub = await call(env, "/api/vitrine?siren=123456789");
  assert.equal(pub.data.vitrine.accroche, "Pain au levain depuis 1982");
  assert.deepEqual(pub.data.vitrine.offres.map((o) => o.titre), ["Bûche"], "offre expirée retirée du public");
  assert.equal((await call(env, "/api/vitrine?siren=abc")).status, 400);

  await call(env, "/api/admin/vitrines/masquer", { method: "POST", admin: true, body: { siren: "123456789", masquee: true } });
  assert.equal((await call(env, "/api/vitrine?siren=123456789")).data.vitrine, null);
  assert.equal((await call(env, "/api/espace/vitrine", { cookie: pro })).data.vitrine.masquee, true, "l'artisan voit qu'elle est masquée");
});

test("abonnement : gratuit sous le seuil, grâce au-delà, vitrine réduite ensuite, Pro posé par l'équipe", async () => {
  const env = freshEnv({ SEUIL_CLIENTS: "2" });
  const pro = await artisanConnecte(env);
  for (const [i, email] of ["a@x.fr", "b@x.fr"].entries()) {
    const d = await demande(env, "123456789", email, "8.8.8." + i);
    await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie: pro, body: { id: d.id, statut: "acceptee" } });
  }
  let t = await call(env, "/api/espace/tableau", { cookie: pro });
  assert.equal(t.data.abonnement.clients, 2);
  assert.equal(t.data.abonnement.etat, "grace");
  assert.ok(t.data.abonnement.grace_jusquau > inDays(29));

  // Grâce écoulée : seuil atteint il y a 40 jours
  env.DB.raw.prepare("UPDATE abonnements SET seuil_atteint_le=? WHERE siren='123456789'").run(inDays(-40));
  t = await call(env, "/api/espace/tableau", { cookie: pro });
  assert.equal(t.data.abonnement.etat, "limite");

  await call(env, "/api/admin/abonnements", { method: "POST", admin: true, body: { siren: "123456789", formule: "pro", pro_jusquau: inDays(31) } });
  t = await call(env, "/api/espace/tableau", { cookie: pro });
  assert.equal(t.data.abonnement.etat, "pro");
  const adm = await call(env, "/api/admin/abonnements", { admin: true });
  assert.equal(adm.data.regles.seuil, 2);
  assert.equal(adm.data.items[0].siren, "123456789");
});

test("vitrine publique réduite au-delà de la grâce ; fonctions d'assainissement", () => {
  const v = sanitizeVitrine({ accroche: "A", produits: [{ nom: "P", prix: 2 }], photos: [1, 2, 3, 4, 5].map((i) => ({ url: "https://i.fr/" + i + ".jpg" })) });
  const r = vitrinePublique(v, "limite");
  assert.equal(r.limitee, true);
  assert.equal(r.produits.length, 0);
  assert.equal(r.photos.length, 3);
  assert.equal(r.accroche, "A");
  assert.equal(vitrinePublique(v, "gratuit").produits.length, 1);
  assert.equal(sanitizeVitrine(null), null);
  assert.deepEqual(video("https://vimeo.com/123456"), { type: "vimeo", id: "123456" });
  assert.equal(video("http://youtu.be/dQw4w9WgXcQ"), null, "https uniquement");
});

test("OpenID Connect : non configuré → page de connexion ; configuré → redirection PKCE S256 ; état inconnu refusé", async () => {
  let env = freshEnv();
  let r = await call(env, "/auth/google");
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "/connexion.html?erreur=non_configure&f=google");

  env = freshEnv({ GOOGLE_CLIENT_ID: "cid.apps", GOOGLE_CLIENT_SECRET: "s" });
  assert.equal((await call(env, "/api/compte/moi")).data.fournisseurs.google, true);
  r = await call(env, "/auth/google?retour=/artisan.html");
  const loc = new URL(r.headers.get("location"));
  assert.equal(loc.origin, "https://accounts.google.com");
  assert.equal(loc.searchParams.get("code_challenge_method"), "S256");
  assert.equal(loc.searchParams.get("redirect_uri"), ORIGINE + "/auth/google/retour");
  const etat = env.DB.raw.prepare("SELECT * FROM oauth_etats").get();
  assert.equal(etat.etat, loc.searchParams.get("state"));
  assert.equal(etat.retour, "/artisan.html");
  assert.notEqual(loc.searchParams.get("code_challenge"), etat.verifier, "le vérificateur PKCE ne sort pas du serveur");

  r = await call(env, "/auth/google/retour?code=abc&state=inconnu");
  assert.equal(r.headers.get("location"), "/connexion.html?erreur=expire");
  r = await call(env, "/auth/google/retour?error=access_denied");
  assert.equal(r.headers.get("location"), "/connexion.html?erreur=refus");
});
