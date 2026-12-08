/* Providelly — outils partagés des pages connexion.html, compte.html et artisan.html. */
(function () {
  "use strict";
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

  // Appel de l'API (cookie de session envoyé automatiquement, même origine).
  async function api(path, opts) {
    const o = opts || {};
    const init = { method: o.method || (o.body !== undefined ? "POST" : "GET"), credentials: "same-origin", headers: {} };
    if (o.body !== undefined) { init.headers["content-type"] = "application/json"; init.body = JSON.stringify(o.body); }
    try {
      const r = await fetch(path, init);
      const d = await r.json().catch(() => ({ ok: false, error: "Réponse illisible du serveur." }));
      d._status = r.status;
      return d;
    } catch (e) { return { ok: false, error: "Connexion au serveur impossible.", _status: 0 }; }
  }

  const dateFr = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || "—"); };
  const euro = (n) => n == null || n === "" ? "—" : Number(n).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  const STATUTS = { nouvelle: "En attente", acceptee: "Acceptée", refusee: "Déclinée", traitee: "Clôturée" };
  const statut = (s) => `<span class="statut statut--${esc(s)}">${esc(STATUTS[s] || s)}</span>`;
  const DEVIS = { propose: "Devis proposé", accepte: "Devis accepté", refuse: "Devis refusé" };

  // Message accessible dans un conteneur (role=status ou alert selon le type).
  function msg(el, type, html) {
    if (!el) return;
    el.innerHTML = html ? `<div class="msg msg--${type}" role="${type === "err" ? "alert" : "status"}">${html}</div>` : "";
  }

  async function deconnexion() {
    await api("/api/compte/deconnexion", { body: {} });
    location.href = "/";
  }

  // Rubriques à onglets : boutons [data-onglet] dans .esp__menu, sections [data-panneau].
  function onglets(onChange) {
    const boutons = $$(".esp__menu [data-onglet]");
    const choisir = (nom, focus) => {
      boutons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.onglet === nom)));
      $$("[data-panneau]").forEach((p) => { p.hidden = p.dataset.panneau !== nom; });
      if (history.replaceState) history.replaceState(null, "", "#" + nom);
      if (onChange) onChange(nom);
      if (focus) { const h = $(`[data-panneau="${nom}"] h1, [data-panneau="${nom}"] h2`); if (h) { h.setAttribute("tabindex", "-1"); h.focus(); } }
    };
    boutons.forEach((b, i) => {
      b.addEventListener("click", () => choisir(b.dataset.onglet, true));
      b.addEventListener("keydown", (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const n = boutons[(i + d + boutons.length) % boutons.length]; n.focus(); choisir(n.dataset.onglet, false);
      });
    });
    const depart = (location.hash || "").slice(1);
    choisir(boutons.some((b) => b.dataset.onglet === depart) ? depart : boutons[0].dataset.onglet, false);
    return choisir;
  }

  window.ESP = { esc, $, $$, api, dateFr, euro, statut, STATUTS, DEVIS, msg, deconnexion, onglets };
})();
