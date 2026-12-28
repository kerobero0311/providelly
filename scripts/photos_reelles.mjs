// Cherche une vraie photo (vue de rue Panoramax qui montre l'adresse) pour TOUTES les entreprises,
// puis produit les fichiers SQL à charger dans la table photos_reelles de D1.
// Les entreprises sans photo sont masquées de l'annuaire (voir src/photos.js, AVEC_PHOTO).
//
// 1) positions :  npx wrangler d1 execute terroir-direct --remote --json --command "SELECT siren, lat, lon FROM artisans_reels" > scripts/_photos/positions.json
// 2) recherche :  node scripts/photos_reelles.mjs chercher      (reprend là où il s'est arrêté ; ~2 h pour 57 000)
// 3) SQL       :  node scripts/photos_reelles.mjs sql           (scripts/_photos/sql/lot-XXX.sql)
// 4) chargement:  for %f in (scripts\_photos\sql\*.sql) do npx wrangler d1 execute terroir-direct --remote --file=%f
// Nouveaux départements seulement : ajouter un nom de lot (sous-dossier de _photos), pour ne pas réécrire toute la table :
//   positions.json du lot avec « WHERE departement IN ('18') », puis « chercher <lot> » et « sql <lot> » (_photos/<lot>/sql/).
import { readFileSync, appendFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { photoPanoramax } from "../src/photos.js";

const DOSSIER = new URL(process.argv[3] ? `./_photos/${process.argv[3]}/` : "./_photos/", import.meta.url);
const POSITIONS = new URL("positions.json", DOSSIER), RESULTATS = new URL("resultats.jsonl", DOSSIER);
const PARALLELE = 6;

async function chercher(lat, lon) {
  const q = new URL("https://api.panoramax.xyz/api/search");
  q.searchParams.set("place_position", `${lon},${lat}`);
  q.searchParams.set("place_distance", "0-120");
  q.searchParams.set("place_fov_tolerance", "60");
  q.searchParams.set("limit", "5");
  for (let essai = 0; essai < 4; essai++) {
    try {
      const r = await fetch(q, { headers: { "User-Agent": "providelly-photos/1.0 (+https://providelly.fr)" }, signal: AbortSignal.timeout(30000) });
      if (r.status === 429 || r.status >= 500) throw new Error("HTTP " + r.status);
      if (!r.ok) return undefined;
      return photoPanoramax((await r.json()).features, lat, lon);
    } catch (e) { await new Promise((ok) => setTimeout(ok, 3000 * (essai + 1))); }
  }
  return undefined; // échec : sera retenté au prochain lancement
}

function dejaFaits() {
  const faits = new Map();
  if (existsSync(RESULTATS)) for (const l of readFileSync(RESULTATS, "utf8").split("\n")) { if (!l) continue; try { const o = JSON.parse(l); faits.set(o.siren, o.photo); } catch (e) { /* ligne coupée */ } }
  return faits;
}

async function toutChercher() {
  const pos = JSON.parse(readFileSync(POSITIONS, "utf8"))[0].results.filter((r) => r.lat != null && r.lon != null);
  const faits = dejaFaits();
  const file = pos.filter((r) => !faits.has(r.siren));
  console.log(`${pos.length} entreprises géolocalisées, ${faits.size} déjà faites, ${file.length} à chercher`);
  let i = 0, trouvees = [...faits.values()].filter(Boolean).length, faites = faits.size;
  async function ouvrier() {
    while (i < file.length) {
      const r = file[i++];
      const photo = await chercher(r.lat, r.lon);
      if (photo === undefined) continue;
      appendFileSync(RESULTATS, JSON.stringify({ siren: r.siren, photo }) + "\n");
      faites++; if (photo) trouvees++;
      if (faites % 500 === 0) console.log(`${new Date().toLocaleTimeString("fr-FR")} ${faites}/${pos.length} — ${trouvees} avec photo`);
    }
  }
  await Promise.all(Array.from({ length: PARALLELE }, ouvrier));
  console.log(`Fini : ${faites}/${pos.length}, ${trouvees} avec photo`);
}

function sql() {
  const faits = dejaFaits();
  const dir = new URL("sql/", DOSSIER); mkdirSync(dir, { recursive: true });
  const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";
  const lignes = [...faits].map(([s, p]) => `(${q(s)},${p ? q(JSON.stringify(p)) : "NULL"},datetime('now'))`);
  let n = 0;
  for (let k = 0; k < lignes.length; k += 2000) {
    const lot = [];
    for (let j = k; j < Math.min(k + 2000, lignes.length); j += 100) lot.push(`INSERT OR REPLACE INTO photos_reelles (siren, contenu, cherche_le) VALUES ${lignes.slice(j, j + 100).join(",")};`);
    writeFileSync(new URL(`lot-${String(++n).padStart(3, "0")}.sql`, dir), lot.join("\n") + "\n");
  }
  console.log(`${lignes.length} lignes, ${[...faits.values()].filter(Boolean).length} avec photo → ${n} fichiers dans ${dir.pathname}`);
}

const cmd = process.argv[2];
if (cmd === "chercher") await toutChercher();
else if (cmd === "sql") sql();
else console.log("Usage : node scripts/photos_reelles.mjs chercher | sql [lot]");
