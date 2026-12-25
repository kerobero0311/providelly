/* Providelly — espace artisan : tableau de bord, demandes et devis, vitrine personnalisable, labels, supports imprimables, abonnement. */
(function () {
  "use strict";
  const { $, $$, esc, api, dateFr, euro, statut, DEVIS, msg, deconnexion, onglets, fil } = window.ESP;
  const JOURS = { lun: "Lundi", mar: "Mardi", mer: "Mercredi", jeu: "Jeudi", ven: "Vendredi", sam: "Samedi", dim: "Dimanche" };
  const SERVICES = ["Sur place", "Click & collect", "Livraison", "À domicile", "Événementiel", "Accessible PMR"];
  const REGIMES = ["Bio", "Sans gluten", "Végétarien", "Végan", "Halal", "Casher"];
  const QUALITE = ["Label Rouge", "AOP / AOC", "IGP", "Bio (certifié)", "Artisan (qualité artisanale)", "Maître artisan", "Meilleur Ouvrier de France", "Boulanger (appellation)", "Fait maison"];
  const COULEURS = { vert: "#2f5d3a", ocre: "#a9652b", bordeaux: "#7a2e3a", bleu: "#2b4f6e", ardoise: "#3c4148" };
  const RESEAUX = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", linkedin: "LinkedIn", x: "X (Twitter)", pinterest: "Pinterest" };
  const OFFRES = { promo: "Promotion", offre: "Offre", nouveaute: "Nouveauté", evenement: "Événement" };
  const LIMITES = { photos: 8, videos: 3, liens: 6, produits: 40, offres: 6, articles: 10, faq: 8 };
  const auj = () => new Date().toISOString().slice(0, 10);

  let siren = "", tableau = null, filtre = "", vitrineChargee = false, ficheChargee = false;
  const q = (p) => p + (p.includes("?") ? "&" : "?") + "siren=" + encodeURIComponent(siren);

  // ---------- démarrage ----------
  async function demarrer() {
    const moi = await api("/api/compte/moi");
    if (!moi.ok || !moi.connecte) { location.replace("/connexion.html?pour=artisan&retour=" + encodeURIComponent("/artisan.html")); return; }
    $("#btnDeco").addEventListener("click", deconnexion);
    const actifs = (moi.etablissements || []).filter((e) => e.statut === "actif");
    if (!actifs.length) { vueRattacher(moi); return; }
    $("#contenu").hidden = false;
    $("#qui").innerHTML = `<b>${esc(moi.utilisateur.nom || "Mon espace")}</b><small>${esc(moi.utilisateur.email || "")}</small>`;
    const choix = $("#choixEtab");
    const demande = new URLSearchParams(location.search).get("siren");
    siren = (actifs.find((e) => e.siren === demande) || actifs[0]).siren;
    $("#lienCsv").href = q("/api/espace/demandes.csv");
    $("#lienIcs").href = q("/api/espace/agenda.ics");
    if (actifs.length > 1) {
      choix.hidden = false;
      choix.innerHTML = actifs.map((e) => `<option value="${esc(e.siren)}"${e.siren === siren ? " selected" : ""}>${esc(e.nom || e.siren)}${e.ville ? " — " + esc(e.ville) : ""}</option>`).join("");
      choix.addEventListener("change", () => { location.search = "?siren=" + choix.value; });
    }
    onglets((nom) => {
      if (nom === "demandes") chargerDemandes();
      if (nom === "vitrine" && !vitrineChargee) chargerVitrine();
      if (nom === "fiche" && !ficheChargee) afficherFiche();
    });
    await chargerTableau();
    chargerDemandes(true);
  }

  // ---------- pas encore d'établissement : demande d'accès ----------
  function vueRattacher(moi) {
    $("#vueRattacher").hidden = false;
    const lib = { en_attente: "en cours de vérification", refuse: "refusée", suspendu: "suspendue" };
    const att = (moi.etablissements || []).filter((e) => e.statut !== "actif");
    if (att.length) $("#demandesAcces").innerHTML = `<div class="panneau"><h2>Vos demandes d'accès</h2>${att.map((e) => `<p><b>${esc(e.nom || e.siren)}</b> (SIREN ${esc(e.siren)}) — ${esc(lib[e.statut] || e.statut)}, envoyée le ${esc(dateFr(e.cree_le))}</p>`).join("")}<p class="dem__meta">Une question ? Écrivez à l'équipe depuis la messagerie de la page d'accueil (bouton 💬).</p></div>`;
    $("#formRattacher").addEventListener("submit", async (e) => {
      e.preventDefault();
      const out = $("#retourRattacher"), s = $("#siren").value.replace(/\s/g, "");
      if (!/^\d{9}$/.test(s)) { msg(out, "err", "Le SIREN compte 9 chiffres."); $("#siren").focus(); return; }
      const d = await api("/api/espace/rattacher", { body: { siren: s, preuve: $("#preuve").value } });
      if (!d.ok) { msg(out, "err", esc(d.error || "Erreur")); return; }
      if (d.deja) { location.reload(); return; }
      msg(out, "ok", "Demande envoyée. L'équipe vérifie et vous prévient par email dès que votre espace est ouvert.");
      e.target.reset();
    });
  }

  // ---------- tableau de bord ----------
  function barres(el, points, classe, unite) {
    const parJour = {}; for (const p of points) parJour[p.jour] = p.n;
    const jours = []; for (let i = 29; i >= 0; i--) jours.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
    const max = Math.max(1, ...jours.map((j) => parJour[j] || 0));
    const total = jours.reduce((s, j) => s + (parJour[j] || 0), 0);
    el.setAttribute("aria-label", `${total} ${unite} sur 30 jours`);
    el.innerHTML = jours.map((j) => { const n = parJour[j] || 0; return `<div class="${classe}" style="height:${Math.round(100 * n / max)}%" data-t="${dateFr(j)} : ${n}"></div>`; }).join("");
  }
  const LIB_ETAT = {
    gratuit: "Formule gratuite",
    seuil_proche: "Formule gratuite — seuil bientôt atteint",
    grace: "Seuil atteint — période de grâce",
    limite: "Seuil dépassé — vitrine réduite",
    pro: "Formule Pro"
  };
  async function chargerTableau() {
    const d = await api(q("/api/espace/tableau"));
    if (!d.ok) { msg($("#kpis"), "err", esc(d.error || "Chargement impossible.")); return; }
    tableau = d;
    const f = d.fiche || {}, I = d.indicateurs, A = d.abonnement;
    $("#nomEtab").textContent = f.nom || "Tableau de bord";
    $("#sousEtab").textContent = [f.metier, f.ville, "SIREN " + d.siren].filter(Boolean).join(" · ");
    const acc = (I.devis || []).find((x) => x.devis_statut === "accepte");
    const kpi = (v, t, alerte) => `<div class="kpi${alerte ? " kpi--alerte" : ""}"><b>${esc(v)}</b><span>${esc(t)}</span></div>`;
    $("#kpis").innerHTML =
      kpi(I.vues_30j, "visites de votre page (30 j)") +
      kpi(I.demandes_30j, "demandes reçues (30 j)") +
      kpi(I.messages_non_lus || 0, "messages clients non lus", (I.messages_non_lus || 0) > 0) +
      kpi((I.par_statut.nouvelle || 0), "demandes à traiter", (I.par_statut.nouvelle || 0) > 0) +
      kpi(I.taux_acceptation == null ? "—" : I.taux_acceptation + " %", "demandes acceptées") +
      kpi(I.delai_reponse_h == null ? "—" : (I.delai_reponse_h < 48 ? I.delai_reponse_h + " h" : Math.round(I.delai_reponse_h / 24) + " j"), "délai moyen de réponse") +
      kpi(acc ? euro(acc.montant) : "—", `devis acceptés${acc ? " (" + acc.n + ")" : ""}`) +
      kpi(A.clients + " / " + A.seuil, "clients servis (30 j)", A.etat === "grace" || A.etat === "limite");
    barres($("#graphVues"), I.vues, "", "visites");
    barres($("#graphDemandes"), I.demandes_par_jour, "d", "demandes");
    const remplie = I.vitrine_remplie || 0;
    $("#lienPublic").innerHTML = `<h2>Votre page publique</h2>
      <p><a class="linklike" style="font-size:15px" href="${esc(d.lien_public)}" target="_blank" rel="noopener">${esc(d.lien_public.replace(/^https?:\/\//, ""))} ↗</a></p>
      <div class="jauge" role="progressbar" aria-label="Vitrine complétée" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${remplie}"><i style="width:${Math.round(100 * remplie / 6)}%"></i></div>
      <p class="dem__meta">Vitrine complétée : ${remplie}/6 (accroche, présentation, horaires, téléphone, photos, produits). ${remplie < 6 ? `<button class="linklike" type="button" data-aller="vitrine">Compléter ma vitrine</button>` : "Bravo !"}</p>`;
    alerteAbonnement(A);
    afficherConseils(d);
    afficherAbonnement(A);
    afficherSupports(d);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-aller]"); if (!b) return;
    const t = $(`.esp__menu [data-onglet="${b.dataset.aller}"]`); if (t) t.click();
  });

  // Conseils pour être mieux trouvé : ce qui manque à la vitrine, du plus utile au moins utile
  async function afficherConseils(t) {
    const r = await api(q("/api/espace/vitrine")); const V = (r.ok && r.vitrine) || {};
    const auj2 = auj();
    const points = [
      [!!V.horaires_semaine, "Horaires de la semaine", "affiche « Ouvert maintenant » et les transmet à Google"],
      [!!V.telephone, "Téléphone", "bouton « Appeler » sur mobile"],
      [!!V.accroche && !!V.presentation, "Accroche et présentation", "ce que les clients lisent en premier"],
      [(V.produits || []).length >= 5, "Au moins 5 produits avec prix", "apparaissent dans « Qui vend… ? » et permettent de commander"],
      [(V.photos || []).length >= 3 || !!V.couverture, "Photos (3 ou plus)", "une page avec photos inspire davantage confiance"],
      [(V.offres || []).some((o) => !o.jusquau || o.jusquau >= auj2), "Une offre en cours", "affichée sur l'accueil de Providelly"],
      [(V.faq || []).length >= 2, "2 questions fréquentes", "évitent les appels répétitifs et aident Google"],
      [Object.keys(V.reseaux || {}).length > 0, "Lien vers un réseau social", "Instagram, Facebook…"],
      [(t.indicateurs.par_statut.nouvelle || 0) === 0, "Aucune demande en attente", "répondre vite fait remonter votre taux d'acceptation"]
    ];
    const faits = points.filter((x) => x[0]).length;
    $("#conseils").innerHTML = `<h2>Pour être mieux trouvé (${faits}/${points.length})</h2>
      <ul class="conseils">${points.sort((x, y) => Number(x[0]) - Number(y[0])).map(([ok, titre, pourquoi]) => `<li class="${ok ? "ok" : ""}"><b>${ok ? "✓" : "○"}</b>${esc(titre)} <small class="dem__meta">— ${esc(pourquoi)}</small></li>`).join("")}</ul>
      ${faits < points.length ? '<p style="margin-top:10px"><button class="btn btn--sm" type="button" data-aller="vitrine">Compléter ma vitrine</button></p>' : ""}`;
  }

  function alerteAbonnement(A) {
    const box = $("#alerteAbo");
    if (A.etat === "grace") msg(box, "info", `Vous avez servi ${A.clients} clients différents ce mois-ci (seuil de la formule gratuite : ${A.seuil}). Votre vitrine reste complète jusqu'au <b>${esc(dateFr(A.grace_jusquau))}</b>. <button class="linklike" type="button" data-aller="abonnement">Voir la formule Pro</button>`);
    else if (A.etat === "limite") msg(box, "err", `Seuil de la formule gratuite dépassé : votre vitrine publique est réduite (produits, offres, actualités et vidéos masqués). Les clients peuvent toujours vous envoyer des demandes. <button class="linklike" type="button" data-aller="abonnement">Passer en Pro</button>`);
    else msg(box, "", "");
  }

  // ---------- demandes ----------
  async function chargerDemandes(compteSeul) {
    const d = await api(q("/api/espace/demandes" + (filtre && !compteSeul ? "?statut=" + filtre : "")));
    const box = $("#listeDemandes");
    if (!d.ok) { msg(box, "err", esc(d.error || "Chargement impossible.")); return; }
    if (!filtre || compteSeul) {
      const n = d.items.filter((x) => x.statut === "nouvelle").length;
      const p = $("#pNouvelles"); p.hidden = !n; p.textContent = n; p.title = n + " demande(s) à traiter";
    }
    if (compteSeul) return;
    box.innerHTML = d.items.length ? d.items.map(carteDemande).join("") : `<p class="vide">Aucune demande${filtre ? " dans cette catégorie" : " pour l'instant"}.</p>`;
  }
  $$(".filtres [data-filtre]").forEach((b) => b.addEventListener("click", () => {
    filtre = b.dataset.filtre;
    $$(".filtres [data-filtre]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    chargerDemandes();
  }));

  function carteDemande(d) {
    const tel = d.tel ? `<a class="linklike" href="tel:${esc(String(d.tel).replace(/[^+0-9]/g, ""))}">${esc(d.tel)}</a>` : "";
    const devis = d.devis_statut ? `<div class="devis"><b>${esc(DEVIS[d.devis_statut])}</b> — <b class="m">${esc(euro(d.devis_montant))}</b>${d.devis_validite ? ` <span class="dem__meta">valable jusqu'au ${esc(dateFr(d.devis_validite))}</span>` : ""}<p style="white-space:pre-line">${esc(d.devis_detail || "")}</p></div>` : "";
    const actions = [];
    if (d.statut === "nouvelle") actions.push(`<button class="btn" data-action="acceptee">Accepter</button>`, `<button class="btn btn--warn" data-action="refusee">Décliner</button>`);
    if (d.statut === "acceptee") actions.push(`<button class="btn btn--ghost" data-action="traitee">Clôturer</button>`);
    if (d.devis_statut) actions.push(`<a class="btn btn--ghost" href="/devis/${esc(d.code)}" target="_blank" rel="noopener">🖨 Devis imprimable</a>`);
    actions.push(`<button class="btn btn--ghost" data-action="messages">💬 Messages${d.nb_messages ? " (" + d.nb_messages + ")" : ""}${d.non_lus ? ` <span class="pastille pastille--msg">${d.non_lus} nouveau${d.non_lus > 1 ? "x" : ""}</span>` : ""}</button>`);
    if (!["refusee", "traitee", "annulee"].includes(d.statut) && d.devis_statut !== "accepte") actions.push(`<button class="btn btn--ghost" data-action="devis">${d.devis_statut ? "Modifier le devis" : "Proposer un devis"}</button>`);
    return `<article class="dem" data-id="${d.id}">
      <div class="dem__tete"><b>${esc(d.type || "Demande")}</b>${statut(d.statut)}</div>
      <p class="dem__meta">Souhaitée le <b>${esc(dateFr(d.date_souhaitee))}</b>${d.creneau ? " (" + esc(d.creneau) + ")" : ""} · reçue le ${esc(dateFr(d.cree_le))} · code ${esc(d.code || "—")}${d.regime ? " · " + esc(d.regime) : ""}</p>
      <p style="white-space:pre-line">${esc(d.besoin || "")}</p>
      <p class="dem__meta">Client : <a class="linklike" href="mailto:${esc(d.email || "")}">${esc(d.email || "—")}</a>${tel ? " · " + tel : ""}</p>
      ${d.reponse ? `<p><b>Votre réponse${d.repondu_par === "admin" ? " (transmise par l'équipe)" : ""} :</b> « ${esc(d.reponse)} »</p>` : ""}
      ${devis}
      ${actions.length ? `<div class="dem__actions">${actions.join("")}</div>` : ""}
      <div class="dem__form"></div>
    </article>`;
  }

  // Réponses types : quelques modèles fournis + ceux que l'artisan mémorise (gardés dans ce navigateur)
  const MODELES = {
    acceptee: ["C'est noté, je vous attends à la date prévue. Règlement sur place.", "D'accord ! Votre commande sera prête au retrait ; donnez simplement votre code de suivi.", "Accepté. Un acompte de 30 % vous sera demandé en boutique pour valider la commande."],
    refusee: ["Désolé, nous sommes complets à cette date. Pouvez-vous nous proposer un autre jour ?", "Nous ne réalisons pas ce type de commande, mais merci de votre confiance."],
    traitee: ["Commande retirée, merci et à bientôt !"]
  };
  const mesModeles = () => { try { return JSON.parse(localStorage.getItem("pv_modeles") || "{}"); } catch { return {}; } };
  function memoriserModele(statut, texte) {
    if (!texte) return; const m = mesModeles(); m[statut] = [texte, ...(m[statut] || []).filter((x) => x !== texte)].slice(0, 8);
    try { localStorage.setItem("pv_modeles", JSON.stringify(m)); } catch { /* stockage indisponible */ }
  }
  const choixModeles = (statut) => { const liste = [...(mesModeles()[statut] || []), ...(MODELES[statut] || [])]; return liste.length ? `<div class="champ"><label>Réponse type (facultatif)</label><select data-modele><option value="">— Choisir un modèle —</option>${[...new Set(liste)].map((t) => `<option>${esc(t)}</option>`).join("")}</select></div>` : ""; };

  // Modèles de devis mémorisés dans ce navigateur
  const modelesDevis = () => { try { return JSON.parse(localStorage.getItem("pv_modeles_devis") || "[]"); } catch { return []; } };
  function memoriserDevis(montant, detail) {
    const nom = detail.split("\n")[0].slice(0, 50) + " — " + String(montant).replace(".", ",") + " €";
    const l = [{ nom, montant, detail }, ...modelesDevis().filter((m) => m.detail !== detail)].slice(0, 12);
    try { localStorage.setItem("pv_modeles_devis", JSON.stringify(l)); } catch { /* stockage indisponible */ }
  }
  $("#listeDemandes").addEventListener("change", (e) => {
    const md = e.target.closest("[data-modele-devis]");
    if (md && md.value !== "") { const m = modelesDevis()[Number(md.value)], f = md.closest("form"); if (m) { f.montant.value = String(m.montant).replace(".", ","); f.detail.value = m.detail; } return; }
    const s = e.target.closest("[data-modele]"); if (!s || !s.value) return;
    const ta = s.closest("form").querySelector("textarea"); ta.value = s.value; ta.dispatchEvent(new Event("input")); ta.focus();
  });
  $("#listeDemandes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-action]"); if (!b) return;
    const carte = b.closest(".dem"), id = Number(carte.dataset.id), zone = carte.querySelector(".dem__form"), a = b.dataset.action;
    if (a === "messages") {
      fil(zone, () => api(q("/api/espace/messages?id=" + id)), (texte) => api(q("/api/espace/messages"), { body: { id, texte } }), "artisan")
        .then(() => { const p = b.querySelector(".pastille"); if (p) { p.remove(); chargerTableau(); } });
      return;
    }
    if (a === "devis") {
      zone.innerHTML = `<form class="panneau" style="margin-top:12px" data-form="devis">
        <div class="grille2">
          <div class="champ"><label for="m${id}">Montant TTC (€)</label><input id="m${id}" name="montant" inputmode="decimal" required placeholder="45,00"></div>
          <div class="champ"><label for="v${id}">Valable jusqu'au</label><input id="v${id}" name="validite" type="date" min="${auj()}" value="${new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)}"></div>
        </div>
        ${modelesDevis().length ? `<div class="champ"><label for="md${id}">Partir d'un modèle (facultatif)</label><select id="md${id}" data-modele-devis><option value="">— Choisir —</option>${modelesDevis().map((m, i) => `<option value="${i}">${esc(m.nom)}</option>`).join("")}</select></div>` : ""}
        <div class="champ"><label for="t${id}">Détail (produits, quantités, retrait ou livraison, acompte éventuel)</label><textarea id="t${id}" name="detail" maxlength="1500" required></textarea></div>
        <div class="cases"><label><input type="checkbox" name="memoDevis"> Mémoriser ce devis comme modèle</label></div>
        <div class="dem__actions"><button class="btn" type="submit">Envoyer le devis au client</button><button class="btn btn--ghost" type="button" data-annuler>Annuler</button></div>
        <p class="dem__meta">Le client le reçoit par email et l'accepte ou le refuse depuis son compte. Le règlement se fait chez vous.</p>
        <div class="retour" aria-live="polite"></div></form>`;
    } else {
      const lib = { acceptee: "Message au client (facultatif) — ex. « D'accord pour samedi 10 h, acompte sur place »", refusee: "Motif ou autre date proposée (facultatif)", traitee: "Note de clôture (facultatif)" }[a];
      zone.innerHTML = `<form class="panneau" style="margin-top:12px" data-form="reponse" data-statut="${a}">
        ${choixModeles(a)}
        <div class="champ"><label for="r${id}">${esc(lib)}</label><textarea id="r${id}" name="reponse" maxlength="600"></textarea><small><span class="cpt">0</span>/600 caractères</small></div>
        <div class="cases"><label><input type="checkbox" name="memoriser"> Mémoriser ce message comme réponse type</label></div>
        <div class="dem__actions"><button class="btn${a === "refusee" ? " btn--warn" : ""}" type="submit">${{ acceptee: "Confirmer l'acceptation", refusee: "Confirmer le refus", traitee: "Clôturer la demande" }[a]}</button><button class="btn btn--ghost" type="button" data-annuler>Annuler</button></div>
        <div class="retour" aria-live="polite"></div></form>`;
      const ta = zone.querySelector("textarea"); ta.addEventListener("input", () => { zone.querySelector(".cpt").textContent = ta.value.length; });
    }
    zone.querySelector("input, textarea").focus();
  });
  $("#listeDemandes").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, id = Number(f.closest(".dem").dataset.id), out = f.querySelector(".retour");
    const btn = f.querySelector("[type=submit]"); btn.disabled = true;
    let d;
    if (f.dataset.form === "devis" && f.memoDevis && f.memoDevis.checked) memoriserDevis(f.montant.value.trim().replace(",", "."), f.detail.value.trim());
    if (f.dataset.form === "devis") d = await api(q("/api/espace/demandes/devis"), { body: { id, montant: f.montant.value.trim().replace(",", "."), detail: f.detail.value.trim(), validite: f.validite.value } });
    else {
      if (f.memoriser && f.memoriser.checked) memoriserModele(f.dataset.statut, f.reponse.value.trim());
      d = await api(q("/api/espace/demandes/repondre"), { body: { id, statut: f.dataset.statut, reponse: f.reponse.value.trim() } });
    }
    btn.disabled = false;
    if (!d.ok) { msg(out, "err", esc(d.error || "Erreur")); return; }
    chargerDemandes(); chargerTableau();
  });
  $("#listeDemandes").addEventListener("click", (e) => { if (e.target.closest("[data-annuler]")) e.target.closest(".dem__form").innerHTML = ""; });

  // ---------- éditeur de vitrine ----------
  const champ = (id, lib, val, attrs, aide) => `<div class="champ"><label for="v-${id}">${lib}</label><input id="v-${id}" name="${id}" value="${esc(val || "")}" ${attrs || ""}>${aide ? `<small>${aide}</small>` : ""}</div>`;
  const zone = (id, lib, val, max, aide) => `<div class="champ"><label for="v-${id}">${lib}</label><textarea id="v-${id}" name="${id}" maxlength="${max}">${esc(val || "")}</textarea>${aide ? `<small>${aide}</small>` : ""}</div>`;
  const cases = (nom, vocab, choisis) => `<div class="cases">${vocab.map((v, i) => `<label><input type="checkbox" name="${nom}" value="${esc(v)}"${(choisis || []).includes(v) ? " checked" : ""}> ${esc(v)}</label>`).join("")}</div>`;

  const LIGNES = {
    photos: (p) => `<div class="ligne-ed"><button type="button" class="suppr" aria-label="Retirer cette photo">×</button>
      <input data-k="url" type="url" placeholder="Adresse de la photo (https://…)" value="${esc(p.url || "")}" aria-label="Adresse de la photo">
      <input data-k="legende" maxlength="120" placeholder="Légende (ex. Notre bûche praliné)" value="${esc(p.legende || "")}" aria-label="Légende"></div>`,
    videos: (v) => `<div class="ligne-ed"><button type="button" class="suppr" aria-label="Retirer cette vidéo">×</button>
      <input data-k="url" type="url" placeholder="Lien YouTube, Vimeo ou Dailymotion" value="${esc(v.url || "")}" aria-label="Lien de la vidéo"></div>`,
    liens: (l) => `<div class="ligne-ed"><button type="button" class="suppr" aria-label="Retirer ce lien">×</button>
      <input data-k="titre" maxlength="60" placeholder="Intitulé (ex. Carte de Noël en PDF)" value="${esc(l.titre || "")}" aria-label="Intitulé du lien">
      <input data-k="url" type="url" placeholder="https://…" value="${esc(l.url || "")}" aria-label="Adresse du lien"></div>`,
    produits: (p) => `<div class="ligne-ed ligne-ed--produit"><button type="button" class="suppr" aria-label="Retirer ce produit">×</button>
      <input data-k="nom" maxlength="80" placeholder="Produit" value="${esc(p.nom || "")}" aria-label="Nom du produit">
      <input data-k="categorie" maxlength="40" placeholder="Catégorie" value="${esc(p.categorie || "")}" aria-label="Catégorie">
      <input data-k="prix" inputmode="decimal" placeholder="Prix €" value="${p.prix == null ? "" : esc(String(p.prix).replace(".", ","))}" aria-label="Prix en euros">
      <input data-k="unite" maxlength="30" placeholder="Unité (pièce, kg…)" value="${esc(p.unite || "")}" aria-label="Unité">
      <textarea data-k="description" maxlength="200" placeholder="Description, allergènes" aria-label="Description">${esc(p.description || "")}</textarea></div>`,
    offres: (o) => `<div class="ligne-ed ligne-ed--offre"><button type="button" class="suppr" aria-label="Retirer cette offre">×</button>
      <select data-k="type" aria-label="Type d'offre">${Object.entries(OFFRES).map(([k, l]) => `<option value="${k}"${o.type === k ? " selected" : ""}>${l}</option>`).join("")}</select>
      <input data-k="prix" inputmode="decimal" placeholder="Prix €" value="${o.prix == null ? "" : esc(String(o.prix).replace(".", ","))}" aria-label="Prix">
      <input data-k="prix_barre" inputmode="decimal" placeholder="Prix barré €" value="${o.prix_barre == null ? "" : esc(String(o.prix_barre).replace(".", ","))}" aria-label="Prix barré">
      <input data-k="jusquau" type="date" value="${esc(o.jusquau || "")}" aria-label="Jusqu'au">
      <input class="large" data-k="titre" maxlength="80" placeholder="Titre de l'offre" value="${esc(o.titre || "")}" aria-label="Titre de l'offre">
      <textarea data-k="description" maxlength="300" placeholder="Description" aria-label="Description de l'offre">${esc(o.description || "")}</textarea></div>`,
    faq: (x) => `<div class="ligne-ed"><button type="button" class="suppr" aria-label="Retirer cette question">×</button>
      <input data-k="q" maxlength="150" placeholder="Question" value="${esc(x.q || "")}" aria-label="Question">
      <textarea data-k="r" maxlength="600" placeholder="Réponse" aria-label="Réponse">${esc(x.r || "")}</textarea></div>`,
    articles: (a) => `<div class="ligne-ed"><button type="button" class="suppr" aria-label="Retirer cette actualité">×</button>
      <input data-k="titre" maxlength="100" placeholder="Titre" value="${esc(a.titre || "")}" aria-label="Titre de l'actualité">
      <input data-k="date" type="date" value="${esc(a.date || auj())}" aria-label="Date">
      <textarea data-k="texte" maxlength="3000" placeholder="Texte" aria-label="Texte de l'actualité">${esc(a.texte || "")}</textarea></div>`
  };
  const liste = (cle, titre, items, aide) => `<div class="panneau"><h2>${titre}</h2>${aide ? `<p class="dem__meta" style="margin-bottom:10px">${aide}</p>` : ""}
    <div class="liste-ed" data-liste="${cle}">${(items || []).map(LIGNES[cle]).join("")}</div>
    <button type="button" class="ajout" data-ajout="${cle}" style="margin-top:10px">+ Ajouter (${LIMITES[cle]} au plus)</button></div>`;

  async function chargerVitrine() {
    const d = await api(q("/api/espace/vitrine"));
    if (!d.ok) { msg($("#etatVitrine"), "err", esc(d.error || "Chargement impossible.")); return; }
    vitrineChargee = true;
    const V = d.vitrine || {}, f = (tableau && tableau.fiche) || {};
    if (V.masquee) msg($("#etatVitrine"), "err", "Votre vitrine a été masquée par l'équipe (contenu à corriger). Écrivez-nous via la messagerie pour la rétablir ; votre page affiche en attendant les seules données officielles.");
    else if (V.maj_le) msg($("#etatVitrine"), "info", `Dernière publication : ${esc(dateFr(V.maj_le))}. <a class="linklike" href="${esc(tableau ? tableau.lien_public : "#")}" target="_blank" rel="noopener">Voir ma page ↗</a>`);
    const vid = (V.videos || []).map((x) => ({ url: x.type === "youtube" ? "https://youtu.be/" + x.id : x.type === "vimeo" ? "https://vimeo.com/" + x.id : "https://www.dailymotion.com/video/" + x.id }));
    $("#formVitrine").innerHTML = `
      <div class="panneau"><h2>L'essentiel</h2>
        ${champ("accroche", "Accroche (une phrase)", V.accroche, 'maxlength="140"', "Affichée en grand en haut de votre page et sur vos affiches.")}
        ${zone("presentation", "Présentation", V.presentation, 3000)}
        ${zone("histoire", "Notre histoire (facultatif)", V.histoire, 1500)}
        ${champ("specialites", "Spécialités (séparées par des virgules, 8 au plus)", (V.specialites || []).join(", "), 'maxlength="400"')}
      </div>
      <div class="panneau"><h2>Infos pratiques</h2>
        <div class="grille2">
          ${champ("telephone", "Téléphone", V.telephone, 'type="tel" maxlength="20"')}
          ${champ("email_contact", "Email de contact public", V.email_contact, 'type="email" maxlength="160"')}
          ${champ("site", "Site internet", V.site, 'type="url" placeholder="https://…" maxlength="200"')}
          ${champ("adresse_retrait", "Adresse de retrait (si différente)", V.adresse_retrait, 'maxlength="200"')}
        </div>
        <h3>Horaires de la semaine</h3>
        <p class="dem__meta" style="margin-bottom:8px">Deux plages par jour au plus ; laissez vide les jours de fermeture. Votre page affiche alors « Ouvert maintenant » et Google lit vos horaires.</p>
        <div class="grille-horaires" role="group" aria-label="Horaires de la semaine">
          <span></span><small>Ouverture</small><small>Fermeture</small><small>Réouverture</small><small>Fermeture</small>
          ${Object.entries(JOURS).map(([j, nom]) => { const h = (V.horaires_semaine || {})[j] || []; const t = (i, k, lib) => `<input type="time" data-j="${j}" data-p="${i}" data-b="${k}" value="${esc((h[i] || [])[k === "o" ? 0 : 1] || "")}" aria-label="${nom} — ${lib}">`;
            return `<b>${nom}</b>${t(0, "o", "ouverture")}${t(0, "f", "fermeture")}${t(1, "o", "réouverture")}${t(1, "f", "fermeture du soir")}`; }).join("")}
        </div>
        <p style="margin:6px 0 12px"><button class="linklike" type="button" data-copier-lundi>Copier les horaires du lundi sur mardi → samedi</button></p>
        ${zone("horaires", "Précisions sur les horaires (facultatif)", V.horaires, 400, "Ex. : fermé les jours fériés, ouvert le dimanche en décembre.")}
        <h3>Services</h3>${cases("services", SERVICES, V.services)}
        <h3>Régimes proposés</h3>${cases("regimes", REGIMES, V.regimes)}
        <h3>Ce que les clients peuvent vous demander</h3>
        <div class="cases"><label><input type="checkbox" name="devis"${V.devis !== false ? " checked" : ""}> Demandes de devis</label><label><input type="checkbox" name="commandes"${V.commandes !== false ? " checked" : ""}> Commandes sur-mesure</label></div>
      </div>
      <div class="panneau"><h2>Fermeture exceptionnelle</h2>
        <p class="dem__meta" style="margin-bottom:10px">Congés, inventaire, travaux : un bandeau prévient vos clients sur votre page. Il disparaît tout seul après la date de fin. Les clients peuvent toujours vous écrire.</p>
        <div class="grille2">
          ${champ("ferme_du", "Fermé du", V.fermeture && V.fermeture.du, 'type="date"')}
          ${champ("ferme_au", "Au (inclus)", V.fermeture && V.fermeture.au, 'type="date"')}
        </div>
        ${champ("ferme_msg", "Message (facultatif)", V.fermeture && V.fermeture.message, 'maxlength="160" placeholder="Réouverture le 6 janvier avec la galette des rois !"')}
        <p><button class="linklike" type="button" data-sans-fermeture>Retirer la fermeture</button></p>
      </div>
      <div class="panneau"><h2>Apparence</h2>
        ${champ("couverture", "Photo de couverture (adresse https)", V.couverture, 'type="url" placeholder="https://…"', "Une image large de votre boutique ou de vos produits. Important : seules les entreprises avec une vraie photo apparaissent dans l'annuaire. Sans photo de votre part, on affiche la vue de rue Panoramax de votre adresse si elle existe ; sinon, votre fiche est masquée tant que vous n'en ajoutez pas.")}
        <h3>Couleur de la page</h3>
        <div class="couleurs" role="radiogroup" aria-label="Couleur de la page">${Object.entries(COULEURS).map(([k, c]) => `<input type="radio" name="couleur" id="c-${k}" value="${k}"${(V.couleur || "vert") === k ? " checked" : ""}><label for="c-${k}" style="background:${c}" title="${k}"><span class="sr-only">${k}</span></label>`).join("")}</div>
      </div>
      ${liste("offres", "Offres du moment", V.offres, "Promotions, nouveautés, événements. Une offre dont la date est passée disparaît toute seule.")}
      ${liste("produits", "Produits et prix", V.produits, "Prix TTC indicatifs, réglés chez vous. Indiquez les allergènes dans la description.")}
      ${liste("photos", "Photos", V.photos, "Adresses https d'images déjà en ligne (votre site, Instagram…). Vous devez en détenir les droits.")}
      ${liste("videos", "Vidéos", vid)}
      ${liste("articles", "Actualités", V.articles)}
      ${liste("faq", "Questions fréquentes", V.faq, "Ex. : « Faites-vous des gâteaux sans gluten ? », « Combien de jours à l'avance commander une pièce montée ? ». Affichées sur votre page et lisibles par Google.")}
      <div class="panneau"><h2>Réseaux sociaux</h2><div class="grille2">${Object.entries(RESEAUX).map(([k, l]) => champ("r-" + k, l, (V.reseaux || {})[k], 'type="url" placeholder="https://…"')).join("")}</div></div>
      ${liste("liens", "Autres liens", V.liens)}
      <div class="barre-enr"><span id="retourVitrine" aria-live="polite"></span><button class="btn" type="submit">Publier ma vitrine</button></div>`;
  }
  $("#formVitrine").addEventListener("click", (e) => {
    if (e.target.closest("[data-copier-lundi]")) {
      const f = e.currentTarget;
      for (const j of ["mar", "mer", "jeu", "ven", "sam"]) for (const i of [0, 1]) for (const k of ["o", "f"]) f.querySelector(`[data-j="${j}"][data-p="${i}"][data-b="${k}"]`).value = f.querySelector(`[data-j="lun"][data-p="${i}"][data-b="${k}"]`).value;
      return;
    }
    if (e.target.closest("[data-sans-fermeture]")) { for (const k of ["ferme_du", "ferme_au", "ferme_msg"]) e.currentTarget.elements[k].value = ""; return; }
    const s = e.target.closest(".suppr"); if (s) { s.closest(".ligne-ed").remove(); return; }
    const a = e.target.closest("[data-ajout]"); if (!a) return;
    const cle = a.dataset.ajout, l = $(`[data-liste="${cle}"]`);
    if (l.children.length >= LIMITES[cle]) { alert("Limite atteinte : " + LIMITES[cle] + "."); return; }
    l.insertAdjacentHTML("beforeend", LIGNES[cle]({}));
    const el = l.lastElementChild.querySelector("input, textarea, select"); if (el) el.focus();
  });
  function lireVitrine(f) {
    const v = {};
    for (const k of ["accroche", "presentation", "histoire", "telephone", "email_contact", "site", "adresse_retrait", "horaires", "couverture"]) v[k] = f.elements[k].value.trim();
    v.specialites = f.elements.specialites.value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 8);
    v.services = $$('input[name="services"]:checked', f).map((x) => x.value);
    v.regimes = $$('input[name="regimes"]:checked', f).map((x) => x.value);
    v.devis = f.elements.devis.checked; v.commandes = f.elements.commandes.checked;
    v.couleur = (f.querySelector('input[name="couleur"]:checked') || {}).value || "vert";
    v.reseaux = {}; for (const k of Object.keys(RESEAUX)) { const x = f.elements["r-" + k].value.trim(); if (x) v.reseaux[k] = x; }
    for (const cle of Object.keys(LIGNES)) {
      v[cle] = $$(`[data-liste="${cle}"] .ligne-ed`, f).map((ligne) => {
        const o = {}; $$("[data-k]", ligne).forEach((x) => { o[x.dataset.k] = x.value.trim(); });
        for (const p of ["prix", "prix_barre"]) if (p in o) o[p] = o[p] === "" ? null : o[p].replace(",", ".");
        return o;
      });
    }
    v.videos = v.videos.map((x) => x.url).filter(Boolean);
    v.horaires_semaine = {};
    for (const j of Object.keys(JOURS)) {
      const pl = [0, 1].map((i) => [f.querySelector(`[data-j="${j}"][data-p="${i}"][data-b="o"]`).value, f.querySelector(`[data-j="${j}"][data-p="${i}"][data-b="f"]`).value]).filter(([o, c]) => o && c);
      if (pl.length) v.horaires_semaine[j] = pl;
    }
    const du = f.elements.ferme_du.value, au = f.elements.ferme_au.value;
    v.fermeture = du && au ? { du, au, message: f.elements.ferme_msg.value.trim() } : null;
    return v;
  }
  $("#formVitrine").addEventListener("submit", async (e) => {
    e.preventDefault();
    const out = $("#retourVitrine"), btn = e.target.querySelector("[type=submit]");
    const v = lireVitrine(e.target);
    const http = [v.site, v.couverture, ...Object.values(v.reseaux), ...v.photos.map((p) => p.url), ...v.liens.map((l) => l.url)].filter((x) => x && !/^https:\/\//i.test(x));
    if (http.length) { out.innerHTML = `<span class="msg msg--err" role="alert">Les adresses doivent commencer par https:// (${esc(http[0])}).</span>`; return; }
    const incoherent = Object.entries(v.horaires_semaine).find(([, pl]) => pl.some(([o, c]) => o >= c));
    if (incoherent) { out.innerHTML = `<span class="msg msg--err" role="alert">${esc(JOURS[incoherent[0]])} : l'heure de fermeture doit suivre l'heure d'ouverture.</span>`; return; }
    if (v.fermeture && v.fermeture.au < v.fermeture.du) { out.innerHTML = `<span class="msg msg--err" role="alert">La date de fin de fermeture précède la date de début.</span>`; return; }
    if ((e.target.elements.ferme_du.value || e.target.elements.ferme_au.value) && !v.fermeture) { out.innerHTML = `<span class="msg msg--err" role="alert">Indiquez les deux dates de fermeture (ou retirez-la).</span>`; return; }
    btn.disabled = true; out.textContent = "Publication…";
    const d = await api(q("/api/espace/vitrine"), { body: { vitrine: v } });
    btn.disabled = false;
    if (!d.ok) { out.innerHTML = `<span class="msg msg--err" role="alert">${esc(d.error || "Erreur")}</span>`; return; }
    const ecartes = v.photos.length - d.vitrine.photos.length + v.videos.length - d.vitrine.videos.length + v.produits.filter((p) => p.nom).length - d.vitrine.produits.length;
    vitrineChargee = false; await chargerVitrine(); chargerTableau();
    msg($("#etatVitrine"), "ok", `Vitrine publiée ✓ <a class="linklike" href="${esc(d.page)}" target="_blank" rel="noopener">Voir ma page ↗</a>${ecartes > 0 ? ` — ${ecartes} élément(s) non valides écartés (adresse ou lien vidéo non reconnu).` : ""}`);
    $("#etatVitrine").scrollIntoView({ block: "center" });
  });

  // ---------- labels et agrément (validation par l'équipe) ----------
  function afficherFiche() {
    ficheChargee = true;
    $("#formFiche").innerHTML = `
      <h2>Signes de qualité</h2>
      <p class="dem__meta" style="margin-bottom:8px">Cochez seulement ce que vous pouvez justifier (certificat, diplôme, cahier des charges). L'équipe peut vous demander une preuve.</p>
      ${cases("qualite", QUALITE, [])}
      <div class="grille2" style="margin-top:16px">
        <div class="champ"><label for="f-agrement">N° d'agrément sanitaire (si vous en avez un)</label><input id="f-agrement" name="agrement" placeholder="FR 60.057.001 CE" maxlength="24"><small>La vente directe au consommateur n'en exige généralement pas.</small></div>
        <div class="champ"><label for="f-dispo">Disponibilités pour les rendez-vous</label><input id="f-dispo" name="disponibilites" maxlength="300" placeholder="Mar-Sam, retrait 8 h-12 h"></div>
      </div>
      <button class="btn" type="submit">Envoyer pour vérification</button>`;
  }
  $("#formFiche").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, out = $("#retourFiche");
    const champs = { qualite: $$('input[name="qualite"]:checked', f).map((x) => x.value), agrement: f.agrement.value.trim(), disponibilites: f.disponibilites.value.trim() };
    if (champs.agrement && !/^FR[ .-]?\d{2}[ .-]?\d{3}[ .-]?\d{3}[ .-]?CE$/i.test(champs.agrement)) { msg(out, "err", "Format d'agrément attendu : FR 60.057.001 CE."); return; }
    const d = await api(q("/api/espace/fiche"), { body: { champs } });
    if (!d.ok) { msg(out, "err", esc(d.error || "Erreur")); return; }
    msg(out, "ok", "Envoyé. Ces informations apparaîtront sur votre fiche après vérification par l'équipe.");
    f.reset();
  });

  // ---------- supports imprimables ----------
  function afficherSupports(d) {
    const chemin = new URL(d.lien_public).pathname;
    const sup = (format, titre, texte) => `<div class="support"><img src="/qr.svg?u=${encodeURIComponent(chemin + "?utm_source=qr&utm_medium=" + format)}" alt="" width="150" height="150"><h2>${titre}</h2><p class="dem__meta">${texte}</p><p style="margin-top:10px"><a class="btn btn--sm" href="/supports/${esc(d.siren)}?format=${format}" target="_blank" rel="noopener">Ouvrir et imprimer</a></p></div>`;
    $("#supports").innerHTML =
      sup("affiche", "Affiche A4", "Pour la vitrine ou le comptoir : votre nom, votre accroche, votre offre du moment et le QR code.") +
      sup("flyer", "Flyer A5", "À glisser dans les sacs ou à poser en caisse.") +
      sup("vitrine", "Vitrophanie A6", "Petit format pour la porte ou la caisse : « Retrouvez-nous sur Providelly ».") +
      `<div class="support"><img src="/qr.svg?u=${encodeURIComponent(chemin)}" alt="QR code de votre page" width="150" height="150"><h2>QR code seul</h2><p class="dem__meta">Pour votre carte de visite, vos étiquettes ou vos réseaux.</p><p style="margin-top:10px"><a class="btn btn--sm" href="/qr.svg?u=${encodeURIComponent(chemin)}" download="qr-providelly.svg">Télécharger (SVG)</a></p></div>`;
  }

  // ---------- abonnement ----------
  function afficherAbonnement(A) {
    const pct = Math.min(100, Math.round(100 * A.clients / A.seuil));
    const etat = {
      gratuit: `Vous avez servi <b>${A.clients}</b> client(s) différent(s) ces 30 derniers jours. La formule gratuite couvre jusqu'à <b>${A.seuil}</b> clients différents par période de 30 jours.`,
      seuil_proche: `Vous approchez du seuil : <b>${A.clients}</b> clients sur <b>${A.seuil}</b>. Au-delà, vous disposerez de 30 jours avant que votre vitrine ne soit réduite.`,
      grace: `Seuil atteint le ${esc(dateFr(A.seuil_atteint_le))} : votre vitrine reste complète jusqu'au <b>${esc(dateFr(A.grace_jusquau))}</b>. Passez en Pro pour la garder ensuite.`,
      limite: `Période de grâce terminée : votre vitrine publique est réduite (produits, offres, actualités, vidéos et liens masqués ; 3 photos). Vos clients peuvent toujours vous écrire et vous recevez toujours leurs demandes.`,
      pro: `Formule Pro active jusqu'au <b>${esc(dateFr(A.pro_jusquau))}</b>. Merci !`
    }[A.etat] || "";
    $("#abonnement").innerHTML = `
      <div class="panneau"><h2>${esc(LIB_ETAT[A.etat] || A.etat)}</h2>
        <div class="jauge" role="progressbar" aria-label="Clients servis sur 30 jours" aria-valuemin="0" aria-valuemax="${A.seuil}" aria-valuenow="${A.clients}"><i class="${pct >= 80 ? "chaud" : ""}" style="width:${pct}%"></i></div>
        <p class="dem__meta">${A.clients} / ${A.seuil} clients différents servis (demandes acceptées ou clôturées) sur 30 jours glissants</p>
        <p style="margin-top:10px">${etat}</p></div>
      <div class="abo">
        <div class="formule${A.etat !== "pro" ? " formule--pro" : ""}" style="${A.etat === "pro" ? "" : "box-shadow:none;border-color:var(--line)"}"><h3>Gratuit</h3><p class="prix">0 €</p>
          <ul class="checklist checklist--dark"><li>Fiche vérifiée et page indexée par Google</li><li>Demandes, devis et suivi illimités</li><li>Vitrine complète jusqu'à ${A.seuil} clients servis par mois</li><li>QR code et affiches</li><li>Aucune commission</li></ul></div>
        <div class="formule formule--pro"><h3>Pro</h3><p class="prix">${esc(A.prix)}</p>
          <ul class="checklist checklist--dark"><li>Tout le gratuit, sans limite de clients</li><li>Vitrine complète en permanence : produits, offres, actualités, vidéos</li><li>Aucune commission sur vos ventes</li></ul>
          ${A.etat === "pro" ? "" : `<p class="dem__meta" style="margin-top:10px">Pas de paiement en ligne : pour passer en Pro, écrivez à l'équipe depuis la messagerie de la <a class="linklike" href="/">page d'accueil</a> (bouton 💬). Elle active la formule et vous envoie la facture.</p>`}</div>
      </div>`;
  }

  demarrer();
})();
