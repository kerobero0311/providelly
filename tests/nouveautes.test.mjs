// Nouveautés du 08/12 : agenda .ics (client et artisan), export CSV des demandes, fermeture exceptionnelle, statistiques admin.
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { sanitizeVitrine, vitrinePublique } from "../src/comptes.js";
import { csv, icsEvenement } from "../src/commun.js";
import { makeDB } from "./d1.mjs";

const TOKEN = "jeton-admin-test-789";
const ORIGINE = "https://pv.test";
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

function freshEnv() {
  const db = makeDB("../schema.sql");
  db.raw.exec("INSERT INTO artisans_reels (siren, nom, metier, adresse, cp, ville, departement, region) VALUES " +
    "('123456789','Boulangerie Test','Boulanger-pâtissier','1 rue Haute','60000','Beauvais','60','Hauts-de-France')," +
    "('987654321','Boucherie Lyon','Boucher-charcutier','2 quai','69001','Lyon','69','Auvergne-Rhône-Alpes')");
  return { DB: db, ADMIN_TOKEN: TOKEN, ASSETS: { fetch: async () => new Response("static") } };
}
async function brut(env, path, { method = "GET", body, admin = false, cookie, ip = "9.9.9.9" } = {}) {
  const headers = { "CF-Connecting-IP": ip };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (admin) headers["x-admin-token"] = TOKEN;
  if (cookie) headers.cookie = "__Host-pv_session=" + cookie;
  if (method !== "GET") headers.origin = ORIGINE;
  return worker.fetch(new Request(ORIGINE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }), env, { waitUntil() {} });
}
const call = async (env, path, o) => { const r = await brut(env, path, o); return { status: r.status, data: await r.json().catch(() => null) }; };

async function artisanConnecte(env, siren = "123456789") {
  env.DB.raw.prepare("INSERT INTO inscriptions (etablissement, siren, email) VALUES (?,?,?)").run("Étab", siren, "pro" + siren + "@exemple.fr");
  const iid = env.DB.raw.prepare("SELECT MAX(id) AS id FROM inscriptions").get().id;
  const o = await call(env, "/api/admin/comptes/ouvrir", { method: "POST", admin: true, body: { inscription_id: iid, verification: "rappel" } });
  const jeton = new URL(o.data.lien).hash.match(/jeton=([^&]+)/)[1];
  const r = await brut(env, "/api/compte/session", { method: "POST", body: { jeton } });
  return (r.headers.get("set-cookie") || "").match(/__Host-pv_session=([^;]*)/)[1];
}
async function demande(env, siren, email, ip, besoin = "Pièce montée pour 30 personnes") {
  const r = await call(env, "/api/rdv", { method: "POST", ip, body: { artisan: "Boulangerie Test", siren, type: "Commande sur-mesure (gâteau)", date: inDays(5), creneau: "Matin", email, besoin, consent: true } });
  assert.equal(r.status, 200);
  return r.data;
}

test("agenda du client : .ics seulement une fois le rendez-vous accepté", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const d = await demande(env, "123456789", "client@exemple.fr", "1.1.1.1");
  assert.equal((await call(env, "/api/rdv/ics?code=" + d.code)).status, 404, "pas encore accepté");
  assert.equal((await call(env, "/api/rdv/ics?code=PAS-UN-CODE")).status, 400);
  await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie, body: { id: d.id, statut: "acceptee", reponse: "OK, à samedi ; acompte sur place" } });
  const r = await brut(env, "/api/rdv/ics?code=" + d.code);
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /text\/calendar/);
  assert.match(r.headers.get("content-disposition"), /attachment/);
  const t = await r.text();
  assert.match(t, /^BEGIN:VCALENDAR\r\n/);
  assert.match(t, new RegExp("DTSTART:" + inDays(5).replace(/-/g, "") + "T090000"));
  assert.match(t, /LOCATION:1 rue Haute\\, 60000\\, Beauvais/);
  assert.match(t, /OK\\, à samedi \\; acompte/, "virgules et points-virgules échappés");
  assert.ok(t.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75), "lignes repliées à 75 octets");
});

