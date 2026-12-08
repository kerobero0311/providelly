/* Providelly — page de connexion : Google, Microsoft (OpenID Connect) ou lien reçu par email. */
(function () {
  "use strict";
  const { $, api, msg, esc } = window.ESP;
  const q = new URLSearchParams(location.search);
  const pour = q.get("pour") === "artisan" ? "artisan" : "particulier";
  // Retour après connexion : chemin local uniquement (le serveur le revérifie).
  const local = (s) => typeof s === "string" && /^\/(?!\/)[A-Za-z0-9._~\-\/?=&#%]*$/.test(s) && s.length <= 200;
  const retour = local(q.get("retour")) ? q.get("retour") : (pour === "artisan" ? "/artisan.html" : "/compte.html");

  const ERREURS = {
    non_configure: "Cette méthode de connexion n'est pas encore activée sur le site. Utilisez une autre méthode.",
    refus: "La connexion a été annulée.",
    expire: "La demande de connexion a expiré (10 minutes). Recommencez.",
    jeton: "Le fournisseur d'identité n'a pas confirmé votre connexion. Recommencez.",
    email: "Votre adresse email n'est pas vérifiée chez Google.",
    suspendu: "Ce compte est suspendu. Contactez l'équipe via la messagerie du site.",
    trop: "Trop de tentatives : réessayez dans une minute."
  };

  // Apparence selon le type d'espace
  if (pour === "artisan") {
    $("#pourArtisan").setAttribute("aria-current", "page");
    $("#pourParticulier").removeAttribute("aria-current");
    $("#titre").textContent = "Espace artisan";
    $("#sousTitre").textContent = "Répondez aux demandes, envoyez vos devis, personnalisez votre vitrine.";
    $("#noteArtisan").hidden = false;
    document.title = "Espace artisan — Providelly";
  }
  $("#ssoGoogle").href = "/auth/google?retour=" + encodeURIComponent(retour);
  $("#ssoMicrosoft").href = "/auth/microsoft?retour=" + encodeURIComponent(retour);

  const etat = $("#etat");
  if (q.get("erreur")) msg(etat, "err", esc(ERREURS[q.get("erreur")] || "Connexion impossible."));

  // 1) Lien reçu par email : #jeton=… (fragment jamais envoyé au serveur), effacé tout de suite de la barre d'adresse.
  const h = new URLSearchParams((location.hash || "").slice(1));
  if (h.get("jeton")) {
    const jeton = h.get("jeton"), r = local(h.get("retour")) ? h.get("retour") : retour;
    history.replaceState(null, "", location.pathname + location.search);
    $("#formulaires").hidden = true;
    msg(etat, "info", "Connexion en cours…");
    api("/api/compte/session", { body: { jeton, retour: r } }).then((d) => {
      if (d.ok) { location.replace(d.retour || r); return; }
      $("#formulaires").hidden = false;
      msg(etat, "err", esc(d.error || "Lien invalide.") + " Demandez un nouveau lien ci-dessous.");
    });
  } else {
    // 2) Déjà connecté ? Méthodes actives ?
    api("/api/compte/moi").then((d) => {
      if (!d.ok) return;
      const f = d.fournisseurs || {};
      for (const [id, actif] of [["#ssoGoogle", f.google], ["#ssoMicrosoft", f.microsoft]]) {
        if (actif) continue;
        const b = $(id); b.setAttribute("aria-disabled", "true"); b.removeAttribute("href");
        b.title = "Pas encore activé sur ce site";
      }
      if (d.connecte) {
        const qui = esc(d.utilisateur.nom || d.utilisateur.email || "votre compte");
        msg(etat, "ok", `Vous êtes connecté(e) : <b>${qui}</b>.<br><a class="linklike" href="${esc(retour)}">Ouvrir mon espace</a> · <button class="linklike" type="button" id="btnDeco">Changer de compte</button>`);
        const b = $("#btnDeco"); if (b) b.addEventListener("click", () => window.ESP.api("/api/compte/deconnexion", { body: {} }).then(() => location.reload()));
      }
      if (!f.email) $("#formLien").dataset.inactif = "1";
    });
  }

  // 3) Demande d'un lien par email
  $("#formLien").addEventListener("submit", async (e) => {
    e.preventDefault();
    const out = $("#retourLien"), email = $("#email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg(out, "err", "Saisissez une adresse email valide."); $("#email").focus(); return; }
    const btn = e.target.querySelector("button"); btn.disabled = true;
    const d = await api("/api/compte/lien", { body: { email, retour } });
    btn.disabled = false;
    if (!d.ok) { msg(out, "err", esc(d.error || "Envoi impossible.")); return; }
    if (d.envoi_actif === false) {
      msg(out, "info", "L'envoi d'emails n'est pas encore activé sur le site. Utilisez Google ou Microsoft, ou écrivez à l'équipe depuis la messagerie de la page d'accueil (bouton 💬) : elle vous transmettra un lien.");
      return;
    }
    msg(out, "ok", esc(d.message) + " Pensez à regarder dans les indésirables.");
  });
})();
