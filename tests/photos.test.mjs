// Vraies photos (08/12) : plus aucune photo « type ». Vitrine de l'établissement, sinon vue de rue Panoramax mémorisée.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../src/index.js";
import { photoPanoramax } from "../src/photos.js";
import { makeDB } from "./d1.mjs";

const ORIGINE = "https://pv.test";
const feature = (id, lon, lat, extra = {}) => ({
  id, geometry: { type: "Point", coordinates: [lon, lat] },
  assets: { thumb: { href: `https://panoramax.example/${id}/thumb.jpg` }, sd: { href: `https://panoramax.example/${id}/sd.jpg` } },
  providers: [{ name: "auteur-" + id }], properties: { datetime: "2025-04-20T12:00:00Z", ...extra },
  links: [{ rel: "license", title: "License for this object (CC-BY-SA-4.0)", href: "https://creativecommons.org/licenses/by-sa/4.0/" }]
});
function env() {
  const db = makeDB("../schema.sql");
  db.raw.exec("INSERT INTO artisans_reels (siren, nom, metier, ville, departement, region, lat, lon) VALUES " +
    "('123456789','Boulangerie Test','Boulanger-pâtissier','Beauvais','60','Hauts-de-France',49.43,2.08)," +
    "('987654321','Boucherie Test','Boucher-charcutier','Senlis','60','Hauts-de-France',49.20,2.60)," +
    "('111222333','Fromagerie Test','Fromager','Senlis','60','Hauts-de-France',49.21,2.61)");
  return { DB: db, ASSETS: { fetch: async () => new Response("static") } };
}
const get = async (e, path) => { const r = await worker.fetch(new Request(ORIGINE + path, { headers: { "CF-Connecting-IP": "7.7.7.7" } }), e, { waitUntil() {} }); return { status: r.status, data: await r.json() }; };

test("photoPanoramax : garde la plus proche, crédite l'auteur et la licence, vignette pour les 360°", () => {
  const p = photoPanoramax([feature("loin", 2.0815, 49.4310), feature("proche", 2.0801, 49.4300)], 49.43, 2.08);
  assert.equal(p.id, "proche");
  assert.equal(p.src, "panoramax");
  assert.equal(p.auteur, "auteur-proche");
  assert.equal(p.licence, "CC-BY-SA-4.0");
  assert.equal(p.date, "2025-04");
  assert.match(p.s, /sd\.jpg$/);
  assert.match(p.lien, /panoramax/);
  const p360 = photoPanoramax([feature("pano", 2.08, 49.43, { "pers:interior_orientation": { field_of_view: 360 } })], 49.43, 2.08);
  assert.equal(p360.s, p360.t);
  assert.equal(photoPanoramax([], 49.43, 2.08), null);
  assert.equal(photoPanoramax([{ ...feature("http", 2.08, 49.43), assets: { thumb: { href: "http://non-securise/x.jpg" } } }], 49.43, 2.08), null);
});

test("/api/photos : vitrine d'abord, puis Panoramax mémorisé, aucune nouvelle recherche au 2e appel", async () => {
  const e = env();
  e.DB.raw.prepare("INSERT INTO vitrines (siren, contenu) VALUES (?, ?)").run("111222333", JSON.stringify({ couverture: "https://boutique.example/devanture.jpg", photos: [] }));
  const appels = [];
  const fetchOrig = globalThis.fetch;
  globalThis.fetch = async (u) => {
    const url = new URL(String(u));
    appels.push(url.searchParams.get("place_position"));
    const [lon, lat] = url.searchParams.get("place_position").split(",").map(Number);
    const feats = lat > 49.3 ? [feature("beauvais", lon + 0.0003, lat)] : [];
    return new Response(JSON.stringify({ features: feats }), { headers: { "content-type": "application/json" } });
  };
  try {
    const r = await get(e, "/api/photos?s=123456789,987654321,111222333,pas-un-siren");
    assert.equal(r.status, 200);
    assert.equal(r.data.photos["111222333"].src, "vitrine");
    assert.equal(r.data.photos["111222333"].t, "https://boutique.example/devanture.jpg");
    assert.equal(r.data.photos["123456789"].src, "panoramax");
    assert.equal(r.data.photos["123456789"].auteur, "auteur-beauvais");
    assert.equal(r.data.photos["987654321"], null);
    assert.equal(appels.length, 2); // la vitrine évite une recherche
    const r2 = await get(e, "/api/photos?s=123456789,987654321");
    assert.equal(r2.data.photos["123456789"].id, "beauvais");
    assert.equal(r2.data.photos["987654321"], null);
    assert.equal(appels.length, 2); // résultats mémorisés en base, y compris « pas de photo »
    assert.equal((await get(e, "/api/photos")).status, 400);
  } finally { globalThis.fetch = fetchOrig; }
});

