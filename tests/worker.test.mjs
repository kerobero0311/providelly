import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { sanitizeChamps, genCode, dateOk } from "../src/index.js";
import { makeDB } from "./d1.mjs";

const TOKEN = "jeton-de-test-123";
function envWith(db) {
  return { DB: db, ADMIN_TOKEN: TOKEN, ASSETS: { fetch: async () => new Response("static") } };
}
const call = async (env, path, { method = "GET", body, admin = false, ip = "1.2.3.4" } = {}) => {
  const headers = { "CF-Connecting-IP": ip };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (admin) headers["x-admin-token"] = TOKEN;
  const res = await worker.fetch(new Request("https://td.test" + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }), env);
  return { status: res.status, data: await res.json().catch(() => null) };
};
const inDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const RDV = () => ({ artisan: "Boulangerie Test", siren: "123456789", type: "Commande sur-mesure", date: inDays(3), creneau: "Matin", email: "client@exemple.fr", besoin: "Entremets pour 12 personnes, sans gluten", consent: true });

function freshEnv() {
  const db = makeDB("../schema.sql");
  db.raw.exec("INSERT INTO artisans_reels (siren, nom, metier, ville, departement, region, lat, lon) VALUES " +
    "('123456789','Boulangerie Test','Boulanger-pâtissier','Beauvais','60','Hauts-de-France',49.43,2.08)," +
    "('987654321','Boucherie Lyon','Boucher-charcutier','Lyon','69','Auvergne-Rhône-Alpes',45.76,4.84)");
  db.raw.exec("INSERT INTO photos_reelles (siren, contenu) VALUES ('123456789', '{\"src\":\"panoramax\",\"t\":\"https://p.test/a.jpg\",\"s\":\"https://p.test/a.jpg\"}'), ('987654321', '{\"src\":\"panoramax\",\"t\":\"https://p.test/b.jpg\",\"s\":\"https://p.test/b.jpg\"}')"); // vraies photos : sinon masquées
  return envWith(db);
}

test("santé et fichiers statiques", async () => {
  const env = freshEnv();
  assert.deepEqual((await call(env, "/api/health")).data, { ok: true, service: "providelly" });
  const h = await worker.fetch(new Request("https://td.test/api/rdv/suivi?code=TD-AAAA-BBBB"), env);
  assert.equal(h.headers.get("cache-control"), "no-store");
  assert.equal(h.headers.get("x-content-type-options"), "nosniff");
  const r = await worker.fetch(new Request("https://td.test/index.html"), env);
  assert.equal(await r.text(), "static");
});

test("annuaire : filtre département pilote, recherche par code postal ou ville", async () => {
  const env = freshEnv();
  const pil = await call(env, "/api/artisans?dep=60");
  assert.equal(pil.data.total, 1);
  assert.equal(pil.data.items[0].siren, "123456789");
  assert.equal((await call(env, "/api/artisans?q=Lyon")).data.total, 1);
  assert.equal((await call(env, "/api/artisan?siren=12")).status, 400);
});

