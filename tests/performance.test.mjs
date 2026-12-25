// P4 — Performance et quota D1 (25/12/2026) : les comptages sur toute la table ne sont pas refaits à chaque visite,
// et l'annuaire trié par nom passe par un index au lieu de lire toute la table.
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { makeDB } from "./d1.mjs";

function envCompteur() {
  const db = makeDB("../schema.sql");
  db.raw.exec("INSERT INTO artisans_reels (siren, nom, metier, ville, departement, region) VALUES ('123456789','Boulangerie Test','Boulanger-pâtissier','Beauvais','60','Hauts-de-France')");
  db.raw.exec("INSERT INTO photos_reelles (siren, contenu) VALUES ('123456789','{\"t\":\"https://exemple.test/p.jpg\"}')");
  const sql = [];
  const prepare = db.prepare;
  db.prepare = (s) => { sql.push(s); return prepare(s); };
  return { env: { DB: db, ASSETS: { fetch: async () => new Response("") } }, sql };
}
const get = (env, p) => worker.fetch(new Request("https://pv.test" + p, { headers: { "CF-Connecting-IP": "8.8.8.8" } }), env);

test("facettes : calculées une fois puis servies de mémoire, avec cache navigateur", async () => {
  const { env, sql } = envCompteur();
  const r1 = await (await get(env, "/api/facets")).json();
  const lectures = sql.filter((s) => /FROM artisans_reels/.test(s)).length;
  const rep2 = await get(env, "/api/facets");
  assert.deepEqual(await rep2.json(), r1);
  assert.equal(r1.total, 1);
  assert.equal(sql.filter((s) => /FROM artisans_reels/.test(s)).length, lectures, "le 2e appel ne relit pas la table");
  assert.match(rep2.headers.get("cache-control"), /max-age=600/);
});

test("annuaire : le total d'une même recherche n'est compté qu'une fois ; la recherche « près de moi » reste exacte", async () => {
  const { env, sql } = envCompteur();
  await get(env, "/api/artisans?dep=60&per_page=24");
  await get(env, "/api/artisans?dep=60&per_page=24&page=2");
  assert.equal(sql.filter((s) => /COUNT\(\*\) AS n FROM artisans_reels/.test(s)).length, 1);
  await get(env, "/api/artisans?near=49.43,2.08");
  await get(env, "/api/artisans?near=49.43,2.08");
  assert.equal(sql.filter((s) => /COUNT\(\*\) AS n FROM artisans_reels/.test(s)).length, 3, "near : compté à chaque fois");
});

test("index : le tri par nom de l'annuaire n'exige plus de lire toute la table", () => {
  const db = makeDB("../schema.sql");
  const plan = db.raw.prepare("EXPLAIN QUERY PLAN SELECT * FROM artisans_reels WHERE departement='60' ORDER BY nom LIMIT 24").all().map((r) => r.detail).join(" ");
  assert.match(plan, /idx_reel_dep_nom/);
  assert.doesNotMatch(plan, /TEMP B-TREE/, "pas de tri en mémoire");
});

test("cache navigateur de 7 jours sur CSS et JS : chaque appel porte un numéro de version ?v=", async () => {
  const fs = await import("node:fs");
  const fichiers = ["index.html", "admin.html", "artisan.html", "compte.html", "connexion.html", "src/seo.js"];
  for (const f of fichiers) {
    const t = fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
    for (const m of t.matchAll(/(?:src|href)="\/?((?:css|js)\/[^"]+)"/g)) assert.match(m[1], /\?v=\d{10}$/, f + " : " + m[1]);
  }
  assert.match(fs.readFileSync(new URL("../_headers", import.meta.url), "utf8"), /\/js\/\*\r?\n\s+Cache-Control: public, max-age=604800/);
});
