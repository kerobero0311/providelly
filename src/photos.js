// Vraies photos des établissements (plus aucune photo « type »).
// Ordre : 1) photo publiée par l'établissement dans sa vitrine (il en détient les droits) ;
//         2) photo de rue Panoramax qui montre l'adresse (photothèque libre IGN / OpenStreetMap France,
//            CC-BY-SA 4.0 ou Licence ouverte : auteur et licence affichés, image servie par Panoramax) ;
//         3) rien : le site affiche un fond neutre.
// Les photos des sites, réseaux sociaux et Google Maps des établissements ne sont pas reprises :
// elles appartiennent à leurs auteurs et les conditions de Google interdisent de les extraire.
import { isSiren } from "./commun.js";

const PANORAMAX = "https://api.panoramax.xyz/api/search";
const MAX_SIRENS = 40;        // par appel
const MAX_RECHERCHES = 24;    // appels Panoramax par requête (limite de sous-requêtes du Worker)
const REESSAI_VIDE_J = 30;    // aucune photo trouvée : on recherche à nouveau après 30 jours
const REESSAI_TROUVE_J = 180; // photo trouvée : rafraîchie après 6 mois

const metres = (lat, lon, c) => Math.hypot((c[0] - lon) * 111320 * Math.cos(lat * Math.PI / 180), (c[1] - lat) * 110540);

// Transforme un résultat Panoramax en photo affichable (exporté pour les tests)
export function photoPanoramax(feats, lat, lon) {
  const ok = (feats || []).filter((f) => f && f.assets && f.assets.thumb && f.assets.thumb.href && f.geometry && Array.isArray(f.geometry.coordinates));
  if (!ok.length) return null;
  const f = ok.reduce((m, x) => (metres(lat, lon, x.geometry.coordinates) < metres(lat, lon, m.geometry.coordinates) ? x : m));
  const p = f.properties || {};
  const lien = (f.links || []).find((l) => l.rel === "license") || {};
  const lic = ((String(lien.title || "").match(/\(([^)]+)\)/) || [])[1]) || "CC-BY-SA-4.0";
  const p360 = p["pers:interior_orientation"] && p["pers:interior_orientation"].field_of_view === 360;
  const https = (u) => (/^https:\/\//.test(String(u || "")) ? String(u) : "");
  const t = https(f.assets.thumb.href);
  if (!t) return null;
  return {
    src: "panoramax",
    id: String(f.id || ""),
    t,
    // une photo 360° est déformée en grand format : on garde la vignette, qui est une vue à plat
    s: p360 ? t : (https(f.assets.sd && f.assets.sd.href) || t),
    auteur: ((f.providers || []).map((x) => x && x.name).filter(Boolean).join(", ") || "contributeur Panoramax").slice(0, 80),
    date: String(p.datetime || "").slice(0, 7),
    licence: lic.slice(0, 40),
    licence_url: https(lien.href) || "https://creativecommons.org/licenses/by-sa/4.0/",
    lien: f.id ? `https://api.panoramax.xyz/#focus=pic&pic=${encodeURIComponent(f.id)}` : "https://panoramax.fr",
    m: Math.round(metres(lat, lon, f.geometry.coordinates))
  };
}

async function cherchePanoramax(lat, lon) {
  const q = new URL(PANORAMAX);
  q.searchParams.set("place_position", `${lon},${lat}`);   // photos qui regardent ce point
  q.searchParams.set("place_distance", "0-120");
  q.searchParams.set("place_fov_tolerance", "60");
  q.searchParams.set("limit", "5");
  const ctl = new AbortController(); const minuteur = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(q.toString(), { signal: ctl.signal, headers: { "User-Agent": "providelly/1.0 (+https://providelly.fr)" } });
    if (!r.ok) return undefined; // erreur : on ne mémorise rien, on réessaiera
    const d = await r.json();
    return photoPanoramax(d.features, lat, lon);
  } catch (e) { return undefined; } finally { clearTimeout(minuteur); }
}

