// L5 — Interface des espaces et référencement : pages connexion / compte / artisan, onglets admin,
// pages d'établissement, sitemaps, QR codes, supports imprimables (artisan et généraux providelly.fr).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import worker from "../src/index.js";
import { supportGeneral, FORMATS, PUBLICS, COM_URL } from "../src/supports.js";
import { makeDB } from "./d1.mjs";

const lire = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const existe = (f) => fs.existsSync(new URL("../" + f.replace(/\?.*$/, ""), import.meta.url));

function freshEnv(extra = {}) {
  const db = makeDB("../schema.sql");
  db.raw.exec("INSERT INTO artisans_reels (siren, nom, metier, ville, departement, region, cp, adresse, lat, lon) VALUES " +
    "('123456789','Boulangerie Test','Boulanger-pâtissier','Beauvais','60','Hauts-de-France','60000','1 rue X',49.43,2.08)," +
    "('987654321','Boucherie <Lyon>','Boucher-charcutier','Lyon','69','Auvergne-Rhône-Alpes','69001','',null,null)");
  db.raw.exec("INSERT INTO photos_reelles (siren, contenu) VALUES ('123456789', '{\"src\":\"panoramax\",\"t\":\"https://p.test/a.jpg\",\"s\":\"https://p.test/a.jpg\"}'), ('987654321', '{\"src\":\"panoramax\",\"t\":\"https://p.test/b.jpg\",\"s\":\"https://p.test/b.jpg\"}')"); // vraies photos : sinon masquées
  return Object.assign({ DB: db, ADMIN_TOKEN: "t", ASSETS: { fetch: async () => new Response("static") } }, extra);
}
const get = async (env, path) => {
  const r = await worker.fetch(new Request("https://pv.test" + path, { redirect: "manual" }), env);
  return { status: r.status, headers: r.headers, text: await r.text() };
};

test("pages des espaces : non indexées, scripts présents, aucune ressource manquante", () => {
  for (const p of ["connexion.html", "compte.html", "artisan.html"]) {
    const h = lire(p);
    assert.match(h, /<meta name="robots" content="noindex/, p + " doit être noindex");
    assert.match(h, /<html lang="fr">/);
    for (const [, src] of h.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) assert.ok(existe(src), `${p} → ${src} introuvable`);
    assert.ok(h.includes("js/espace.js"), p + " charge les outils partagés");
  }
  const robots = lire("robots.txt");
  for (const d of ["/auth/", "/compte.html", "/artisan.html", "/supports/"]) assert.match(robots, new RegExp("^Disallow: " + d.replace(/[./]/g, "\\$&") + "$", "m"));
});

test("connexion : boutons Google / Microsoft vers /auth/, jeton lu dans le fragment puis effacé", () => {
  const h = lire("connexion.html"), js = lire("js/connexion.js");
  assert.match(h, /href="\/auth\/google"/);
  assert.match(h, /href="\/auth\/microsoft"/);
  assert.match(js, /location\.hash/);
  assert.match(js, /history\.replaceState/, "le jeton doit être retiré de la barre d'adresse");
  assert.match(js, /\/api\/compte\/session/);
});

test("accueil : bouton Se connecter, demande de devis, espace artisan, devis dans le suivi", () => {
  const h = lire("index.html"), app = lire("js/app.js");
  assert.match(h, /id="navCompte"[^>]*>Se connecter</);
  assert.match(h, /href="\/connexion\.html\?pour=artisan"/);
  assert.match(app, /"Demande de devis/);
  assert.match(app, /devis_statut/);
  assert.match(app, /\/api\/vitrine\?siren=/);
  assert.match(lire("sw.js"), /"\/auth\/"/, "le service worker ne doit pas intercepter /auth/");
});

test("admin : onglets Comptes, Abonnements, Vitrines reliés aux routes", () => {
  const h = lire("admin.html"), js = lire("js/admin.js");
  for (const t of ["comptes", "abonnements", "vitrines"]) assert.match(h, new RegExp(`data-tab="${t}"`));
  for (const r of ["/api/admin/comptes/decider", "/api/admin/comptes/lien", "/api/admin/comptes/ouvrir", "/api/admin/abonnements", "/api/admin/vitrines/masquer"]) assert.ok(js.includes(r), r);
});

test("page d'établissement : HTML indexable, JSON-LD, nom échappé, redirection vers l'adresse canonique, 404", async () => {
  const env = freshEnv({ SITE_URL: "https://providelly.fr" });
  const r = await get(env, "/etablissement/123456789-boulangerie-test");
  assert.equal(r.status, 200);
  assert.match(r.text, /<link rel="canonical" href="https:\/\/providelly\.fr\/etablissement\/123456789-boulangerie-test">/);
  const ld = JSON.parse(r.text.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld["@type"], "Bakery");
  assert.equal(ld.identifier.value, "123456789");
  assert.equal((await get(env, "/etablissement/123456789")).status, 301);
  assert.equal((await get(env, "/etablissement/123456789-mauvais-nom")).headers.get("location"), "/etablissement/123456789-boulangerie-test");
  const b = await get(env, "/etablissement/987654321-boucherie-lyon");
  assert.ok(!b.text.includes("<Lyon>") && b.text.includes("&lt;Lyon&gt;"), "nom échappé");
  assert.equal((await get(env, "/etablissement/111111111-x")).status, 404);
});

test("sitemaps, QR code et fichiers de vérification", async () => {
  const env = freshEnv({ SITE_URL: "https://providelly.fr", INDEXNOW_KEY: "abcdef0123456789abcdef0123456789", GOOGLE_SITE_VERIFICATION: "google1234abcd" });
  const idx = await get(env, "/sitemap.xml");
  assert.match(idx.text, /<loc>https:\/\/providelly\.fr\/sitemaps\/etablissements-1\.xml<\/loc>/);
  const s1 = await get(env, "/sitemaps/etablissements-1.xml");
  assert.equal((s1.text.match(/<url>/g) || []).length, 2);
  assert.equal((await get(env, "/sitemaps/etablissements-2.xml")).status, 404);
  const qr = await get(env, "/qr.svg?u=/etablissement/123456789-boulangerie-test");
  assert.equal(qr.headers.get("content-type"), "image/svg+xml");
  assert.match(qr.text, /^<svg /);
  assert.equal((await get(env, "/qr.svg?u=//evil.test")).status, 400, "pas d'autre origine dans le QR code");
  assert.equal((await get(env, "/abcdef0123456789abcdef0123456789.txt")).text, "abcdef0123456789abcdef0123456789");
  assert.match((await get(env, "/google1234abcd.html")).text, /google-site-verification: google1234abcd\.html/);
});

test("supports : affiche de l'artisan et supports généraux à l'adresse providelly.fr", async () => {
  const env = freshEnv();
  const a = await get(env, "/supports/123456789?format=flyer");
  assert.equal(a.status, 200);
  assert.match(a.text, /Flyer A5/);
  assert.match(a.text, /noindex/);
  assert.equal((await get(env, "/supports/111111111")).status, 404);
  const g = await get(env, "/supports/providelly?public=artisans&format=carte");
  assert.equal(g.status, 200);
  assert.match(g.text, /providelly\.fr/);
  assert.equal(COM_URL, "https://providelly.fr");
  for (const p of PUBLICS) for (const f of Object.keys(FORMATS)) {
    const h = supportGeneral(p, f, { apercu: false });
    assert.ok(h.includes("<svg") && h.includes("providelly.fr"), `${p}/${f}`);
    assert.ok(!h.includes("workers.dev"), `${p}/${f} ne doit pas imprimer l'adresse provisoire`);
  }
});