test("espace artisan : export CSV et agenda limités à SON établissement, protégés contre l'injection", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const a = await demande(env, "123456789", "a@exemple.fr", "2.2.2.2", "=HYPERLIEN(\"x\") ; 2 gâteaux");
  await demande(env, "987654321", "autre@exemple.fr", "3.3.3.3");
  assert.equal((await brut(env, "/api/espace/demandes.csv")).status, 401);
  const r = await brut(env, "/api/espace/demandes.csv", { cookie });
  assert.equal(r.status, 200);
  const octets = new Uint8Array(await r.arrayBuffer());
  assert.deepEqual([...octets.slice(0, 3)], [0xef, 0xbb, 0xbf], "BOM UTF-8 pour Excel");
  const t = new TextDecoder().decode(octets);
  assert.ok(t.startsWith("Code;"));
  assert.ok(t.includes(a.code) && t.includes("a@exemple.fr"));
  assert.ok(!t.includes("autre@exemple.fr"), "pas les demandes d'un autre SIREN");
  assert.ok(t.includes("\"'=HYPERLIEN(\"\"x\"\") ; 2 gâteaux\""), "formule neutralisée");
  await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie, body: { id: a.id, statut: "acceptee" } });
  const ics = await (await brut(env, "/api/espace/agenda.ics", { cookie })).text();
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
  assert.ok(ics.includes(a.code));
});

test("fermeture exceptionnelle : validée, affichée jusqu'à la date de fin, puis retirée", async () => {
  assert.equal(sanitizeVitrine({ fermeture: { du: inDays(3), au: inDays(1) } }).fermeture, null, "fin avant début");
  assert.equal(sanitizeVitrine({ fermeture: { du: "demain", au: inDays(1) } }).fermeture, null);
  const v = sanitizeVitrine({ fermeture: { du: inDays(-1), au: inDays(4), message: "Congés d'hiver" } });
  assert.deepEqual(v.fermeture, { du: inDays(-1), au: inDays(4), message: "Congés d'hiver" });
  assert.equal(vitrinePublique(v, "gratuit").fermeture.en_cours, true);
  assert.equal(vitrinePublique(sanitizeVitrine({ fermeture: { du: inDays(2), au: inDays(4) } }), "gratuit").fermeture.en_cours, false);
  assert.equal(vitrinePublique(sanitizeVitrine({ fermeture: { du: inDays(-9), au: inDays(-2) } }), "gratuit").fermeture, null, "passée : masquée");

  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const p = await call(env, "/api/espace/vitrine", { method: "POST", cookie, body: { vitrine: { accroche: "Pain au levain", fermeture: { du: inDays(0), au: inDays(6), message: "Inventaire" } } } });
  assert.equal(p.status, 200);
  const page = await (await brut(env, "/etablissement/123456789-boulangerie-test")).text();
  assert.match(page, /class="ferme ferme--hero"/);
  assert.match(page, /Inventaire/);
});

test("statistiques admin : jeton exigé, chiffres agrégés sans donnée personnelle", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const d = await demande(env, "123456789", "c@exemple.fr", "4.4.4.4");
  await call(env, "/api/espace/demandes/devis", { method: "POST", cookie, body: { id: d.id, montant: "45,50", detail: "Pièce montée 30 parts" } });
  await call(env, "/api/vue", { method: "POST", body: { siren: "123456789" } });
  assert.equal((await call(env, "/api/admin/stats")).status, 401);
  const s = await call(env, "/api/admin/stats", { admin: true });
  assert.equal(s.status, 200);
  const S = s.data.stats;
  assert.equal(S.espaces_actifs, 1);
  assert.equal(S.demandes_30j, 1);
  assert.equal(S.devis, 1);
  assert.equal(S.vues_30j, 1);
  assert.equal(S.top_fiches[0].siren, "123456789");
  assert.ok(!JSON.stringify(S).includes("@"), "aucun email");
});

