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
