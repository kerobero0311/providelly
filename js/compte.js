/* Providelly — espace particulier : demandes et devis, favoris, rattachement d'une demande par son code. */
(function () {
  "use strict";
  const { $, esc, api, dateFr, euro, statut, DEVIS, msg, deconnexion, onglets, fil } = window.ESP;
  const aujourdhui = new Date().toISOString().slice(0, 10);

  async function demarrer() {
    const moi = await api("/api/compte/moi");
    if (!moi.ok || !moi.connecte) { location.replace("/connexion.html?retour=" + encodeURIComponent("/compte.html")); return; }
    const u = moi.utilisateur, via = { google: "Google", microsoft: "Microsoft", email: "lien par email" }[u.fournisseur] || u.fournisseur;
    $("#qui").innerHTML = `<b>${esc(u.nom || "Mon compte")}</b><small>${esc(u.email || "")}</small>`;
    $("#profil").innerHTML = `<h2>Connexion</h2><ul class="ap-rows"><li><span>Nom</span><b>${esc(u.nom || "—")}</b></li><li><span>Email</span><b>${esc(u.email || "—")}</b></li><li><span>Connexion via</span><b>${esc(via)}</b></li></ul>`;
    if ((moi.etablissements || []).some((e) => e.statut === "actif")) $("#lienArtisan").textContent = "Ouvrir mon espace artisan →";
    $("#btnDeco").addEventListener("click", deconnexion);
    onglets((nom) => { if (nom === "favoris") chargerFavoris(); if (nom === "actus") chargerActus(); });
    chargerDemandes();
  }

  function carteDemande(d) {
    const devis = d.devis_statut ? `
      <div class="devis">
        <p><b>${esc(DEVIS[d.devis_statut] || "Devis")}</b> — <b class="m">${esc(euro(d.devis_montant))}</b>${d.devis_validite ? ` <span class="dem__meta">valable jusqu'au ${esc(dateFr(d.devis_validite))}</span>` : ""}</p>
        <p style="white-space:pre-line">${esc(d.devis_detail || "")}</p>
        ${d.devis_statut === "propose" ? (d.devis_validite && d.devis_validite < aujourdhui
          ? `<p class="dem__meta">Ce devis a expiré : contactez l'artisan pour le renouveler.</p>`
          : `<div class="dem__actions"><button class="btn" data-devis="accepte" data-id="${d.id}">Accepter le devis</button><button class="btn btn--ghost" data-devis="refuse" data-id="${d.id}">Refuser</button></div>
             <p class="dem__meta">Accepter vous engage auprès de l'artisan ; le règlement se fait chez lui.</p>`) : ""}
      </div>` : "";
    return `<article class="dem">
      <div class="dem__tete"><b>${d.siren ? `<a class="linklike" style="font-size:16px" href="/etablissement/${esc(d.siren)}">${esc(d.artisan)}</a>` : esc(d.artisan)}</b>${statut(d.statut)}</div>
      <p class="dem__meta">${esc(d.type || "Demande")} · souhaitée le ${esc(dateFr(d.date_souhaitee))}${d.creneau ? " (" + esc(d.creneau) + ")" : ""} · code <b>${esc(d.code || "—")}</b> · envoyée le ${esc(dateFr(d.cree_le))}</p>
      <p>${esc(d.besoin || "")}</p>
      ${d.reponse ? `<p><b>Réponse de l'artisan :</b> « ${esc(d.reponse)} »</p>` : ""}
      ${devis}
      ${d.code ? `<div class="dem__actions">${d.devis_montant != null ? `<a class="btn btn--ghost" href="/devis/${esc(d.code)}" target="_blank" rel="noopener">🖨 Devis imprimable</a>` : ""}${["nouvelle", "acceptee"].includes(d.statut) ? `<button class="btn btn--ghost" data-annuler-demande="${esc(d.code)}">Annuler</button>` : ""}${d.siren ? `<button class="btn btn--ghost" data-reprise="${d.id}">🔁 Commander à nouveau</button>` : ""}<button class="btn btn--ghost" data-messages="${esc(d.code)}">💬 Écrire à l'artisan${d.nb_messages ? " (" + d.nb_messages + ")" : ""}${d.non_lus ? ` <span class="pastille pastille--msg">${d.non_lus} nouveau${d.non_lus > 1 ? "x" : ""}</span>` : ""}</button></div><div class="dem__form"></div>` : ""}
      ${d.statut === "acceptee" && d.code && d.date_souhaitee >= aujourdhui ? `<div class="dem__actions"><a class="btn btn--ghost" href="/api/rdv/ics?code=${encodeURIComponent(d.code)}" download>📅 Ajouter à mon agenda</a></div>` : ""}
    </article>`;
  }

  async function chargerActus() {
    const box = $("#listeActus"), d = await api("/api/compte/actus");
    if (!d.ok) { msg(box, "err", esc(d.error || "Chargement impossible.")); return; }
    const G = { offre: "🏷 Offre", article: "📰 Actualité", fermeture: "🚧 Fermeture" };
    box.innerHTML = d.items.length ? d.items.map((x) => `<div class="actu"><small>${G[x.genre]} · <a class="linklike" href="${esc(x.page)}">${esc(x.nom)}</a>${x.ville ? " · " + esc(x.ville) : ""}${x.genre === "fermeture" ? " · du " + esc(dateFr(x.date)) + " au " + esc(dateFr(x.au)) : x.date ? " · " + (x.genre === "offre" ? "jusqu'au " : "") + esc(dateFr(x.date)) : ""}</small><h3 style="font-size:16px;margin:4px 0">${esc(x.titre)}${x.prix != null ? " — " + esc(euro(x.prix)) : ""}</h3>${x.texte ? `<p>${esc(x.texte)}</p>` : ""}</div>`).join("")
      : `<p class="vide">${d.favoris ? "Vos artisans favoris n'ont rien publié récemment." : "Ajoutez des artisans en favoris (☆ sur leur fiche) pour suivre leurs offres et actualités ici."}</p>`;
  }

  let DEMANDES = [];
  async function chargerDemandes() {
    const box = $("#listeDemandes");
    const d = await api("/api/compte/demandes");
    DEMANDES = d.items || [];
    if (!d.ok) { msg(box, "err", esc(d.error || "Chargement impossible.")); return; }
    const aDecider = d.items.filter((x) => x.devis_statut === "propose" && !(x.devis_validite && x.devis_validite < aujourdhui)).length;
    const p = $("#pDevis"); p.hidden = !aDecider; p.textContent = aDecider; p.title = aDecider + " devis à examiner";
    box.innerHTML = d.items.length ? d.items.map(carteDemande).join("")
      : `<p class="vide">Aucune demande pour l'instant.<br><a class="btn" style="margin-top:12px" href="/#annuaire">Trouver un artisan</a></p>`;
  }

  // Décision sur un devis
  $("#listeDemandes").addEventListener("click", (e) => {
    const f = e.target.closest("[data-annuler]"); if (f) { f.closest(".dem__form").innerHTML = ""; return; }
    const rp = e.target.closest("[data-reprise]");
    if (rp) {
      const d = DEMANDES.find((x) => x.id === Number(rp.dataset.reprise)); if (!d) return;
      sessionStorage.setItem("pv_reprise", JSON.stringify({ siren: d.siren, besoin: d.besoin || "" }));
      location.href = "/#artisan/" + Number(d.siren);
      return;
    }
    const an = e.target.closest("[data-annuler-demande]");
    if (an) {
      if (!confirm("Annuler cette demande ? L'artisan en sera prévenu.")) return;
      const motif = prompt("Motif (facultatif) :", "") || "";
      api("/api/rdv/annuler", { body: { code: an.dataset.annulerDemande, motif } }).then((r) => { if (!r.ok) alert(r.error || "Annulation impossible."); chargerDemandes(); });
      return;
    }
    const b = e.target.closest("[data-messages]"); if (!b) return;
    const code = b.dataset.messages, zone = b.closest(".dem").querySelector(".dem__form");
    fil(zone, () => api("/api/rdv/messages?code=" + encodeURIComponent(code)), (texte) => api("/api/rdv/messages", { body: { code, texte } }), "client")
      .then(() => { const p = b.querySelector(".pastille"); if (p) p.remove(); });
  });
  $("#listeDemandes").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-devis]"); if (!b) return;
    const decision = b.dataset.devis;
    if (!confirm(decision === "accepte" ? "Accepter ce devis ? L'artisan en sera prévenu." : "Refuser ce devis ?")) return;
    b.disabled = true;
    const d = await api("/api/compte/devis", { body: { id: Number(b.dataset.id), decision } });
    if (!d.ok) { alert(d.error || "Erreur"); b.disabled = false; return; }
    chargerDemandes();
  });

  async function chargerFavoris() {
    const box = $("#listeFavoris");
    const d = await api("/api/compte/favoris");
    if (!d.ok) { msg(box, "err", esc(d.error || "Chargement impossible.")); return; }
    box.innerHTML = d.items.length ? d.items.map((f) => `
      <article class="dem"><div class="dem__tete"><b><a class="linklike" style="font-size:16px" href="/etablissement/${esc(f.siren)}">${esc(f.nom || "SIREN " + f.siren)}</a></b>
      <button class="btn btn--ghost btn--sm" data-retirer="${esc(f.siren)}">Retirer</button></div>
      <p class="dem__meta">${esc(f.metier || "")}${f.ville ? " · " + esc(f.ville) : ""}</p></article>`).join("")
      : `<p class="vide">Aucun favori pour l'instant.</p>`;
  }
  $("#listeFavoris").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-retirer]"); if (!b) return;
    b.disabled = true;
    await api("/api/compte/favoris", { body: { siren: b.dataset.retirer, actif: false } });
    chargerFavoris();
  });

  $("#formRattacher").addEventListener("submit", async (e) => {
    e.preventDefault();
    const out = $("#retourRattacher"), code = $("#code").value.trim().toUpperCase();
    if (!/^TD-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) { msg(out, "err", "Format attendu : TD-XXXX-XXXX."); return; }
    const d = await api("/api/compte/rattacher", { body: { code } });
    if (!d.ok) { msg(out, "err", esc(d.error || "Erreur")); return; }
    msg(out, "ok", "Demande ajoutée à votre compte.");
    $("#code").value = "";
    chargerDemandes();
  });

  demarrer();
})();
