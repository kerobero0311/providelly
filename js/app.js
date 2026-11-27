/* Terroir Direct — démo front (données fictives). Aucune donnée réelle, aucun back-end. */
(function () {
  "use strict";

  // Données de démonstration — artisans fictifs avec "Passeport de Confiance".
  const ARTISANS = [
    { nom: "Maison Lefèvre", metier: "Boulanger-pâtissier", ville: "Beauvais (60)", labels: ["Bio", "Label Rouge"], agrement: true, score: 92, dist: "2 km" },
    { nom: "Boucherie du Marché", metier: "Boucher-charcutier", ville: "Compiègne (60)", labels: ["Label Rouge"], agrement: true, score: 88, dist: "4 km" },
    { nom: "Charcuterie Morel", metier: "Charcutier-traiteur", ville: "Clermont (60)", labels: ["Fait maison"], agrement: true, score: 81, dist: "7 km" },
    { nom: "La Cave d'Émile", metier: "Fromager", ville: "Senlis (60)", labels: ["AOP", "Fermier"], agrement: true, score: 90, dist: "5 km" },
    { nom: "Chef Camille", metier: "Chef à domicile", ville: "Beauvais (60)", labels: ["MOF", "Circuit court"], agrement: true, score: 95, dist: "à domicile" },
    { nom: "Au Bon Pain d'Antan", metier: "Boulanger-pâtissier", ville: "Creil (60)", labels: ["Tradition française"], agrement: true, score: 84, dist: "9 km" },
    { nom: "Le Verger d'Oise", metier: "Primeur", ville: "Beauvais (60)", labels: ["Bio", "Local"], agrement: false, score: 79, dist: "3 km" },
    { nom: "Traiteur Saveurs & Co", metier: "Charcutier-traiteur", ville: "Compiègne (60)", labels: ["Événementiel"], agrement: true, score: 86, dist: "6 km" },
    { nom: "Fromagerie des Collines", metier: "Fromager", ville: "Clermont (60)", labels: ["AOP"], agrement: true, score: 83, dist: "8 km" }
  ];

  const $ = (s, el) => (el || document).querySelector(s);
  const grid = $("#artisanGrid");
  let currentMetier = "";

  function cardHTML(a) {
    const labels = a.labels.map((l) => `<span class="tag">${l}</span>`).join("");
    const badge = a.agrement
      ? `<span class="badge badge--ok" title="Agrément sanitaire vérifié">✓ Vérifié</span>`
      : `<span class="badge" style="background:#fff4e6;color:#a9652b" title="Vérification en cours">Vérif. en cours</span>`;
    return `<article class="a-card">
      <div class="a-card__top">
        <div><div class="a-card__name">${a.nom}</div><div class="a-card__job">${a.metier} · ${a.ville}</div></div>
        ${badge}
      </div>
      <div class="a-card__labels">${labels}</div>
      <div class="a-card__meta">
        <span class="a-card__score">Score Terroir <b>${a.score}/100</b></span>
        <span>📍 ${a.dist}</span>
      </div>
      <div class="a-card__actions">
        <button class="btn" onclick="TD.openRdv('${a.nom.replace(/'/g, "\\'")}')">📅 Rendez-vous</button>
        <button class="btn btn--ghost" onclick="TD.openProfil('${a.nom.replace(/'/g, "\\'")}')">Voir le profil</button>
      </div>
    </article>`;
  }

  function render() {
    const list = currentMetier ? ARTISANS.filter((a) => a.metier === currentMetier) : ARTISANS;
    grid.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<p style="color:var(--muted)">Aucun artisan pour ce filtre (démonstration).</p>`;
  }

  // filtres
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      currentMetier = chip.dataset.metier || "";
      render();
    });
  });

  // modale
  const modal = $("#modal"), mTitle = $("#modalTitle"), mBody = $("#modalBody");
  function open(title, html) { mTitle.textContent = title; mBody.innerHTML = html; modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false"); }
  function closeModal() { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); }
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  function openRdv(nom) {
    open("Prendre rendez-vous", `
      <p class="modal__note">Avec <strong>${nom}</strong> — artisan au Passeport de Confiance vérifié.</p>
      <form onsubmit="return TD.submitRdv(event)">
        <div class="field"><label>Type de rendez-vous</label>
          <select required><option>Commande sur-mesure</option><option>Dégustation</option><option>Pièce montée / événement</option><option>Chef / traiteur à domicile</option></select></div>
        <div class="field"><label>Date souhaitée</label><input type="date" required></div>
        <div class="field"><label>Votre email</label><input type="email" placeholder="vous@exemple.fr" required></div>
        <div class="field"><label>Précisez votre besoin</label><textarea rows="3" placeholder="Ex. : 30 parts, sans gluten…"></textarea></div>
        <button class="btn" type="submit">Envoyer la demande</button>
      </form>`);
  }
  function openProfil(nom) {
    const a = ARTISANS.find((x) => x.nom === nom) || {};
    open(nom, `
      <p class="modal__note">${a.metier || ""} · ${a.ville || ""}</p>
      <div class="modal__ok" style="text-align:left;background:#f3efe4;color:var(--ink)">
        <strong>Passeport de Confiance</strong>
        <ul style="margin:8px 0 0 18px;font-size:14px">
          <li>Agrément sanitaire : ${a.agrement ? "vérifié ✓" : "en cours"}</li>
          <li>Labels : ${(a.labels || []).join(", ") || "—"}</li>
          <li>Score Terroir : ${a.score || "—"}/100 · ${a.dist || ""}</li>
        </ul>
      </div>
      <button class="btn" onclick="TD.openRdv('${nom.replace(/'/g, "\\'")}')">📅 Prendre rendez-vous</button>`);
  }
  function openClaim() {
    open("Inscrire mon établissement", `
      <p class="modal__note">Rejoignez l'annuaire vérifié de Terroir Direct.</p>
      <form onsubmit="return TD.submitRdv(event)">
        <div class="field"><label>Nom de l'établissement</label><input required></div>
        <div class="field"><label>Métier</label><select><option>Boulanger-pâtissier</option><option>Boucher-charcutier</option><option>Charcutier-traiteur</option><option>Fromager</option><option>Chef à domicile</option><option>Primeur</option></select></div>
        <div class="field"><label>N° d'agrément sanitaire (si applicable)</label><input placeholder="FR 00 000 000 CE"></div>
        <div class="field"><label>Email professionnel</label><input type="email" required></div>
        <button class="btn" type="submit">Demander mon référencement</button>
      </form>`);
  }
  function submitRdv(e) {
    e.preventDefault();
    mBody.innerHTML = `<div class="modal__ok">✓ Demande enregistrée (démonstration).<br>L'artisan vous répondra par email.</div>
      <button class="btn" onclick="TD.closeModal()">Fermer</button>`;
    return false;
  }
  function search(e) {
    e.preventDefault();
    const m = $("#q-metier").value;
    currentMetier = m;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", (c.dataset.metier || "") === m));
    render();
    document.querySelector("#annuaire").scrollIntoView({ behavior: "smooth" });
    return false;
  }

  window.TD = { openRdv, openProfil, openClaim, submitRdv, closeModal, search };
  render();
})();
