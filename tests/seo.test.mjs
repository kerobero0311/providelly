// Référencement : cohérence des métadonnées, du sitemap, de robots.txt et de llms.txt.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// Fins de ligne normalisées : le dépôt est extrait en CRLF sous Windows (core.autocrlf).
const lire = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const index = lire("index.html");
const canonical = (index.match(/<link rel="canonical" href="([^"]+)">/) || [])[1];

test("index : canonical, og:url et JSON-LD pointent vers la même adresse", () => {
  assert.ok(canonical && canonical.startsWith("https://"), "canonical absent");
  assert.match(index, new RegExp(`<meta property="og:url" content="${canonical}">`));
  const ld = index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ld, "JSON-LD absent");
  const data = JSON.parse(ld[1]);
  const site = data["@graph"].find((n) => n["@type"] === "WebSite");
  assert.equal(site.url, canonical);
  assert.equal(site.inLanguage, "fr-FR");
});

test("robots.txt : admin et API exclues, sitemap déclaré", () => {
  const robots = lire("robots.txt");
  assert.match(robots, /^Disallow: \/admin$/m);
  assert.match(robots, /^Disallow: \/api\/$/m);
  assert.match(robots, new RegExp(`^Sitemap: ${canonical}sitemap\\.xml$`, "m"));
});

test("sitemap.xml : page d'accueil canonique, dates au format AAAA-MM-JJ", () => {
  const sm = lire("sitemap-pages.xml");
  assert.match(sm, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.ok(sm.includes(`<loc>${canonical}</loc>`));
  for (const d of sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) assert.match(d[1], /^\d{4}-\d{2}-\d{2}$/);
});

test("llms.txt : titre, résumé, liens absolus vers le site", () => {
  const llms = lire("llms.txt");
  assert.match(llms, /^# Providelly\n\n> /);
  const liens = [...llms.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(liens.length >= 5);
  for (const l of liens) assert.ok(l.startsWith(canonical), l);
});

test("administration non indexée", () => {
  assert.match(lire("admin.html"), /<meta name="robots" content="noindex, nofollow">/);
});