test("Panoramax indisponible : rien n'est mémorisé, on réessaiera", async () => {
  const e = env();
  const fetchOrig = globalThis.fetch;
  globalThis.fetch = async () => new Response("erreur", { status: 503 });
  try {
    const r = await get(e, "/api/photos?s=123456789");
    assert.equal(r.data.photos["123456789"], null);
    assert.equal(e.DB.raw.prepare("SELECT COUNT(*) AS n FROM photos_reelles").get().n, 0);
  } finally { globalThis.fetch = fetchOrig; }
});

test("le site ne contient plus aucune photo type (Unsplash)", () => {
  for (const f of ["../js/app.js", "../index.html", "../css/styles.css", "../src/seo.js"]) {
    assert.doesNotMatch(readFileSync(new URL(f, import.meta.url), "utf8"), /unsplash|photo d'illustration/i, f);
  }
});

test("entreprises sans vraie photo : masquées de l'annuaire, des compteurs et du plan du site, pas supprimées", async () => {
  const e = env();
  e.DB.raw.prepare("INSERT INTO photos_reelles (siren, contenu) VALUES (?, ?), (?, NULL)").run("123456789", JSON.stringify({ src: "panoramax", t: "https://p.test/t.jpg", s: "https://p.test/s.jpg" }), "987654321");
  const liste = await get(e, "/api/artisans?dep=60");
  assert.deepEqual(liste.data.items.map((x) => x.siren), ["123456789"]);
  assert.equal((await get(e, "/api/facets")).data.total, 1);
  assert.deepEqual((await get(e, "/api/facets")).data.metiers, ["Boulanger-pâtissier"]);
  const plan = await worker.fetch(new Request(ORIGINE + "/sitemaps/etablissements-1.xml"), e, { waitUntil() {} });
  const xml = await plan.text();
  assert.match(xml, /123456789/);
  assert.doesNotMatch(xml, /987654321|111222333/);
  // la page reste joignable (liens et QR codes déjà diffusés) mais n'est plus indexée
  const page = await worker.fetch(new Request(ORIGINE + "/etablissement/987654321-boucherie-test"), e, { waitUntil() {} });
  assert.equal(page.status, 200);
  assert.equal(page.headers.get("x-robots-tag"), "noindex");
  const vue = await worker.fetch(new Request(ORIGINE + "/etablissement/123456789-boulangerie-test"), e, { waitUntil() {} });
  assert.equal(vue.headers.get("x-robots-tag"), null);
  assert.equal(e.DB.raw.prepare("SELECT COUNT(*) AS n FROM artisans_reels").get().n, 3, "rien n'est supprimé");
  // une photo ajoutée par l'établissement (vitrine) le fait réapparaître ; une vitrine masquée par l'équipe ne compte pas
  e.DB.raw.prepare("INSERT INTO vitrines (siren, contenu) VALUES (?, ?)").run("111222333", JSON.stringify({ photos: [{ url: "https://boutique.example/etal.jpg" }] }));
  e.DB.raw.prepare("INSERT INTO vitrines (siren, contenu, masquee) VALUES (?, ?, 1)").run("987654321", JSON.stringify({ couverture: "https://boutique.example/x.jpg" }));
  const apres = await get(e, "/api/artisans?dep=60");
  assert.deepEqual(apres.data.items.map((x) => x.siren).sort(), ["111222333", "123456789"]);
});