test("parcours complet : demande de RDV → code de suivi → réponse de l'artisan → suivi", async () => {
  const env = freshEnv();
  const r = await call(env, "/api/rdv", { method: "POST", body: RDV() });
  assert.equal(r.status, 200);
  assert.match(r.data.code, /^TD-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const code = r.data.code;

  let s = await call(env, "/api/rdv/suivi?code=" + code.toLowerCase());
  assert.equal(s.data.found, true);
  assert.equal(s.data.item.statut, "nouvelle");
  assert.equal(s.data.item.email, undefined, "le suivi public ne révèle pas l'email");

  const upd = await call(env, "/api/admin/demandes/update", { method: "POST", admin: true, body: { id: r.data.id, statut: "acceptee", reponse: "OK pour samedi 10 h" } });
  assert.equal(upd.data.ok, true);
  s = await call(env, "/api/rdv/suivi?code=" + code);
  assert.equal(s.data.item.statut, "acceptee");
  assert.equal(s.data.item.reponse, "OK pour samedi 10 h");
  assert.match(s.data.item.libelle, /acceptée/);

  const stats = await call(env, "/api/stats");
  assert.equal(stats.data.demandes_rdv, 1);
  assert.equal(stats.data.rdv_par_statut.acceptee, 1);
});

test("RDV : validations (consentement, date passée, besoin, email, créneau, SIREN)", async () => {
  const env = freshEnv();
  const bad = async (patch, re) => {
    const r = await call(env, "/api/rdv", { method: "POST", body: Object.assign(RDV(), patch) });
    assert.equal(r.status, 400, JSON.stringify(patch)); assert.match(r.data.error, re);
  };
  await bad({ consent: false }, /accepter/);
  await bad({ date: inDays(-5) }, /Date/);
  await bad({ date: "2026-13-45" }, /Date/);
  await bad({ besoin: "court" }, /besoin/);
  await bad({ email: "pas-un-email" }, /Email/);
  await bad({ creneau: "Minuit" }, /Créneau/);
  await bad({ siren: "12AB" }, /SIREN/);
  assert.equal((await call(env, "/api/rdv/suivi?code=XX")).status, 400);
  assert.equal((await call(env, "/api/rdv/suivi?code=TD-AAAA-BBBB")).data.found, false);
});

test("anti-spam : 11e demande de la même IP dans la minute refusée", async () => {
  const env = freshEnv();
  for (let i = 0; i < 10; i++) assert.equal((await call(env, "/api/rdv", { method: "POST", body: RDV(), ip: "9.9.9.9" })).status, 200);
  assert.equal((await call(env, "/api/rdv", { method: "POST", body: RDV(), ip: "9.9.9.9" })).status, 429);
});

test("fiche complétée par l'établissement : validation admin puis publication", async () => {
  const env = freshEnv();
  const champs = { disponibilites: "Mar-Sam, retrait 8h-12h", services: ["Click & collect", "Hacké"], regimes: ["Sans gluten"], email: "pas-valide", tel: "03 44 00 00 00" };
  assert.equal((await call(env, "/api/modification", { method: "POST", body: { artisan_id: 123456789, email: "pro@exemple.fr", champs } })).status, 400, "consentement requis");
  const m = await call(env, "/api/modification", { method: "POST", body: { artisan_id: 123456789, artisan_nom: "Boulangerie Test", email: "pro@exemple.fr", consent: true, champs } });
  assert.equal(m.status, 200);
  assert.deepEqual((await call(env, "/api/overrides")).data.items, {}, "rien n'est publié avant validation");
  await call(env, "/api/admin/modifications/approve", { method: "POST", admin: true, body: { id: m.data.id } });
  const o = (await call(env, "/api/overrides")).data.items["123456789"];
  assert.equal(o.disponibilites, "Mar-Sam, retrait 8h-12h");
  assert.deepEqual(o.services, ["Click & collect"], "valeur hors vocabulaire écartée");
  assert.equal(o.email, undefined, "email invalide écarté");
  assert.equal((await call(env, "/api/stats")).data.fiches_completees, 1);
});

test("inscription : SIREN optionnel mais valide, consentement requis", async () => {
  const env = freshEnv();
  const base = { etablissement: "Fromagerie X", email: "f@x.fr", consent: true };
  assert.equal((await call(env, "/api/inscription", { method: "POST", body: Object.assign({}, base, { siren: "123" }) })).status, 400);
  assert.equal((await call(env, "/api/inscription", { method: "POST", body: Object.assign({}, base, { consent: false }) })).status, 400);
  assert.equal((await call(env, "/api/inscription", { method: "POST", body: Object.assign({}, base, { siren: "123 456 789" }) })).status, 200);
});

test("admin : jeton obligatoire, statut contrôlé, purge RGPD bornée à 180 jours minimum", async () => {
  const env = freshEnv();
  assert.equal((await call(env, "/api/admin/demandes")).status, 401);
  const wrong = await worker.fetch(new Request("https://td.test/api/admin/demandes", { headers: { "x-admin-token": "mauvais-jeton-xx" } }), env);
  assert.equal(wrong.status, 401);
  const r = await call(env, "/api/rdv", { method: "POST", body: RDV() });
  assert.equal((await call(env, "/api/admin/demandes/update", { method: "POST", admin: true, body: { id: r.data.id, statut: "piratee" } })).status, 400);
  env.DB.raw.exec("UPDATE demandes_rdv SET cree_le = datetime('now','-400 days')");
  const p = await call(env, "/api/admin/purge", { method: "POST", admin: true, body: { jours: 1 } });
  assert.equal(p.data.jours, 180);
  assert.equal(p.data.demandes_supprimees, 1);
});

test("migration 0002 : l'ancienne base accepte le nouveau parcours sans perte", async () => {
  const db = makeDB("./fixtures-schema-v1.sql");
  db.raw.exec("INSERT INTO demandes_rdv (artisan, email) VALUES ('Ancienne', 'a@b.fr')");
  db.raw.exec((await import("node:fs")).readFileSync(new URL("../migrations/0002_suivi_rdv.sql", import.meta.url), "utf8"));
  db.raw.exec((await import("node:fs")).readFileSync(new URL("../migrations/0003_comptes_espaces.sql", import.meta.url), "utf8"));
  db.raw.exec((await import("node:fs")).readFileSync(new URL("../migrations/0004_messages.sql", import.meta.url), "utf8"));
  const env = envWith(db);
  const r = await call(env, "/api/rdv", { method: "POST", body: RDV() });
  assert.equal(r.status, 200);
  assert.equal(db.raw.prepare("SELECT COUNT(*) AS n FROM demandes_rdv").get().n, 2);
});

test("fonctions utilitaires", () => {
  assert.equal(new Set(Array.from({ length: 200 }, genCode)).size, 200);
  assert.equal(dateOk(inDays(0)), true);
  assert.equal(dateOk(inDays(400)), false);
  assert.equal(sanitizeChamps({ photo: "javascript:alert(1)" }), null);
  assert.deepEqual(sanitizeChamps({ regimes: ["Végan", "x"] }), { regimes: ["Végan"] });
});

test("modération : id non entier ou négatif refusé", async () => {
  const env = freshEnv();
  for (const id of [1.5, -1, "abc", 0, null]) {
    const r = await call(env, "/api/admin/modifications/approve", { method: "POST", admin: true, body: { id } });
    assert.equal(r.status, 400, `id ${JSON.stringify(id)}`);
  }
  assert.equal((await call(env, "/api/admin/modifications/reject", { method: "POST", admin: true, body: { id: 999 } })).status, 404);
});

test("contrôle sanitaire Alim'confiance : requête par SIREN, format de réponse, panne de la source", async () => {
  const env = freshEnv();
  const vraiFetch = globalThis.fetch;
  let urlAppelee = "";
  globalThis.fetch = async (u) => {
    urlAppelee = String(u);
    return new Response(JSON.stringify({ results: [{ app_libelle_etablissement: "BOULANGERIE TEST", app_libelle_activite_etablissement: ["Boulangerie-Pâtisserie"], synthese_eval_sanit: "Très satisfaisant", app_code_synthese_eval_sanit: 1, date_inspection: "2026-10-20T00:00:00+00:00", agrement: null, adresse_2_ua: "1 RUE X", libelle_commune: "Beauvais" }] }), { headers: { "content-type": "application/json" } });
  };
  try {
    assert.equal((await call(env, "/api/hygiene?siren=12")).status, 400);
    const r = await call(env, "/api/hygiene?siren=012345678");
    assert.equal(r.status, 200);
    assert.match(decodeURIComponent(urlAppelee), /startswith\(siret,"012345678"\)/);
    assert.deepEqual(r.data.items[0], { etablissement: "BOULANGERIE TEST", activite: "Boulangerie-Pâtisserie", niveau: "Très satisfaisant", code: 1, date: "2026-10-20", agrement: "", adresse: "1 RUE X, Beauvais" });
    globalThis.fetch = async () => new Response("erreur", { status: 503 });
    assert.equal((await call(env, "/api/hygiene?siren=012345678")).status, 502);
  } finally { globalThis.fetch = vraiFetch; }
});

test("fiche complétée : signes de qualité contrôlés et agrément sanitaire au bon format", async () => {
  assert.deepEqual(sanitizeChamps({ qualite: ["Label Rouge", "Étoile Michelin"] }), { qualite: ["Label Rouge"] });
  assert.deepEqual(sanitizeChamps({ agrement: "FR 60.057.001 CE" }), { agrement: "FR 60.057.001 CE" });
  assert.equal(sanitizeChamps({ agrement: "12345" }), null);
});
