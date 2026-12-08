#!/usr/bin/env node
// Exporte les supports de communication généraux de Providelly (adresse imprimée : https://providelly.fr)
// en PDF (papier) et PNG (aperçus, réseaux sociaux) dans communication/supports/.
// Usage : node scripts/supports-generaux.mjs   (Playwright repris de ../brainon-app, comme le kit de communication)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { supportGeneral, FORMATS, PUBLICS, COM_URL } from "../src/supports.js";

const require = createRequire(new URL("../../brainon-app/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const SORTIE = fileURLToPath(new URL("../communication/supports/", import.meta.url));
mkdirSync(SORTIE, { recursive: true });

const PX_MM = 96 / 25.4;
const taille = (v) => (v.endsWith("mm") ? Math.round(parseFloat(v) * PX_MM) : parseInt(v, 10));

const navigateur = await chromium.launch();
const liste = [];
try {
  for (const pub of PUBLICS) {
    for (const [format, F] of Object.entries(FORMATS)) {
      if (format === "carte" && pub === "artisans") continue; // une seule carte de visite (générale)
      const nom = `providelly-${pub}-${format}`;
      const w = taille(F.w), h = taille(F.h);
      const page = await navigateur.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: F.papier ? 3 : 1 });
      await page.setContent(supportGeneral(pub, format, { apercu: false }), { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(SORTIE, nom + ".png"), clip: { x: 0, y: 0, width: w, height: h } });
      if (F.papier) await page.pdf({ path: join(SORTIE, nom + ".pdf"), width: F.w, height: F.h, printBackground: true, pageRanges: "1" });
      liste.push(`| ${F.t} | ${pub} | \`${nom}.png\`${F.papier ? ` · \`${nom}.pdf\`` : ""} |`);
      await page.close();
    }
  }
} finally { await navigateur.close(); }

writeFileSync(join(SORTIE, "LISEZ-MOI.md"), `# Supports de communication généraux — Providelly

Adresse imprimée et QR codes : **${COM_URL}** (avec un suivi \`utm_source=print&utm_medium=<format>\`).
Tant que le domaine n'est pas branché, les QR codes mènent vers une adresse qui ne répond pas encore : voir \`docs/domaine-ovh-et-google.md\`.

Régénérer : \`node scripts/supports-generaux.mjs\` (textes dans \`src/supports.js\`).
Aperçu et impression depuis le site : \`/supports/providelly?public=particuliers|artisans&format=${Object.keys(FORMATS).join("|")}\`.

| Format | Public | Fichiers |
|---|---|---|
${liste.join("\n")}

Impression : PDF à taille réelle, sans marge (« Taille réelle » / 100 %). Carte de visite 85 × 55 mm, autocollant 10 × 10 cm (vinyle, pose intérieure ou extérieure).
Les QR codes ont été vérifiés au décodage (repères laissés carrés).
`);
console.log(liste.length + " supports exportés dans " + SORTIE);