test("outils : CSV et .ics", () => {
  assert.equal(csv([["a;b", "+33 6", "x"]]), "﻿\"a;b\";'+33 6;x\r\n");
  const e = icsEvenement({ uid: "u1", date: "2026-12-24", creneau: "Indifférent", titre: "Bûche" });
  assert.match(e, /DTSTART;VALUE=DATE:20261224/);
  assert.match(e, /DTEND;VALUE=DATE:20261225/);
});

// ---------- Lot 2 : messagerie, horaires structurés, FAQ ----------
test("messagerie : le client écrit avec son code, l'artisan répond ; lu/non lu ; autre SIREN refusé", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const d = await demande(env, "123456789", "m@exemple.fr", "5.5.5.5");
  assert.equal((await call(env, "/api/rdv/messages?code=TD-ZZZZ-ZZZZ")).status, 404);
  const r0 = await brut(env, "/api/rdv/messages", { method: "POST", body: { code: d.code, texte: "Bonjour" } });
  assert.equal(r0.status, 200);
  const sansOrigine = await worker.fetch(new Request(ORIGINE + "/api/rdv/messages", { method: "POST", headers: { "content-type": "application/json", "CF-Connecting-IP": "6.6.6.6" }, body: JSON.stringify({ code: d.code, texte: "x y" }) }), env, { waitUntil() {} });
  assert.equal(sansOrigine.status, 403);
  assert.equal((await call(env, "/api/rdv/messages", { method: "POST", body: { code: d.code, texte: " " } })).status, 400);
  const liste = await call(env, "/api/espace/demandes", { cookie });
  assert.equal(liste.data.items[0].non_lus, 1);
  assert.equal((await call(env, "/api/espace/tableau", { cookie })).data.indicateurs.messages_non_lus, 1);
  const fil = await call(env, "/api/espace/messages?id=" + d.id, { cookie });
  assert.deepEqual(fil.data.items.map((m) => [m.auteur, m.texte]), [["client", "Bonjour"]]);
  assert.equal((await call(env, "/api/espace/demandes", { cookie })).data.items[0].non_lus, 0, "lu à l'ouverture");
  const rep = await call(env, "/api/espace/messages", { method: "POST", cookie, body: { id: d.id, texte: "Avec plaisir, à samedi" } });
  assert.equal(rep.data.items.length, 2);
  const cli = await call(env, "/api/rdv/messages?code=" + d.code);
  assert.equal(cli.data.items[1].auteur, "artisan");
  assert.ok(!JSON.stringify(cli.data).includes("m@exemple.fr"));
  // un autre artisan ne voit pas ce fil
  const autre = await artisanConnecte(env, "987654321");
  assert.equal((await call(env, "/api/espace/messages?id=" + d.id, { cookie: autre })).status, 404);
});

test("horaires de la semaine et FAQ : assainis, publiés en JSON-LD, « ouvert maintenant » calculé sur la page", async () => {
  const v = sanitizeVitrine({
    horaires_semaine: { lun: [["07:00", "13:00"], ["15:00", "19:30"]], mar: [["19:00", "08:00"]], mer: [["7h", "12:00"]], jeu: [["08:00", "12:00"], ["11:00", "18:00"]], xyz: [["08:00", "09:00"]] },
    faq: [{ q: "Sans gluten ?", r: "Oui, sur commande 48 h avant." }, { q: "Sans réponse" }]
  });
  assert.deepEqual(v.horaires_semaine, { lun: [["07:00", "13:00"], ["15:00", "19:30"]], jeu: [["08:00", "12:00"]] });
  assert.equal(v.faq.length, 1);
  assert.equal(sanitizeVitrine({ horaires_semaine: { lun: [] } }).horaires_semaine, null);

  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  await call(env, "/api/espace/vitrine", { method: "POST", cookie, body: { vitrine: { horaires_semaine: { sam: [["07:00", "19:00"]] }, faq: [{ q: "Livrez-vous ?", r: "Oui, dans un rayon de 10 km." }] } } });
  const page = await (await brut(env, "/etablissement/123456789-boulangerie-test")).text();
  assert.match(page, /"openingHoursSpecification":\[\{"@type":"OpeningHoursSpecification","dayOfWeek":"https:\/\/schema.org\/Saturday","opens":"07:00","closes":"19:00"\}\]/);
  assert.match(page, /"@type":"FAQPage"/);
  assert.match(page, /<details class="vt-faq"><summary>Livrez-vous \?<\/summary>/);
  assert.match(page, /id="pvOuvert"/);
  assert.match(page, /<th>Dimanche<\/th><td>Fermé<\/td>/);
});

