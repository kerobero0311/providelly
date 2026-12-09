#!/usr/bin/env node
// Génère les images du kit Instagram de Providelly à partir de kit.html : node generer.mjs  → images/*.png
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(ICI, "..", "..", "..", "brainon-app", "package.json"));
const { chromium } = require("@playwright/test");
const out = join(ICI, "images"); mkdirSync(out, { recursive: true });

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 2000 } });
await p.goto(pathToFileURL(join(ICI, "kit.html")).href, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const blocs = await p.$$("[data-nom]");
for (const el of blocs) {
  const nom = await el.getAttribute("data-nom");
  // contrôle : aucun texte ne doit sortir de son image
  const deborde = await el.evaluate((e) => { const r = e.getBoundingClientRect(); return [...e.querySelectorAll("*")].some((c) => { const q = c.getBoundingClientRect(); return q.width && (q.right > r.right + 1 || q.bottom > r.bottom + 1); }); });
  await el.screenshot({ path: join(out, nom + ".png") });
  console.log(deborde ? "✗ déborde :" : "✓", nom);
}
await b.close();
