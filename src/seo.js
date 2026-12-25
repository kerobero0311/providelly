// Providelly — référencement et supports.
// /etablissement/<siren>-<nom> : page HTML rendue côté serveur (indexable par Google), avec la vitrine de l'artisan.
// /sitemap.xml (index) + /sitemaps/etablissements-<n>.xml : toutes les fiches actives.
// /qr.svg?u=/chemin : QR code aux couleurs de Providelly. /supports/<siren>?format=… : affiche, flyer, vitrine à imprimer.
// Fichiers de vérification : Google Search Console, Bing Webmaster Tools, clé IndexNow (variables d'environnement).
import qrcode from "qrcode-generator";
import { esc, slug, siteUrl, isSiren, today, rateLimited, memo } from "./commun.js";
import { lireVitrine } from "./comptes.js";
import { avecPhoto } from "./photos.js";
import { supportGeneral, FORMATS, PUBLICS } from "./supports.js";

const PAR_SITEMAP = 40000;
const html = (body, status = 200, extra = {}) => new Response(body, { status, headers: Object.assign({ "content-type": "text/html; charset=utf-8", "x-content-type-options": "nosniff", "cache-control": "public, max-age=300" }, extra) });
const xml = (body) => new Response(body, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=21600" } });
const texte = (body) => new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });

// ---------- QR code esthétique : modules ronds, repères verts à cœur ocre, monogramme au centre ----------
// Repères laissés carrés : arrondis, ils empêchent certains lecteurs de décoder (vérifié avec OpenCV le 08/12/2026).
export function qrSvg(data, { taille = 320, encre = "#23301f", repere = "#2f5d3a", coeur = "#c6803f", fond = "#ffffff", logo = true } = {}) {
  const q = qrcode(0, "H"); q.addData(data); q.make();
  const n = q.getModuleCount(), m = 4, tot = n + 2 * m; // zone de silence de 4 modules (norme)
  const finder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  const centre = (r, c) => logo && Math.abs(r - (n - 1) / 2) <= n * 0.13 && Math.abs(c - (n - 1) / 2) <= n * 0.13;
  let pts = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!q.isDark(r, c) || finder(r, c) || centre(r, c)) continue;
    pts += `<rect x="${c + m + 0.08}" y="${r + m + 0.08}" width=".84" height=".84" rx=".42"/>`;
  }
  const fp = (r, c) => `<rect x="${c + m + .5}" y="${r + m + .5}" width="6" height="6" fill="none" stroke="${repere}" stroke-width="1"/>` +
    `<rect x="${c + m + 2}" y="${r + m + 2}" width="3" height="3" fill="${coeur}"/>`;
  const cx = tot / 2, rr = n * 0.11;
  const mono = logo ? `<circle cx="${cx}" cy="${cx}" r="${rr}" fill="${repere}"/><text x="${cx}" y="${cx + rr * 0.36}" text-anchor="middle" font-family="Fraunces,Georgia,serif" font-weight="700" font-size="${rr * 1.15}" fill="#fff">P</text><circle cx="${cx + rr * 0.55}" cy="${cx - rr * 0.5}" r="${rr * 0.16}" fill="${coeur}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tot} ${tot}" width="${taille}" height="${taille}" role="img" aria-label="QR code Providelly"><rect width="${tot}" height="${tot}" rx="${tot * 0.06}" fill="${fond}"/><g fill="${encre}">${pts}</g>${fp(0, 0)}${fp(0, n - 7)}${fp(n - 7, 0)}${mono}</svg>`;
}

// ---------- Type schema.org selon le métier ----------
const typeLd = (metier) => {
  const m = String(metier || "").toLowerCase();
  if (/boulang|pâtiss|patiss/.test(m)) return "Bakery";
  if (/glac/.test(m)) return "IceCreamShop";
  if (/traiteur|restaur/.test(m)) return "FoodEstablishment";
  return "FoodEstablishment";
};
const euro = (n) => n == null ? "" : n.toFixed(2).replace(".", ",").replace(",00", "") + " €";
const frDate = (iso) => iso ? iso.split("-").reverse().join("/") : "";

async function chargerEtablissement(env, siren) {
  const a = await env.DB.prepare("SELECT * FROM artisans_reels WHERE siren=? AND actif=1").bind(siren).first();
  if (!a) return null;
  const o = await env.DB.prepare("SELECT champs FROM overrides WHERE artisan_id=?").bind(Number(siren)).first();
  let ov = {}; try { ov = o ? JSON.parse(o.champs) : {}; } catch { ov = {}; }
  const v = await lireVitrine(env, siren);
  return { a, ov, v };
}

const ENTETE = (base) => `<header class="nav"><div class="wrap nav__inner">
  <a class="brand" href="/" aria-label="Providelly — accueil"><span class="brand__mark" aria-hidden="true">◗</span><span class="brand__name">Providelly</span></a>
  <nav class="nav__links" aria-label="Navigation principale"><a href="/#annuaire">Annuaire</a><a href="/#artisans">Pour les artisans</a><a href="/compte.html">Mon compte</a></nav>
  <a href="/#annuaire" class="btn btn--sm">Trouver un artisan</a></div></header>`;
