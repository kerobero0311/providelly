#!/usr/bin/env node
// Supports « particuliers » et autocollants corrigés le 28/12/2026 : gabarits de src/supports.js, sans le modifier
// (il est servi en ligne), avec l'adresse qui répond aujourd'hui et des textes limités à ce que fait le site.
// Usage : PLAYWRIGHT=<dossier contenant node_modules/@playwright/test> node generer.mjs   → supports/*.png|pdf
import assert from "node:assert";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { supportGeneral, FORMATS } from "../../src/supports.js";
import { qrSvg } from "../../src/seo.js";

const URL_SITE = "https://providelly.erroir-irect.workers.dev"; // à remplacer par le domaine quand il répond
const ADRESSE = URL_SITE.replace("https://", "");
const require = createRequire(join(process.env.PLAYWRIGHT, "package.json"));
const { chromium } = require("@playwright/test");
const SORTIE = fileURLToPath(new URL("./supports/", import.meta.url));
const taille = (v) => (v.endsWith("mm") ? Math.round((parseFloat(v) * 96) / 25.4) : parseInt(v, 10));

// Format « artisans » : seul l'autocollant est refait (les autres attendent le seuil de gratuité et la connexion).
const LISTE = [...Object.keys(FORMATS).map((f) => ["particuliers", f]), ["artisans", "autocollant"]];
const TEXTES = [
  ["contrôlé au registre officiel", "vérifié au registre officiel"],
  ["« autour de moi »", "«\u00a0autour de moi\u00a0»"],
  ["Artisan vérifié</p>", "Entreprise vérifiée<br>au répertoire SIRENE</p>"],
  ["Commandez<br>et demandez un devis", "Demandez un rendez-vous<br>ou un devis"]
];

function corriger(pub, format) {
  let h = supportGeneral(pub, format, { apercu: false });
  const remplacer = (de, vers) => { assert(h.includes(de), `${pub}/${format} : « ${de} » introuvable`); h = h.replaceAll(de, () => vers); };
  const [debut, reste] = h.split('<div class="qr">');
  h = debut + '<div class="qr">' + qrSvg(`${URL_SITE}/?utm_source=print&utm_medium=${format}`, { taille: 600 }) + reste.slice(reste.indexOf("</svg>") + 6);
  remplacer("providelly.fr", ADRESSE);
  for (const [de, vers] of TEXTES) if (h.includes(de)) remplacer(de, vers);
  remplacer("</style>", (format === "flyer" ? "h1{font-size:36px!important}" : "") + ".appel{flex:1;min-width:0}.appel b,.c-url{white-space:nowrap}.carte__txt{flex:1;min-width:0}.auto .c-url{max-width:100%}</style>");
  assert(!/providelly\.fr|15 clients|Google, Microsoft/.test(h), "promesse retirée encore présente");
  return h;
}

const navigateur = await chromium.launch();
try {
  for (const [pub, format] of LISTE) {
    const F = FORMATS[format], nom = `providelly-${pub}-${format}`, w = taille(F.w), h = taille(F.h);
    const page = await navigateur.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: F.papier ? 3 : 1 });
    await page.setContent(corriger(pub, format), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const etat = await page.evaluate(() => {
      // l'adresse, plus longue que le futur domaine, tient toujours sur une ligne
      for (const u of document.querySelectorAll(".appel b,.c-url")) {
        let t = parseFloat(getComputedStyle(u).fontSize), n = 0;
        while (u.scrollWidth > u.clientWidth && n++ < 60) { t *= 0.96; u.style.fontSize = t + "px"; }
      }
      const f = document.querySelector(".feuille"), R = f.getBoundingClientRect();
      return {
        deborde: [...f.querySelectorAll("*")].some((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > R.right + 1 || r.bottom > R.bottom + 1); }) || f.scrollHeight > f.clientHeight + 1,
        police: document.fonts.check("700 20px Fraunces") && [...document.fonts].some((x) => x.family.includes("Fraunces") && x.status === "loaded")
      };
    });
    await page.screenshot({ path: join(SORTIE, nom + ".png"), clip: { x: 0, y: 0, width: w, height: h } });
    if (F.papier) await page.pdf({ path: join(SORTIE, nom + ".pdf"), width: F.w, height: F.h, printBackground: true, pageRanges: "1" });
    await page.close();
    console.log(etat.deborde ? "✗ déborde" : "✓", etat.police ? "" : "✗ police absente", nom);
    if (etat.deborde || !etat.police) process.exitCode = 1;
  }
} finally { await navigateur.close(); }