test("demande : le besoin peut porter une commande composée (1 500 caractères)", async () => {
  const env = freshEnv();
  const long = "Commande :\n" + "- 2 × Baguette tradition (1,30 € / pièce)\n".repeat(25);
  const r = await call(env, "/api/rdv", { method: "POST", ip: "7.7.7.7", body: { artisan: "Boulangerie Test", siren: "123456789", type: "Commande", date: inDays(3), email: "b@exemple.fr", besoin: long, consent: true } });
  assert.equal(r.status, 200);
  assert.equal(env.DB.raw.prepare("SELECT length(besoin) AS n FROM demandes_rdv").get().n, Math.min(long.trim().length, 1500));
});

// ---------- Lot 3 : annulation, devis imprimable, offres du moment, actus des favoris, messages de l'équipe ----------
test("annulation par le client : code + origine exigés, une seule fois, artisan prévenu dans le fil", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const d = await demande(env, "123456789", "an@exemple.fr", "8.8.8.8");
  await call(env, "/api/espace/demandes/devis", { method: "POST", cookie, body: { id: d.id, montant: 30, detail: "Pièce montée" } });
  const sansOrigine = await worker.fetch(new Request(ORIGINE + "/api/rdv/annuler", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: d.code }) }), env, { waitUntil() {} });
  assert.equal(sansOrigine.status, 403);
  const r = await call(env, "/api/rdv/annuler", { method: "POST", body: { code: d.code, motif: "Changement de date" } });
  assert.equal(r.status, 200);
  const row = env.DB.raw.prepare("SELECT statut, devis_statut FROM demandes_rdv WHERE id=?").get(d.id);
  assert.deepEqual({ ...row }, { statut: "annulee", devis_statut: "refuse" });
  assert.equal((await call(env, "/api/rdv/annuler", { method: "POST", body: { code: d.code } })).status, 409);
  const fil = await call(env, "/api/espace/messages?id=" + d.id, { cookie });
  assert.match(fil.data.items[0].texte, /annulée par le client.*Changement de date/);
  assert.equal((await call(env, "/api/espace/demandes?statut=annulee", { cookie })).data.items.length, 1);
});

test("devis imprimable : seulement s'il existe, sans coordonnées du client, non indexé", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const d = await demande(env, "123456789", "secret@exemple.fr", "9.9.9.1");
  assert.equal((await brut(env, "/devis/" + d.code)).status, 404);
  await call(env, "/api/espace/demandes/devis", { method: "POST", cookie, body: { id: d.id, montant: "45,5", detail: "Pièce montée <b>30 parts</b>" } });
  const r = await brut(env, "/devis/" + d.code);
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("x-robots-tag"), "noindex");
  const t = await r.text();
  assert.ok(t.includes("45,50 € TTC") && t.includes("Boulangerie Test") && t.includes("SIREN 123456789"));
  assert.ok(t.includes("&lt;b&gt;30 parts"), "contenu échappé");
  assert.ok(!t.includes("secret@exemple.fr"));
});