const PIED = `<footer class="foot"><div class="wrap foot__inner"><div><span class="brand brand--foot"><span class="brand__mark" aria-hidden="true">◗</span> Providelly</span>
  <p class="foot__tag">Les artisans de bouche vérifiés, près de chez vous.</p></div>
  <p class="foot__legal">Entreprises : répertoire SIRENE (INSEE, Licence Ouverte). Contenus de la vitrine publiés par l'établissement. <a href="/#confidentialite">Données personnelles &amp; mentions légales</a> · <a href="/#verification">Ce que nous vérifions</a></p></div></footer>`;

const JOURS_LD = { lun: "Monday", mar: "Tuesday", mer: "Wednesday", jeu: "Thursday", ven: "Friday", sam: "Saturday", dim: "Sunday" };
const NOMS_JOURS = { lun: "Lundi", mar: "Mardi", mer: "Mercredi", jeu: "Jeudi", ven: "Vendredi", sam: "Samedi", dim: "Dimanche" };
const heureFr = (h) => h.replace(":", " h ").replace(/ h 00$/, " h");
// Calcul « ouvert maintenant » (heure de Paris), partagé avec js/app.js (même logique).
export const OUVERTURE_JS = `function pvOuverture(h,fe){if(!h)return null;var p={};new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Paris",weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});var J=["mon","tue","wed","thu","fri","sat","sun"],K=["lun","mar","mer","jeu","ven","sam","dim"],N={lun:"lundi",mar:"mardi",mer:"mercredi",jeu:"jeudi",ven:"vendredi",sam:"samedi",dim:"dimanche"};var i=J.indexOf(String(p.weekday).toLowerCase().slice(0,3)),t=p.hour+":"+p.minute,hf=function(x){return x.replace(":"," h ").replace(/ h 00$/," h")};if(fe&&fe.en_cours)return{o:false,t:"Fermé (fermeture exceptionnelle)"};if(i<0)return null;var a=h[K[i]]||[];for(var k=0;k<a.length;k++){if(t>=a[k][0]&&t<a[k][1])return{o:true,t:"Ouvert maintenant · jusqu'à "+hf(a[k][1])}}for(k=0;k<a.length;k++){if(a[k][0]>t)return{o:false,t:"Fermé · ouvre à "+hf(a[k][0])}}for(var d=1;d<=7;d++){var j=K[(i+d)%7];if((h[j]||[]).length)return{o:false,t:"Fermé · ouvre "+(d===1?"demain":N[j])+" à "+hf(h[j][0][0])}}return null}`;
function tableHoraires(h, note, fe) {
  return `<div class="vt-horaires"><h2 class="vt-h">Horaires</h2><p class="ouvert" id="pvOuvert" hidden></p><table><tbody>${Object.keys(NOMS_JOURS).map((j) => `<tr data-j="${j}"><th>${NOMS_JOURS[j]}</th><td>${(h[j] || []).length ? h[j].map(([o, f]) => heureFr(o) + " – " + heureFr(f)).join("<br>") : "Fermé"}</td></tr>`).join("")}</tbody></table>${note ? `<p class="muted" style="margin-top:6px">${esc(note)}</p>` : ""}</div>
<script>(function(){${OUVERTURE_JS};var r=pvOuverture(${JSON.stringify(h).replace(/</g, "\\u003c")},${JSON.stringify(fe || null).replace(/</g, "\\u003c")});var e=document.getElementById("pvOuvert");if(r&&e){e.textContent=r.t;e.className="ouvert"+(r.o?" ouvert--oui":"");e.hidden=false}})();</script>`;
}

