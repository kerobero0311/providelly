// P5 — Sécurité : défauts corrigés le 25/12/2026 (lien de connexion à usage unique même en cas de double clic,
// relais Google Places borné par l'anti-spam).
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { makeDB } from "./d1.mjs";

const TOKEN = "jeton-admin-test-789";
const ORIGINE = "https://pv.test";

function freshEnv(extra = {}) {
  return Object.assign({ DB: makeDB("../schema.sql"), ADMIN_TOKEN: TOKEN, ASSETS: { fetch: async () => new Response("static") } }, extra);
}
async function call(env, path, { method = "GET", body, admin = false, ip = "9.9.9.9" } = {}) {
  const headers = { "CF-Connecting-IP": ip };
  if (body !== undefined) headers["content-type"] = "application/json";
  if (admin) headers["x-admin-token"] = TOKEN;
  if (method !== "GET") headers.origin = ORIGINE;
  const res = await worker.fetch(new Request(ORIGINE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined }), env);
  return { status: res.status, setCookie: res.headers.get("set-cookie") || "", data: await res.json().catch(() => null) };
}

test("lien de connexion : deux utilisations simultanées du même jeton n'ouvrent qu'une seule session", async () => {
  const env = freshEnv();
  const r = env.DB.raw.prepare("INSERT INTO utilisateurs (fournisseur, sub, email) VALUES ('email', ?, ?)").run("a@exemple.fr", "a@exemple.fr");
  const l = await call(env, "/api/admin/comptes/lien", { method: "POST", admin: true, body: { utilisateur_id: Number(r.lastInsertRowid) } });
  assert.equal(l.status, 200);
  const jeton = new URL(l.data.lien).hash.match(/jeton=([^&]+)/)[1];
  // Pire cas forcé : chaque lecture du jeton attend que l'autre requête ait lu aussi (au plus 300 ms).
  const prepare = env.DB.prepare;
  let arrives = 0, liberer; const barriere = new Promise((r) => { liberer = r; setTimeout(r, 300); });
  env.DB.prepare = (sql) => {
    const s = prepare(sql);
    if (!/FROM jetons_connexion/.test(sql)) return s;
    return { bind: (...p) => { const b = s.bind(...p); return Object.assign({}, b, { first: async () => { const v = await b.first(); if (++arrives >= 2) liberer(); await barriere; return v; } }); } };
  };
  // Deux onglets (ou un double clic) envoient le même jeton en même temps, depuis deux adresses IP.
  const [a, b] = await Promise.all([
    call(env, "/api/compte/session", { method: "POST", body: { jeton }, ip: "1.1.1.1" }),
    call(env, "/api/compte/session", { method: "POST", body: { jeton }, ip: "2.2.2.2" })
  ]);
  assert.deepEqual([a.status, b.status].sort(), [200, 401], "un seul des deux appels doit réussir");
  assert.equal(env.DB.raw.prepare("SELECT COUNT(*) AS n FROM sessions").get().n, 1, "une seule session ouverte");
});

test("Google Places : le relais vers l'API payante est limité par adresse IP", async () => {
  const env = freshEnv({ GOOGLE_API_KEY: "cle-de-test" });
  const avant = globalThis.fetch;
  let appels = 0;
  globalThis.fetch = async () => { appels++; return new Response(JSON.stringify({ places: [] }), { headers: { "content-type": "application/json" } }); };
  try {
    const statuts = [];
    for (let i = 0; i < 25; i++) statuts.push((await call(env, "/api/places?q=boulangerie+beauvais", { ip: "3.3.3.3" })).status);
    assert.ok(statuts.includes(429), "au-delà de la limite, la route répond 429");
    assert.ok(appels < 25, "les appels refusés ne partent pas chez Google");
    assert.equal((await call(env, "/api/places?q=boulangerie", { ip: "4.4.4.4" })).status, 200, "une autre adresse n'est pas bloquée");
  } finally { globalThis.fetch = avant; }
});

test("messagerie visiteur : la lecture d'un fil est limitée par adresse IP (pas de balayage des identifiants)", async () => {
  const env = freshEnv();
  const statuts = [];
  for (let i = 0; i < 35; i++) statuts.push((await call(env, "/api/chat?thread=fil-essai-" + i, { ip: "5.5.5.5" })).status);
  assert.equal(statuts[0], 200);
  assert.ok(statuts.includes(429), "au-delà de 30 lectures par minute, la route répond 429");
});