test("offres du moment et actus des favoris : offres en cours seulement, vitrine masquée exclue", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  await call(env, "/api/espace/vitrine", { method: "POST", cookie, body: { vitrine: {
    offres: [{ type: "promo", titre: "Galette -20 %", prix: "16", prix_barre: "20", jusquau: inDays(10) }, { titre: "Passée", jusquau: inDays(-1) }],
    articles: [{ titre: "Nouveau four", texte: "Pain plus croustillant", date: inDays(-3) }] } } });
  let o = await call(env, "/api/offres");
  assert.deepEqual(o.data.items.map((x) => x.titre), ["Galette -20 %"]);
  assert.equal(o.data.items[0].page, "/etablissement/123456789-boulangerie-test");
  assert.equal((await call(env, "/api/offres?departement=69")).data.items.length, 0);
  // particulier : favori puis actus
  const r = env.DB.raw.prepare("INSERT INTO utilisateurs (fournisseur, sub, email) VALUES ('email','p@e.fr','p@e.fr')").run();
  const l = await call(env, "/api/admin/comptes/lien", { method: "POST", admin: true, body: { utilisateur_id: Number(r.lastInsertRowid) } });
  const s = await brut(env, "/api/compte/session", { method: "POST", body: { jeton: new URL(l.data.lien).hash.match(/jeton=([^&]+)/)[1] } });
  const pc = s.headers.get("set-cookie").match(/__Host-pv_session=([^;]*)/)[1];
  await call(env, "/api/compte/favoris", { method: "POST", cookie: pc, body: { siren: "123456789" } });
  const a = await call(env, "/api/compte/actus", { cookie: pc });
  assert.deepEqual(a.data.items.map((x) => x.genre).sort(), ["article", "offre"]);
  // vitrine masquée : plus d'offres publiques
  await call(env, "/api/admin/vitrines/masquer", { method: "POST", admin: true, body: { siren: "123456789", masquee: true } });
  assert.equal((await call(env, "/api/offres")).data.items.length, 0);
});

test("messages de l'équipe : jeton admin exigé ; l'équipe écrit sans marquer lus les messages des autres", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const d = await demande(env, "123456789", "eq@exemple.fr", "9.9.9.2");
  await call(env, "/api/rdv/messages", { method: "POST", body: { code: d.code, texte: "Question du client" } });
  assert.equal((await call(env, "/api/admin/messages?id=" + d.id)).status, 401);
  const w = await call(env, "/api/admin/messages", { method: "POST", admin: true, body: { id: d.id, texte: "L'équipe transmet à l'artisan." } });
  assert.deepEqual(w.data.items.map((m) => m.auteur), ["client", "equipe"]);
  assert.equal((await call(env, "/api/espace/demandes", { cookie })).data.items[0].non_lus, 2, "toujours non lus pour l'artisan");
  const c = await call(env, "/api/rdv/messages?code=" + d.code);
  assert.equal(c.data.items[1].auteur, "equipe");
});

// ---------- Lot 4 : « Qui vend… ? », vCard, liens directs, rappels de la veille ----------
test("« Qui vend… ? » : produits, offres et spécialités, insensible aux accents, vitrine masquée exclue", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  await call(env, "/api/espace/vitrine", { method: "POST", cookie, body: { vitrine: {
    produits: [{ nom: "Bûche praliné", prix: "32", unite: "6 parts" }, { nom: "Baguette", prix: "1.2" }],
    offres: [{ titre: "Bûche glacée offerte", jusquau: inDays(5) }], specialites: ["Pain au levain"] } } });
  assert.equal((await call(env, "/api/produits?q=b")).status, 400);
  const r = await call(env, "/api/produits?q=buche");
  assert.deepEqual(r.data.items.map((x) => x.genre + ":" + x.nom), ["produit:Bûche praliné", "offre:Bûche glacée offerte"]);
  assert.equal(r.data.items[0].prix, 32);
  assert.equal((await call(env, "/api/produits?q=levain")).data.items[0].genre, "specialite");
  assert.equal((await call(env, "/api/produits?q=buche&departement=69")).data.items.length, 0);
  await call(env, "/api/admin/vitrines/masquer", { method: "POST", admin: true, body: { siren: "123456789", masquee: true } });
  assert.equal((await call(env, "/api/produits?q=buche")).data.items.length, 0);
});