function pageDevis(base, d) {
  const etat = { propose: "Proposé — en attente de votre réponse", accepte: "Accepté par le client", refuse: "Refusé" }[d.devis_statut] || "";
  const ttc = Number(d.devis_montant);
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Devis ${esc(d.code)} — ${esc(d.artisan)}</title>
<style>body{font:15px/1.5 Inter,Arial,sans-serif;color:#23301f;background:#eee;margin:0}.f{max-width:190mm;margin:20px auto;background:#fff;padding:16mm}.t{display:flex;justify-content:space-between;gap:20px;border-bottom:3px solid #2f5d3a;padding-bottom:10px}h1{font:700 26px Georgia,serif;color:#2f5d3a;margin:0}h2{font-size:15px;margin:22px 0 6px;color:#2f5d3a;text-transform:uppercase;letter-spacing:.06em}table{width:100%;border-collapse:collapse}td{padding:8px 0;border-bottom:1px solid #ddd;vertical-align:top}td.m{text-align:right;font-weight:700;font-size:20px}.n{color:#666;font-size:12.5px}.o{text-align:center;margin:14px}@media print{body{background:#fff}.f{margin:0;padding:0}.o{display:none}}</style></head><body>
<p class="o"><button onclick="print()">Imprimer / enregistrer en PDF</button></p>
<div class="f"><div class="t"><div><h1>Devis</h1><p>Demande <b>${esc(d.code)}</b><br>reçue le ${frDate(String(d.cree_le).slice(0, 10))}</p></div>
<div style="text-align:right"><b>${esc(d.artisan)}</b><br>${esc(d.metier || "")}<br>${esc([d.adresse, d.cp, d.ville].filter(Boolean).join(", "))}<br>${d.siren ? "SIREN " + esc(d.siren) : ""}</div></div>
<h2>Objet</h2><p>${esc(d.type || "Demande")} — date souhaitée : ${frDate(d.date_souhaitee)}${d.creneau ? " (" + esc(d.creneau) + ")" : ""}</p>
<p style="white-space:pre-line">${esc(d.besoin || "")}</p>
<h2>Proposition de l'artisan</h2><table><tr><td style="white-space:pre-line">${esc(d.devis_detail || "")}</td><td class="m">${euro(ttc)} TTC</td></tr></table>
<p>${d.devis_validite ? "Valable jusqu'au <b>" + frDate(d.devis_validite) + "</b>. " : ""}État : <b>${esc(etat)}</b></p>
<p class="n" style="margin-top:24px">Règlement directement chez l'artisan. Providelly met en relation le client et l'établissement : il n'encaisse aucun paiement et ne perçoit aucune commission. Ce document reprend la proposition saisie par l'établissement ; seules ses conditions de vente font foi. Suivi : ${esc(base)}/#suivi/${esc(d.code)}</p></div></body></html>`;
}

function pageEtablissement(env, url, { a, ov, v }) {
  const base = siteUrl(env, url), canon = `${base}/etablissement/${a.siren}-${slug(a.nom)}`;
  const V = v || { photos: [], videos: [], produits: [], offres: [], articles: [], liens: [], reseaux: {}, specialites: [], services: [], regimes: [] };
  const tel = V.telephone || ov.tel || "", site = V.site || (ov.site ? "https://" + String(ov.site).replace(/^https?:\/\//, "") : "");
  const desc = (V.accroche || ov.description || `${a.metier || "Artisan de bouche"} à ${a.ville || ""}. Entreprise vérifiée au répertoire SIRENE.`).slice(0, 155);
  const titre = `${a.nom} — ${a.metier || "Artisan de bouche"}${a.ville ? " à " + a.ville : ""} | Providelly`;
  const couv = V.couverture || (V.photos[0] && V.photos[0].url) || "";
  const ld = {
    "@context": "https://schema.org", "@type": typeLd(a.metier), "@id": canon + "#etablissement", name: a.nom, url: canon,
    description: desc, address: { "@type": "PostalAddress", streetAddress: a.adresse || undefined, postalCode: a.cp || undefined, addressLocality: a.ville || undefined, addressRegion: a.region || undefined, addressCountry: "FR" },
    geo: a.lat && a.lon ? { "@type": "GeoCoordinates", latitude: a.lat, longitude: a.lon } : undefined,
    telephone: tel || undefined, image: couv || undefined, identifier: { "@type": "PropertyValue", propertyID: "SIREN", value: a.siren },
    sameAs: [site, ...Object.values(V.reseaux || {})].filter(Boolean),
    openingHoursSpecification: V.horaires_semaine ? Object.entries(V.horaires_semaine).flatMap(([j, pl]) => pl.map(([o, f]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: "https://schema.org/" + JOURS_LD[j], opens: o, closes: f }))) : undefined,
    makesOffer: (V.offres || []).map((o) => ({ "@type": "Offer", name: o.titre, description: o.description || undefined, price: o.prix ?? undefined, priceCurrency: o.prix != null ? "EUR" : undefined, validThrough: o.jusquau || undefined }))
  };
  const fil = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Providelly", item: base + "/" },
    { "@type": "ListItem", position: 2, name: a.metier || "Artisans", item: base + "/#annuaire" },
    { "@type": "ListItem", position: 3, name: a.nom, item: canon }] };
  const ldJson = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
  const faqLd = (V.faq || []).length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: V.faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.r } })) } : null;
  const idApp = Number(a.siren);
  const reseauxLib = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn", x: "X", pinterest: "Pinterest" };
  const videoSrc = (x) => x.type === "youtube" ? `https://www.youtube-nocookie.com/embed/${x.id}` : x.type === "vimeo" ? `https://player.vimeo.com/video/${x.id}?dnt=1` : `https://www.dailymotion.com/embed/video/${x.id}`;
  const cats = {}; for (const p of V.produits) (cats[p.categorie || "Nos produits"] = cats[p.categorie || "Nos produits"] || []).push(p);
  const sec = (t, h) => h ? `<section class="vt-sec"><h2>${t}</h2>${h}</section>` : "";
  const corps = `
  <div class="vt vt--${esc(V.couleur || "vert")}">
    <div class="vt-hero"${couv ? ` style="--couv:url('${esc(couv)}')"` : ""}>
      <div class="wrap vt-hero__in">
        <p class="vt-fil"><a href="/">Providelly</a> › <a href="/#annuaire">${esc(a.metier || "Artisans")}</a> › ${esc(a.ville || "")}</p>
        <h1>${esc(a.nom)}</h1>
        <p class="vt-metier">${esc(a.metier || "")}${a.ville ? " · " + esc(a.ville) : ""}${a.departement ? " (" + esc(a.departement) + ")" : ""}</p>
        ${V.fermeture ? `<p class="ferme ferme--hero" role="status">🚧 ${V.fermeture.en_cours ? "Fermé" : "Fermeture exceptionnelle"} du ${frDate(V.fermeture.du)} au ${frDate(V.fermeture.au)} inclus${V.fermeture.message ? " — " + esc(V.fermeture.message) : ""}</p>` : ""}
        ${V.accroche ? `<p class="vt-accroche">${esc(V.accroche)}</p>` : ""}
        <div class="vt-badges"><span class="badge badge--ok">✓ Entreprise vérifiée (SIRENE)</span>${a.bio ? '<span class="badge badge--ok">Bio (Agence Bio)</span>' : ""}${v ? '<span class="badge badge--pro">Vitrine tenue par l\'établissement</span>' : ""}</div>
        <div class="vt-cta">
          <a class="btn" href="/#artisan/${idApp}/rdv">📅 Demander un rendez-vous</a>
          ${V.devis !== false ? `<a class="btn btn--ghost vt-ghost" href="/#artisan/${idApp}/devis">🧾 Demander un devis</a>` : ""}
          ${tel ? `<a class="btn btn--ghost vt-ghost" href="tel:${esc(tel.replace(/[^+0-9]/g, ""))}">📞 ${esc(tel)}</a>` : ""}
        </div>
      </div>
    </div>
    <div class="wrap vt-grid">
      <div class="vt-main">
        ${V.offres.length ? `<section class="vt-sec"><h2>Offres du moment</h2><div class="vt-offres">${V.offres.map((o) => `<article class="vt-offre vt-offre--${esc(o.type)}"><span class="vt-offre__type">${{ promo: "Promotion", offre: "Offre", nouveaute: "Nouveauté", evenement: "Événement" }[o.type] || "Offre"}</span><h3>${esc(o.titre)}</h3>${o.description ? `<p>${esc(o.description)}</p>` : ""}${o.prix != null ? `<p class="vt-prix">${o.prix_barre != null ? `<s>${euro(o.prix_barre)}</s> ` : ""}<b>${euro(o.prix)}</b></p>` : ""}${o.jusquau ? `<p class="vt-fin">Jusqu'au ${frDate(o.jusquau)}</p>` : ""}</article>`).join("")}</div></section>` : ""}
        ${sec("Présentation", (V.presentation || ov.description) ? `<p class="vt-texte">${esc(V.presentation || ov.description)}</p>${V.histoire ? `<h3>Notre histoire</h3><p class="vt-texte">${esc(V.histoire)}</p>` : ""}` : `<p class="muted">${esc(a.metier || "Artisan de bouche")} installé${a.ville ? " à " + esc(a.ville) : ""}${a.date_creation ? " depuis " + esc(String(a.date_creation).slice(0, 4)) : ""}. Vous gérez cet établissement ? <a href="/artisan.html">Personnalisez cette page</a>.</p>`)}
        ${V.specialites.length || V.regimes.length || V.services.length ? sec("Spécialités et services", `<div class="ap-tags">${[...V.specialites.map((x) => `<span class="tag">${esc(x)}</span>`), ...V.regimes.map((x) => `<span class="tag tag--diet">${esc(x)}</span>`), ...V.services.map((x) => `<span class="tag">${esc(x)}</span>`)].join("")}</div>`) : ""}
        ${V.produits.length ? sec("Produits et prix", Object.entries(cats).map(([c, ps]) => `<h3>${esc(c)}</h3><table class="vt-produits"><tbody>${ps.map((p) => `<tr><td><b>${esc(p.nom)}</b>${p.description ? `<br><small class="muted">${esc(p.description)}</small>` : ""}</td><td class="vt-produits__prix">${p.prix != null ? euro(p.prix) + (p.unite ? ` <small>/ ${esc(p.unite)}</small>` : "") : `<small class="muted">sur demande</small>`}</td></tr>`).join("")}</tbody></table>`).join("") + `<p class="modal__note">Prix indiqués par l'établissement, réglés sur place. Providelly ne prend aucun paiement ni commission.</p>`) : ""}
        ${V.photos.length ? sec("En images", `<div class="vt-photos">${V.photos.map((p) => `<figure><img src="${esc(p.url)}" alt="${esc(p.legende || a.nom)}" loading="lazy" referrerpolicy="no-referrer">${p.legende ? `<figcaption>${esc(p.legende)}</figcaption>` : ""}</figure>`).join("")}</div>`) : ""}
        ${V.videos.length ? sec("Vidéos", `<div class="vt-videos">${V.videos.map((x) => `<div class="vt-video"><iframe src="${videoSrc(x)}" title="Vidéo de ${esc(a.nom)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`).join("")}</div>`) : ""}
        ${V.articles.length ? sec("Actualités", V.articles.map((x) => `<article class="vt-article"><h3>${esc(x.titre)}</h3><p class="vt-fin">${frDate(x.date)}</p><p class="vt-texte">${esc(x.texte)}</p></article>`).join("")) : ""}
        ${(V.faq || []).length ? sec("Questions fréquentes", V.faq.map((x) => `<details class="vt-faq"><summary>${esc(x.q)}</summary><p class="vt-texte">${esc(x.r)}</p></details>`).join("")) : ""}
        ${V.limitee ? `<p class="modal__note">Certaines rubriques de cette vitrine sont momentanément masquées.</p>` : ""}
      </div>
      <aside class="vt-side">
        <div class="ap-panel"><h2 class="vt-h">Infos pratiques</h2><ul class="ap-rows">
          <li><span>Adresse</span><b>${esc([a.adresse, a.cp, a.ville].filter(Boolean).join(", ") || "—")}</b></li>
          ${V.adresse_retrait ? `<li><span>Retrait</span><b>${esc(V.adresse_retrait)}</b></li>` : ""}
          ${V.horaires_semaine ? "" : `<li><span>Horaires</span><b>${esc(V.horaires || ov.horaires || "—")}</b></li>`}
          ${tel ? `<li><span>Téléphone</span><b><a href="tel:${esc(tel.replace(/[^+0-9]/g, ""))}">${esc(tel)}</a></b></li>` : ""}
          ${V.email_contact ? `<li><span>Email</span><b><a href="mailto:${esc(V.email_contact)}">${esc(V.email_contact)}</a></b></li>` : ""}
          ${site ? `<li><span>Site</span><b><a href="${esc(site)}" rel="noopener nofollow" target="_blank">${esc(site.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a></b></li>` : ""}
          <li><span>SIREN</span><b><a href="https://annuaire-entreprises.data.gouv.fr/entreprise/${esc(a.siren)}" rel="noopener" target="_blank">${esc(a.siren)}</a></b></li>
        </ul>
        ${V.horaires_semaine ? tableHoraires(V.horaires_semaine, V.horaires, V.fermeture) : ""}
        ${Object.keys(V.reseaux || {}).length || V.liens.length ? `<div class="vt-liens">${Object.entries(V.reseaux || {}).map(([k, u]) => `<a class="vt-lien" href="${esc(u)}" rel="noopener nofollow" target="_blank">${reseauxLib[k] || k}</a>`).join("")}${V.liens.map((l) => `<a class="vt-lien" href="${esc(l.url)}" rel="noopener nofollow" target="_blank">${esc(l.titre)}</a>`).join("")}</div>` : ""}
        <div class="vt-actions">
          ${a.lat && a.lon ? `<a class="vt-lien" href="https://www.google.com/maps/dir/?api=1&destination=${a.lat},${a.lon}" target="_blank" rel="noopener">🧭 Itinéraire</a><a class="vt-lien" href="https://www.openstreetmap.org/?mlat=${a.lat}&mlon=${a.lon}#map=17/${a.lat}/${a.lon}" target="_blank" rel="noopener">🗺 Carte</a>` : (a.adresse ? `<a class="vt-lien" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent([a.adresse, a.cp, a.ville].filter(Boolean).join(" "))}" target="_blank" rel="noopener">🧭 Itinéraire</a>` : "")}
          <a class="vt-lien" href="/vcard/${esc(a.siren)}.vcf" download>👤 Ajouter aux contacts</a>
          <button class="vt-lien" type="button" id="pvPartager" data-url="${esc(canon)}" data-titre="${esc(a.nom)}">↗ Partager</button>
        </div>
        <script>(function(){var b=document.getElementById("pvPartager");if(!b)return;b.onclick=function(){var u=b.dataset.url,t=b.dataset.titre;if(navigator.share){navigator.share({title:t,url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){b.textContent="✓ Lien copié"})}}})();</script>
        </div>
        <div class="ap-panel vt-qr"><h2 class="vt-h">Partager cette page</h2><img src="/qr.svg?u=${encodeURIComponent("/etablissement/" + a.siren + "-" + slug(a.nom))}" alt="QR code vers cette page" width="160" height="160"><p class="muted">Scannez pour ouvrir la page sur un téléphone.</p></div>
        <p class="ap-report"><a class="linklike" href="/#artisan/${idApp}">⚑ Signaler une information inexacte</a></p>
      </aside>
    </div>
  </div>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titre)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canon)}">
<meta property="og:type" content="business.business"><meta property="og:title" content="${esc(a.nom)} — ${esc(a.metier || "")}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canon)}"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="Providelly">${couv ? `<meta property="og:image" content="${esc(couv)}">` : `<meta property="og:image" content="${base}/assets/partage-1200x630.png">`}
<meta name="theme-color" content="#2f5d3a"><link rel="icon" href="/icons/icon-192.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/styles.css?v=2026122501"><link rel="stylesheet" href="/css/espace.css?v=2026122501">
<script type="application/ld+json">${ldJson(ld)}</script><script type="application/ld+json">${ldJson(fil)}</script>${faqLd ? `<script type="application/ld+json">${ldJson(faqLd)}</script>` : ""}
</head><body>${ENTETE(base)}<main>${corps}</main>${PIED}
<script>fetch("/api/vue",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({siren:${JSON.stringify(a.siren)}})}).catch(function(){});</script>
</body></html>`;
}

const page404 = (base) => html(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Établissement introuvable | Providelly</title><link rel="stylesheet" href="/css/styles.css?v=2026122501"></head><body>${ENTETE(base)}<main class="wrap" style="padding:80px 24px"><h1>Établissement introuvable</h1><p style="margin:16px 0">Il a peut-être cessé son activité ou changé d'identifiant.</p><a class="btn" href="/#annuaire">Chercher dans l'annuaire</a></main></body></html>`, 404, { "cache-control": "no-store" });