function photoVitrine(contenu) {
  try {
    const v = JSON.parse(contenu);
    const u = v.couverture || (Array.isArray(v.photos) && v.photos[0] && v.photos[0].url) || "";
    return /^https:\/\//.test(u) ? { src: "vitrine", t: u, s: u } : null;
  } catch (e) { return null; }
}

// sirens -> { siren: photo | null }
export async function photosReelles(env, sirens) {
  const liste = [...new Set((sirens || []).filter(isSiren))].slice(0, MAX_SIRENS);
  const res = {};
  if (!liste.length) return res;
  const ph = liste.map(() => "?").join(",");
  const vit = await env.DB.prepare(`SELECT siren, contenu FROM vitrines WHERE masquee=0 AND siren IN (${ph})`).bind(...liste).all();
  for (const r of vit.results || []) { const p = photoVitrine(r.contenu); if (p) res[r.siren] = p; }
  const reste = liste.filter((s) => !res[s]);
  if (!reste.length) return res;
  const ph2 = reste.map(() => "?").join(",");
  const cache = await env.DB.prepare(`SELECT siren, contenu, cherche_le FROM photos_reelles WHERE siren IN (${ph2})`).bind(...reste).all();
  const maintenant = Date.now();
  const aChercher = [];
  const enCache = {};
  for (const r of cache.results || []) enCache[r.siren] = r;
  for (const s of reste) {
    const c = enCache[s];
    if (c) {
      const age = (maintenant - Date.parse(String(c.cherche_le).replace(" ", "T") + "Z")) / 864e5;
      let p = null; try { p = c.contenu ? JSON.parse(c.contenu) : null; } catch (e) { p = null; }
      res[s] = p;
      if (age < (p ? REESSAI_TROUVE_J : REESSAI_VIDE_J)) continue;
    }
    aChercher.push(s);
  }
  if (!aChercher.length) return res;
  const ph3 = aChercher.slice(0, MAX_RECHERCHES).map(() => "?").join(",");
  const pos = await env.DB.prepare(`SELECT siren, lat, lon FROM artisans_reels WHERE siren IN (${ph3}) AND lat IS NOT NULL AND lon IS NOT NULL`).bind(...aChercher.slice(0, MAX_RECHERCHES)).all();
  const lignes = pos.results || [];
  // 6 recherches à la fois pour ménager Panoramax
  for (let i = 0; i < lignes.length; i += 6) {
    const lot = lignes.slice(i, i + 6);
    const trouves = await Promise.all(lot.map((r) => cherchePanoramax(r.lat, r.lon)));
    const ecritures = [];
    lot.forEach((r, k) => {
      const p = trouves[k];
      if (p === undefined) return;
      res[r.siren] = p;
      ecritures.push(env.DB.prepare("INSERT INTO photos_reelles (siren, contenu, cherche_le) VALUES (?, ?, datetime('now')) ON CONFLICT(siren) DO UPDATE SET contenu=excluded.contenu, cherche_le=excluded.cherche_le").bind(r.siren, p ? JSON.stringify(p) : null));
    });
    for (const e of ecritures) await e.run();
  }
  for (const s of liste) if (!(s in res)) res[s] = null;
  return res;
}

// Condition SQL « l'entreprise a une vraie photo » : vue de rue trouvée, photo de sa vitrine,
// ou photo de sa fiche complétée (validée par l'équipe). Sans photo, l'entreprise est masquée de
// l'annuaire, de la carte et du plan du site (elle n'est PAS supprimée : une photo ajoutée la fait réapparaître).
export function avecPhoto(t = "artisans_reels") {
  return `(EXISTS (SELECT 1 FROM photos_reelles p WHERE p.siren=${t}.siren AND p.contenu IS NOT NULL)`
    + ` OR EXISTS (SELECT 1 FROM vitrines v WHERE v.siren=${t}.siren AND v.masquee=0 AND (json_extract(v.contenu,'$.couverture') LIKE 'https://%' OR json_extract(v.contenu,'$.photos[0].url') LIKE 'https://%'))`
    + ` OR EXISTS (SELECT 1 FROM overrides o WHERE o.artisan_id=CAST(${t}.siren AS INTEGER) AND json_extract(o.champs,'$.photo') LIKE 'http%'))`;
}