test("page d'établissement : fiche contact .vcf, itinéraire, partage, liens directs vers le formulaire", async () => {
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  await call(env, "/api/espace/vitrine", { method: "POST", cookie, body: { vitrine: { telephone: "03 44 00 00 00", email_contact: "contact@boul.fr", horaires: "Mar-sam 7h-19h; dim 7h-13h" } } });
  const v = await brut(env, "/vcard/123456789.vcf");
  assert.equal(v.status, 200);
  assert.match(v.headers.get("content-type"), /text\/vcard/);
  const t = await v.text();
  assert.match(t, /^BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Boulangerie Test/);
  assert.match(t, /TEL;TYPE=WORK,VOICE:03 44 00 00 00/);
  assert.match(t, /ADR;TYPE=WORK:;;1 rue Haute;Beauvais;;60000;France/);
  assert.ok(t.includes("Mar-sam 7h-19h\\; dim"), "point-virgule échappé");
  assert.equal((await brut(env, "/vcard/000000000.vcf")).status, 404);
  const page = await (await brut(env, "/etablissement/123456789-boulangerie-test")).text();
  assert.match(page, /href="\/#artisan\/123456789\/rdv"/);
  assert.match(page, /href="\/#artisan\/123456789\/devis"/);
  assert.match(page, /google\.com\/maps\/dir\/\?api=1&destination=1%20rue%20Haute%2060000%20Beauvais/);
  assert.match(page, /id="pvPartager"/);
});

test("rappels de la veille : seulement les RDV acceptés du lendemain, client + récapitulatif artisan, rien sans Resend", async () => {
  const { rappelsDeLaVeille } = await import("../src/comptes.js");
  const env = freshEnv();
  const cookie = await artisanConnecte(env);
  const maintenant = new Date();
  const demain = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const mk = async (ip, date) => (await call(env, "/api/rdv", { method: "POST", ip, body: { artisan: "Boulangerie Test", siren: "123456789", type: "Retrait d'une commande", date, creneau: "Matin", email: "r" + ip + "@exemple.fr", besoin: "Retrait du gâteau commandé", consent: true } })).data;
  const a = await mk("10.0.0.1", demain), b = await mk("10.0.0.2", demain), c = await mk("10.0.0.3", inDays(3));
  for (const x of [a, c]) await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie, body: { id: x.id, statut: "acceptee" } });
  void b; // b reste « nouvelle » : pas de rappel
  assert.deepEqual(await rappelsDeLaVeille(env, "https://pv.test", maintenant), { envoyes: 0, raison: "RESEND_API_KEY absent" });
  const envoyes = []; const avant = globalThis.fetch;
  globalThis.fetch = async (u, o) => { envoyes.push(JSON.parse(o.body)); return new Response("{}"); };
  try {
    Object.assign(env, { RESEND_API_KEY: "test", NOTIFY_EMAIL: "equipe@exemple.fr" });
    // Le lendemain « à Paris » : on fixe l'heure à midi UTC pour éviter le changement de jour.
    const r = await rappelsDeLaVeille(env, "https://pv.test", new Date(new Date().toISOString().slice(0, 10) + "T12:00:00Z"));
    assert.equal(r.envoyes, 2);
  } finally { globalThis.fetch = avant; }
  assert.deepEqual(envoyes.map((e) => e.to), ["r10.0.0.1@exemple.fr", "pro123456789@exemple.fr"]);
  assert.match(envoyes[0].text, /prévu demain \(matin\)/);
  assert.match(envoyes[1].subject, /demain \(1\)/);
});