// ---------- Supports imprimables personnalisés (affiche A4, flyer A5, vitrophanie A6) ----------
function pageSupport(env, url, { a, v }, format) {
  const base = siteUrl(env, url), chemin = `/etablissement/${a.siren}-${slug(a.nom)}`;
  const qr = qrSvg(base + chemin + "?utm_source=qr&utm_medium=" + format, { taille: 600 });
  const F = { affiche: { w: "210mm", h: "297mm", t: "Affiche A4" }, flyer: { w: "148mm", h: "210mm", t: "Flyer A5" }, vitrine: { w: "105mm", h: "148mm", t: "Vitrophanie A6" } }[format];
  const offre = v && v.offres && v.offres[0];
  const services = [v && v.devis !== false ? "Demandes de devis" : "", "Commandes sur-mesure", "Rendez-vous et retrait", "Précommandes de fêtes"].filter(Boolean);
  return html(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${F.t} — ${esc(a.nom)}</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>@page{size:${F.w} ${F.h};margin:0}*{box-sizing:border-box;margin:0;padding:0}body{background:#ddd;font-family:Inter,system-ui,sans-serif;color:#23301f;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.outils{padding:14px;text-align:center;font-size:14px}.outils button{background:#2f5d3a;color:#fff;border:0;border-radius:999px;padding:10px 20px;font:600 14px Inter,sans-serif;cursor:pointer;margin:0 6px}.outils a{color:#2f5d3a;margin:0 6px}
.feuille{width:${F.w};height:${F.h};margin:0 auto 20px;background:#faf6ef;position:relative;overflow:hidden;display:flex;flex-direction:column;padding:${format === "vitrine" ? "8mm" : "14mm"}}
.feuille:before{content:"";position:absolute;inset:0;background:radial-gradient(55% 45% at 90% 8%,rgba(198,128,63,.22),transparent 70%),radial-gradient(50% 40% at 0% 100%,rgba(47,93,58,.16),transparent 70%)}
.feuille>*{position:relative}.marque{font-family:Fraunces,Georgia,serif;font-weight:700;font-size:${format === "vitrine" ? "16px" : "22px"};color:#2f5d3a}.marque em{color:#c6803f}
.kicker{font-size:${format === "vitrine" ? "8px" : "11px"};letter-spacing:.18em;text-transform:uppercase;color:#a9652b;font-weight:700;margin-top:${format === "vitrine" ? "4mm" : "10mm"}}
h1{font-family:Fraunces,Georgia,serif;font-size:${format === "affiche" ? "54px" : format === "flyer" ? "36px" : "22px"};line-height:1.02;margin-top:3mm}
.metier{font-size:${format === "vitrine" ? "10px" : "15px"};margin-top:2mm;color:#4a5546}.accroche{font-size:${format === "affiche" ? "21px" : format === "flyer" ? "15px" : "10px"};margin-top:5mm;line-height:1.35;max-width:150mm}
ul{list-style:none;margin-top:${format === "vitrine" ? "3mm" : "8mm"}}li{font-size:${format === "affiche" ? "17px" : format === "flyer" ? "13px" : "9px"};padding:1.6mm 0 1.6mm 6mm;position:relative}li:before{content:"";position:absolute;left:0;top:50%;width:3mm;height:3mm;margin-top:-1.5mm;border-radius:1mm;background:#2f5d3a}
.offre{margin-top:6mm;background:#2f5d3a;color:#fff;border-radius:4mm;padding:4mm 5mm;font-size:${format === "affiche" ? "17px" : "12px"}}.offre b{font-family:Fraunces,Georgia,serif;font-size:1.3em;display:block}
.bas{margin-top:auto;display:flex;align-items:flex-end;gap:6mm}.qr{width:${format === "affiche" ? "62mm" : format === "flyer" ? "44mm" : "50mm"};flex:none;background:#fff;border-radius:4mm;padding:2.5mm;box-shadow:0 0 0 .3mm #e6e0d4}.qr svg{width:100%;height:auto;display:block}
.appel{font-size:${format === "affiche" ? "18px" : format === "flyer" ? "13px" : "10px"};font-weight:700;line-height:1.3}.appel small{display:block;font-weight:400;color:#6b7366;margin-top:2mm;font-size:.8em;word-break:break-all}
${format === "vitrine" ? ".bas{flex-direction:column;align-items:center;text-align:center}.vit-titre{font-family:Fraunces,Georgia,serif;font-size:20px;text-align:center;margin-top:3mm}" : ""}
@media print{body{background:none}.outils{display:none}.feuille{margin:0}}</style></head><body>
<div class="outils"><button onclick="print()">Imprimer / enregistrer en PDF</button> Formats : <a href="?format=affiche">Affiche A4</a> · <a href="?format=flyer">Flyer A5</a> · <a href="?format=vitrine">Vitrophanie A6</a></div>
<div class="feuille">
  <div class="marque">Provi<em>delly</em></div>
  ${format === "vitrine" ? `<p class="vit-titre">Retrouvez-nous<br>sur Providelly</p><p class="metier" style="text-align:center">${esc(a.nom)}</p>` : `
  <p class="kicker">Votre artisan de bouche près de chez vous</p>
  <h1>${esc(a.nom)}</h1><p class="metier">${esc(a.metier || "")}${a.ville ? " · " + esc(a.ville) : ""}</p>
  ${v && v.accroche ? `<p class="accroche">${esc(v.accroche)}</p>` : `<p class="accroche">Du savoir-faire local, vérifié et à deux pas. Commandez, demandez un devis ou réservez votre retrait en ligne.</p>`}
  <ul>${services.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
  ${offre ? `<div class="offre"><b>${esc(offre.titre)}</b>${esc(offre.description || "")}${offre.jusquau ? ` — jusqu'au ${frDate(offre.jusquau)}` : ""}</div>` : ""}`}
  <div class="bas"><div class="qr">${qr}</div><p class="appel">${format === "vitrine" ? "Scannez : commandes, devis, horaires" : "Scannez pour commander, demander un devis ou voir nos horaires"}<small>${esc((base + chemin).replace(/^https?:\/\//, ""))}</small></p></div>
</div></body></html>`, 200, { "cache-control": "no-store" });
}

// ---------- Routeur ----------
export async function routesSeo(request, env, url) {
  const path = url.pathname;
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const base = siteUrl(env, url);

  // Fichiers de vérification (Search Console : méthode « fichier HTML » ; Bing ; IndexNow)
  if (env.GOOGLE_SITE_VERIFICATION && path === "/" + env.GOOGLE_SITE_VERIFICATION + ".html") return texte("google-site-verification: " + env.GOOGLE_SITE_VERIFICATION + ".html");
  if (env.BING_SITE_AUTH && path === "/BingSiteAuth.xml") return xml(`<?xml version="1.0"?><users><user>${esc(env.BING_SITE_AUTH)}</user></users>`);
  if (env.INDEXNOW_KEY && path === "/" + env.INDEXNOW_KEY + ".txt") return texte(env.INDEXNOW_KEY);

  // Devis imprimable (ou enregistrable en PDF) : le code de suivi sert de clé, aucune coordonnée du client affichée
  const md = path.match(/^\/devis\/(TD-[A-Z2-9]{4}-[A-Z2-9]{4})$/);
  if (md) {
    if (await rateLimited(env, request, "devisP", 20)) return new Response("Trop de requêtes.", { status: 429 });
    const d = await env.DB.prepare("SELECT d.*, a.adresse, a.cp, a.ville, a.metier FROM demandes_rdv d LEFT JOIN artisans_reels a ON a.siren=d.siren WHERE d.code=?").bind(md[1]).first();
    if (!d || d.devis_montant == null) return html("<p>Aucun devis pour ce code.</p>", 404, { "cache-control": "no-store", "x-robots-tag": "noindex" });
    return html(pageDevis(base, d), 200, { "cache-control": "no-store", "x-robots-tag": "noindex", "referrer-policy": "no-referrer" });
  }
  // Fiche contact (vCard 3.0) de l'établissement : nom, adresse, téléphone, email et site publics
  const mv = path.match(/^\/vcard\/(\d{9})\.vcf$/);
  if (mv) {
    const a = await env.DB.prepare("SELECT siren, nom, metier, adresse, cp, ville FROM artisans_reels WHERE siren=?").bind(mv[1]).first();
    if (!a) return new Response("Introuvable.", { status: 404 });
    const V = (await lireVitrine(env, a.siren)) || {};
    const t = (x) => String(x || "").replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\r?\n/g, " ");
    const lignes = ["BEGIN:VCARD", "VERSION:3.0", "FN:" + t(a.nom), "ORG:" + t(a.nom), a.metier ? "TITLE:" + t(a.metier) : "",
      "ADR;TYPE=WORK:;;" + t(a.adresse) + ";" + t(a.ville) + ";;" + t(a.cp) + ";France",
      V.telephone ? "TEL;TYPE=WORK,VOICE:" + t(V.telephone) : "", V.email_contact ? "EMAIL;TYPE=WORK:" + t(V.email_contact) : "",
      "URL:" + base + "/etablissement/" + a.siren + "-" + slug(a.nom), V.site ? "URL:" + t(V.site) : "",
      "NOTE:" + t((V.horaires ? "Horaires : " + V.horaires + " — " : "") + "SIREN " + a.siren + " — via Providelly"), "END:VCARD"].filter(Boolean);
    return new Response(lignes.join("\r\n") + "\r\n", { headers: { "content-type": "text/vcard; charset=utf-8", "content-disposition": `attachment; filename="${slug(a.nom) || a.siren}.vcf"`, "cache-control": "public, max-age=600", "x-content-type-options": "nosniff" } });
  }
  if (path === "/qr.svg") {
    const u = url.searchParams.get("u") || "/";
    if (!/^\/(?!\/)[A-Za-z0-9._~\-\/?=&%#]{0,200}$/.test(u)) return new Response("Chemin invalide.", { status: 400 });
    return new Response(qrSvg(base + u, { logo: url.searchParams.get("logo") !== "0" }), { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff" } });
  }

  if (path === "/sitemap.xml") {
    const c = await memo(env, "sitemap:compte", 3600000, () => env.DB.prepare(`SELECT COUNT(*) AS n FROM artisans_reels WHERE actif=1 AND ${avecPhoto()}`).first());
    const n = Math.max(1, Math.ceil(((c && c.n) || 0) / PAR_SITEMAP)), j = today();
    let s = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<sitemap><loc>${base}/sitemap-pages.xml</loc></sitemap>\n`;
    for (let i = 1; i <= n; i++) s += `<sitemap><loc>${base}/sitemaps/etablissements-${i}.xml</loc><lastmod>${j}</lastmod></sitemap>\n`;
    return xml(s + "</sitemapindex>\n");
  }
  const ms = path.match(/^\/sitemaps\/etablissements-(\d{1,3})\.xml$/);
  if (ms) {
    const i = Number(ms[1]);
    const cache = typeof caches !== "undefined" ? caches.default : null;
    if (cache) { const hit = await cache.match(request); if (hit) return hit; }
    // caches.default ne garde rien sur l'adresse workers.dev : mémoire de l'instance en plus (1 h)
    const r = await memo(env, "sitemap:" + i, 3600000, () => env.DB.prepare(`SELECT a.siren, a.nom, substr(COALESCE(v.maj_le, a.maj_le),1,10) AS maj FROM artisans_reels a LEFT JOIN vitrines v ON v.siren=a.siren WHERE a.actif=1 AND ${avecPhoto("a")} ORDER BY a.siren LIMIT ? OFFSET ?`)
      .bind(PAR_SITEMAP, (i - 1) * PAR_SITEMAP).all());
    if (!r.results.length && i > 1) return new Response("Introuvable.", { status: 404 });
    let s = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    for (const x of r.results) s += `<url><loc>${base}/etablissement/${x.siren}-${slug(x.nom)}</loc>${/^\d{4}-\d{2}-\d{2}$/.test(x.maj || "") ? `<lastmod>${x.maj}</lastmod>` : ""}</url>\n`;
    const rep = xml(s + "</urlset>\n");
    if (cache) await cache.put(request, rep.clone());
    return rep;
  }

  const me = path.match(/^\/etablissement\/(\d{9})(?:-([a-z0-9-]*))?\/?$/);
  if (me) {
    const d = await chargerEtablissement(env, me[1]);
    if (!d) return page404(base);
    const bon = slug(d.a.nom);
    if ((me[2] || "") !== bon) return new Response(null, { status: 301, headers: { location: `/etablissement/${me[1]}-${bon}` } });
    // sans vraie photo : page toujours joignable (liens et QR codes déjà diffusés) mais retirée de Google
    const vue = await env.DB.prepare(`SELECT 1 AS ok FROM artisans_reels WHERE siren=? AND ${avecPhoto()}`).bind(me[1]).first();
    return html(pageEtablissement(env, url, d), 200, vue ? {} : { "x-robots-tag": "noindex" });
  }
  // Supports généraux (particuliers, artisans) imprimés avec l'adresse providelly.fr
  if (path === "/supports/providelly") {
    const pub = PUBLICS.includes(url.searchParams.get("public")) ? url.searchParams.get("public") : "particuliers";
    const format = FORMATS[url.searchParams.get("format")] ? url.searchParams.get("format") : "affiche";
    return html(supportGeneral(pub, format), 200, { "cache-control": "public, max-age=3600" });
  }
  const mp = path.match(/^\/supports\/(\d{9})$/);
  if (mp) {
    const format = ["affiche", "flyer", "vitrine"].includes(url.searchParams.get("format")) ? url.searchParams.get("format") : "affiche";
    const d = await chargerEtablissement(env, mp[1]);
    if (!d) return page404(base);
    return pageSupport(env, url, d, format);
  }
  return null;
}


