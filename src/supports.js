// Providelly — supports de communication généraux (particuliers et artisans), à l'adresse publique du projet.
// Servis par le Worker sur /supports/providelly?public=particuliers|artisans&format=… (aperçu + impression)
// et exportés en PDF/PNG dans communication/supports/ par scripts/supports-generaux.mjs.
// L'adresse imprimée est COM_URL (le domaine providelly.fr), même tant que le site répond ailleurs.
import { esc } from "./commun.js";
import { qrSvg } from "./seo.js";

export const COM_URL = "https://providelly.fr";
const COM_AFFICHE = COM_URL.replace(/^https?:\/\//, "");

// Dimensions : papier en mm (impression), réseaux en px (export PNG).
export const FORMATS = {
  affiche: { w: "210mm", h: "297mm", t: "Affiche A4", papier: true },
  flyer: { w: "148mm", h: "210mm", t: "Flyer A5", papier: true },
  carte: { w: "85mm", h: "55mm", t: "Carte de visite", papier: true },
  autocollant: { w: "100mm", h: "100mm", t: "Autocollant de vitrine 10 × 10 cm", papier: true },
  post: { w: "1080px", h: "1080px", t: "Post carré 1080", papier: false },
  story: { w: "1080px", h: "1920px", t: "Story 1080 × 1920", papier: false }
};
export const PUBLICS = ["particuliers", "artisans"];

const TEXTES = {
  particuliers: {
    kicker: "Boulangers · bouchers · traiteurs · pâtissiers",
    titre: "Les artisans de bouche <em>vérifiés</em>, près de chez vous.",
    accroche: "Trouvez un artisan contrôlé au registre officiel des entreprises et demandez-lui un rendez-vous, une commande sur-mesure ou un devis, en quelques minutes.",
    points: ["Entreprises vérifiées au répertoire SIRENE (INSEE)", "Rendez-vous, commandes sur-mesure et devis par écrit", "Un code pour suivre la réponse de l'artisan", "Aucun paiement en ligne : vous réglez chez lui"],
    appel: "Scannez ou tapez",
    chemin: "/?utm_source=print&utm_medium=",
    etapes: [["Cherchez", "un métier, une ville ou « autour de moi »"], ["Demandez", "un rendez-vous, une commande ou un devis"], ["Suivez", "la réponse avec votre code de suivi"]],
    pied: "Projet étudiant UniLaSalle Beauvais · données SIRENE (INSEE)"
  },
  artisans: {
    kicker: "Artisans de bouche",
    titre: "Vos clients vous trouvent. <em>Vous gardez 100 %</em> de vos ventes.",
    accroche: "Votre fiche existe déjà sur Providelly grâce au registre officiel. Activez votre espace : demandes, devis et vitrine à votre image, sans commission.",
    points: ["Demandes de rendez-vous, commandes et devis reçues par écrit", "Une vitrine personnalisable, trouvable sur Google", "Vos statistiques, votre QR code et vos affiches", "Gratuit jusqu'à 15 clients servis par mois, sans commission"],
    appel: "Activez votre espace sur",
    chemin: "/connexion.html?pour=artisan&utm_source=print&utm_medium=",
    etapes: [["Connectez-vous", "avec Google, Microsoft ou un lien par email"], ["Indiquez votre SIREN", "l'équipe vérifie et ouvre votre espace"], ["Recevez", "demandes et devis, publiez votre vitrine"]],
    pied: "Aucun paiement en ligne, aucune commission · données SIRENE (INSEE)"
  }
};

const POLICES = `<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">`;
const MARQUE = `<span class="marque"><span class="pastille" aria-hidden="true"></span><span>Provi<em>delly</em></span></span>`;

export function supportGeneral(pub, format, { apercu = true } = {}) {
  const T = TEXTES[pub] || TEXTES.particuliers, F = FORMATS[format] || FORMATS.affiche;
  // L'autocollant se colle sur la vitrine de l'artisan : ses clients le scannent, il mène donc à l'accueil.
  const qr = qrSvg(COM_URL + (format === "autocollant" ? TEXTES.particuliers.chemin : T.chemin) + format, { taille: 600 });
  const unite = F.papier ? "mm" : "px";
  // Échelle : tailles exprimées pour l'A4 puis réduites selon le format.
  const k = { affiche: 1, flyer: 0.72, carte: 0.3, autocollant: 0.5, post: 0.92, story: 1.05 }[format];
  const fs = (n) => (F.papier ? (n * k).toFixed(1) + "px" : Math.round(n * k * 1.4) + "px");
  const pad = F.papier ? (format === "carte" ? "4.5mm" : (14 * Math.max(k, 0.55)).toFixed(1) + "mm") : Math.round(70 * k) + "px";
  const qrW = { affiche: "64mm", flyer: "44mm", carte: "30mm", autocollant: "52mm", post: "300px", story: "420px" }[format];
  const fond = pub === "artisans" ? "#23301f" : "#faf6ef", encre = pub === "artisans" ? "#faf6ef" : "#23301f", sous = pub === "artisans" ? "#c9d3c2" : "#4a5546";
  const compact = format === "carte" || format === "autocollant";

  const corps = format === "carte" ? `
    <div class="carte">
      <div class="carte__txt">${MARQUE}<p class="c-titre">Les artisans de bouche vérifiés, près de chez vous.</p><p class="c-url">${COM_AFFICHE}</p></div>
      <div class="qr">${qr}</div>
    </div>`
    : format === "autocollant" ? `
    <div class="auto">${MARQUE}<p class="a-titre">${pub === "artisans" ? "Commandez<br>et demandez un devis" : "Artisan vérifié"}</p><div class="qr">${qr}</div><p class="c-url">${COM_AFFICHE}</p></div>`
    : `
    ${MARQUE}
    <p class="kicker">${esc(T.kicker)}</p>
    <h1>${T.titre}</h1>
    <p class="accroche">${esc(T.accroche)}</p>
    <ul>${T.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    ${format === "post" ? "" : `<ol class="etapes">${T.etapes.map(([t, d], i) => `<li><span class="n">${i + 1}</span><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join("")}</ol>`}
    <div class="bas"><div class="qr">${qr}</div><p class="appel">${esc(T.appel)}<b>${COM_AFFICHE}</b><small>${esc(T.pied)}</small></p></div>`;

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(F.t)} — Providelly (${esc(pub)})</title>${POLICES}
<style>@page{size:${F.w} ${F.h};margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{background:${apercu ? "#ddd" : fond};font-family:Inter,system-ui,sans-serif;color:${encre};-webkit-print-color-adjust:exact;print-color-adjust:exact}
.outils{padding:14px;text-align:center;font-size:14px;color:#23301f}.outils button{background:#2f5d3a;color:#fff;border:0;border-radius:999px;padding:10px 20px;font:600 14px Inter,sans-serif;cursor:pointer;margin:0 6px}.outils a{color:#2f5d3a;margin:0 4px}
.feuille{width:${F.w};height:${F.h};margin:0 auto ${apercu ? "20px" : "0"};background:${fond};position:relative;overflow:hidden;display:flex;flex-direction:column;padding:${pad}}
.feuille:before{content:"";position:absolute;inset:0;background:radial-gradient(55% 45% at 92% 6%,rgba(198,128,63,${pub === "artisans" ? ".35" : ".22"}),transparent 70%),radial-gradient(50% 40% at 0% 100%,rgba(${pub === "artisans" ? "198,128,63,.18" : "47,93,58,.16"}),transparent 70%)}
.feuille>*{position:relative}
.marque{font-family:Fraunces,Georgia,serif;font-weight:700;font-size:${fs(compact ? 40 : 26)};color:${pub === "artisans" ? "#faf6ef" : "#2f5d3a"};display:inline-flex;align-items:center;gap:.35em}.marque em{color:#c6803f;font-style:normal}
.pastille{width:.9em;height:.9em;border-radius:.22em;background:#2f5d3a;box-shadow:inset -.45em 0 0 #c6803f;${pub === "artisans" ? "outline:1px solid rgba(255,255,255,.35);" : ""}}
.kicker{font-size:${fs(12)};letter-spacing:.18em;text-transform:uppercase;color:#c6803f;font-weight:700;margin-top:${F.papier ? (10 * k).toFixed(1) + "mm" : Math.round(60 * k) + "px"}}
h1{font-family:Fraunces,Georgia,serif;font-weight:700;font-size:${fs(format === "story" ? 50 : 54)};line-height:1.03;margin-top:${fs(10)};max-width:${format === "post" ? "100%" : "16em"}}h1 em{color:#c6803f;font-style:normal}
.accroche{font-size:${fs(19)};line-height:1.4;margin-top:${fs(16)};color:${sous};max-width:34em}
ul{list-style:none;margin-top:${fs(22)}}li{font-size:${fs(16.5)};padding:${fs(5)} 0 ${fs(5)} ${fs(26)};position:relative;font-weight:600}
li:before{content:"";position:absolute;left:0;top:50%;width:${fs(13)};height:${fs(13)};margin-top:-${fs(6.5)};border-radius:${fs(4)};background:${pub === "artisans" ? "#c6803f" : "#2f5d3a"}}
.etapes{list-style:none;display:grid;grid-template-columns:repeat(3,1fr);gap:${fs(14)};margin-top:${fs(34)}}
.etapes li{background:${pub === "artisans" ? "rgba(255,255,255,.07)" : "#fff"};border:1px solid ${pub === "artisans" ? "rgba(255,255,255,.14)" : "#e6e0d4"};border-radius:${fs(14)};padding:${fs(16)};display:flex;flex-direction:column;gap:${fs(4)};font-weight:400;font-size:${fs(13.5)};color:${sous}}
.etapes li:before{display:none}.etapes b{font-family:Fraunces,Georgia,serif;font-size:${fs(21)};color:${encre}}
.etapes .n{width:${fs(30)};height:${fs(30)};border-radius:50%;background:#c6803f;color:#fff;font-weight:700;display:grid;place-items:center;font-size:${fs(15)};margin-bottom:${fs(4)}}
.bas{margin-top:auto;padding-top:${fs(20)};display:flex;align-items:flex-end;gap:${fs(22)}}
.qr{width:${qrW};flex:none;background:#fff;border-radius:${fs(14)};padding:${fs(8)};box-shadow:0 0 0 1px rgba(0,0,0,.06)}.qr svg{width:100%;height:auto;display:block}
.appel{font-size:${fs(17)};line-height:1.3;font-weight:600}.appel b{display:block;font-family:Fraunces,Georgia,serif;font-size:${fs(40)};color:#c6803f;margin-top:${fs(4)}}.appel small{display:block;font-weight:400;color:${sous};font-size:${fs(11)};margin-top:${fs(8)}}
.carte{display:flex;align-items:center;justify-content:space-between;gap:3mm;height:100%}.carte__txt{display:flex;flex-direction:column;gap:2mm}.c-titre{font-family:Fraunces,Georgia,serif;font-size:11.5px;line-height:1.2;max-width:40mm}.c-url{font-weight:700;color:#c6803f;font-size:10px}
.auto{display:flex;flex-direction:column;align-items:center;justify-content:space-between;height:100%;text-align:center}.a-titre{font-family:Fraunces,Georgia,serif;font-size:19px;line-height:1.1}
@media print{body{background:none}.outils{display:none}.feuille{margin:0}}</style></head><body>
${apercu ? `<div class="outils"><button onclick="print()">Imprimer / enregistrer en PDF</button> Public : ${PUBLICS.map((p) => `<a href="?public=${p}&format=${format}">${p}</a>`).join(" · ")} — Format : ${Object.entries(FORMATS).map(([f, x]) => `<a href="?public=${pub}&format=${f}">${esc(x.t)}</a>`).join(" · ")}</div>` : ""}
<div class="feuille" data-unite="${unite}">${corps}</div></body></html>`;
}
