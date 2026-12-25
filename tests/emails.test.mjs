// P12 — Emails : chaque modèle part au bon destinataire, avec un lien vers le site et sans trou (« undefined »).
// Resend est simulé : aucun email réel n'est envoyé.
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { rappelsDeLaVeille } from "../src/comptes.js";
import { makeDB } from "./d1.mjs";

const TOKEN = "jeton-admin-emails", ORIGINE = "https://pv.test", SITE = "https://providelly.exemple";
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

function freshEnv() {
  const db = makeDB("../schema.sql");
  db.raw.exec("INSERT INTO artisans_reels (siren, nom, metier, ville, departement, region) VALUES ('123456789','Boulangerie Test','Boulanger-pâtissier','Beauvais','60','Hauts-de-France')");
  return { DB: db, ADMIN_TOKEN: TOKEN, RESEND_API_KEY: "re_test", NOTIFY_EMAIL: "equipe@example.com", SITE_URL: SITE, ASSETS: { fetch: async () => new Response("") } };
}
async function call(env, path, { method = "GET", body, admin = false, cookie, ip = "7.7.7.7" } = {}) {
  const headers = { "CF-Connecting-IP": ip, origin: ORIGINE };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (admin) headers["x-admin-token"] = TOKEN;
  if (cookie) headers.cookie = "__Host-pv_session=" + cookie;
  const res = await worker.fetch(new Request(ORIGINE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }), env, { waitUntil: (p) => p });
  const m = (res.headers.get("set-cookie") || "").match(/__Host-pv_session=([^;]*)/);
  return { status: res.status, session: m ? m[1] : null, data: await res.json().catch(() => null) };
}

test("modèles d'emails : destinataires, liens et contenu, du lien de connexion au rappel de la veille", async () => {
  const env = freshEnv();
  const envoyes = [];
  const avant = globalThis.fetch;
  globalThis.fetch = async (u, o) => { if (String(u).includes("api.resend.com")) envoyes.push(JSON.parse(o.body)); return new Response("{}"); };
  try {
    // Espace artisan ouvert par l'équipe
    env.DB.raw.prepare("INSERT INTO inscriptions (etablissement, siren, email) VALUES ('Boulangerie Test','123456789','pro@example.com')").run();
    const o = await call(env, "/api/admin/comptes/ouvrir", { method: "POST", admin: true, body: { inscription_id: 1, verification: "rappel" } });
    const s = await call(env, "/api/compte/session", { method: "POST", body: { jeton: new URL(o.data.lien).hash.match(/jeton=([^&]+)/)[1] } });
    // Lien de connexion demandé par un particulier
    await call(env, "/api/compte/lien", { method: "POST", body: { email: "client@example.com" } });
    // Demande : le nom tapé par le visiteur est remplacé par le nom officiel
    const d = await call(env, "/api/rdv", { method: "POST", body: { artisan: "Gagnez un cadeau sur http://pub.example", siren: "123456789", type: "Commande", date: inDays(1), creneau: "Matin", email: "client@example.com", besoin: "Une galette des rois pour 6", consent: true } });
    assert.equal(d.status, 200);
    const dem = await call(env, "/api/espace/demandes", { cookie: s.session });
    const id = dem.data.items[0].id;
    await call(env, "/api/espace/demandes/repondre", { method: "POST", cookie: s.session, body: { id, statut: "acceptee", reponse: "Prête samedi" } });
    await call(env, "/api/espace/demandes/devis", { method: "POST", cookie: s.session, body: { id, montant: 18, detail: "Galette 6 parts" } });
    await call(env, "/api/espace/messages", { method: "POST", cookie: s.session, body: { id, texte: "Avec ou sans fève ?" } });
    await call(env, "/api/rdv/messages", { method: "POST", body: { code: d.data.code, texte: "Avec fève, merci" } });
    const r = await rappelsDeLaVeille(env, SITE, new Date(new Date().toISOString().slice(0, 10) + "T12:00:00Z")); // midi UTC : même jour à Paris
    assert.ok(r.envoyes >= 1, JSON.stringify(r));
  } finally { globalThis.fetch = avant; }

  const pour = (adr) => envoyes.filter((e) => [].concat(e.to).includes(adr)).map((e) => e.subject);
  assert.ok(pour("client@example.com").some((t) => /lien de connexion/.test(t)), "lien de connexion au particulier");
  assert.ok(pour("pro@example.com").some((t) => /Nouvelle demande/.test(t)), "artisan prévenu de la demande");
  assert.ok(pour("client@example.com").some((t) => /acceptée/.test(t)), "client prévenu de l'acceptation");
  assert.ok(pour("client@example.com").some((t) => /^Devis de Boulangerie Test/.test(t)), "devis au client");
  assert.ok(pour("client@example.com").some((t) => /^Message de Boulangerie Test/.test(t)), "message de l'artisan au client");
  assert.ok(pour("pro@example.com").some((t) => /Nouveau message du client/.test(t)), "message du client à l'artisan");
  assert.ok(pour("client@example.com").some((t) => /^Rappel : demain/.test(t)), "rappel de la veille au client");
  assert.ok(pour("pro@example.com").some((t) => /rendez-vous de demain/.test(t)), "récapitulatif à l'artisan");
  assert.ok(pour("equipe@example.com").some((t) => /Nouvelle demande de RDV/.test(t)), "équipe prévenue");
  for (const e of envoyes) {
    assert.ok(e.from && e.subject && e.text, "expéditeur, sujet et texte présents");
    assert.doesNotMatch(e.subject + e.text, /undefined|null|NaN|\[object/, "aucun trou dans : " + e.subject);
    assert.doesNotMatch(e.subject + e.text, /pub\.example|Gagnez/, "le nom tapé par le visiteur ne part pas : " + e.subject);
  }
  // Les emails destinés au client et à l'artisan mènent au site (pas à l'adresse technique)
  for (const e of envoyes.filter((x) => x.to !== "equipe@example.com")) assert.match(e.text, /https:\/\/(providelly\.exemple|pv\.test)\//, e.subject);
  // L'email du client n'apparaît jamais dans un email envoyé à l'artisan
  for (const e of envoyes.filter((x) => x.to === "pro@example.com")) assert.doesNotMatch(e.text, /client@example\.com/, e.subject);
});
