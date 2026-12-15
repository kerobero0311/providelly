// Providelly — console d'administration (lecture seule, protégée par jeton).
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const KEY = "td_admin_token";
  let current = "demandes";
  let cache = { demandes: [], inscriptions: [], modifications: [], messagerie: [], comptes: [], abonnements: [], vitrines: [] };
  let regles = null, nbUtilisateurs = 0;
  const liensGeneres = {}; // liens de connexion générés pendant la session (affichés pour être copiés)

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  async function api(path) {
    const token = sessionStorage.getItem(KEY) || "";
    const res = await fetch(path, { headers: { "x-admin-token": token } });
    if (res.status === 401) throw new Error("401");
    return res.json();
  }

  async function login() {
    const t = $("#token").value.trim();
    if (!t) return;
    sessionStorage.setItem(KEY, t);
    try {
      await loadAll();
      $("#loginView").hidden = true;
      $("#dashView").hidden = false;
      $("#logout").hidden = false;
      $("#tableWrap").focus();
    } catch (e) {
      sessionStorage.removeItem(KEY);
      $("#loginErr").textContent = e.message === "401" ? "Jeton incorrect." : "Connexion impossible.";
    }
  }
  function logout() { sessionStorage.removeItem(KEY); location.reload(); }

  async function loadAll() {
    const [d, i, m, c, s] = await Promise.all([api("/api/admin/demandes"), api("/api/admin/inscriptions"), api("/api/admin/modifications"), api("/api/admin/chats"), api("/api/stats")]);
    cache.demandes = d.items || [];
    cache.inscriptions = i.items || [];
    cache.modifications = m.items || [];
    cache.messagerie = c.items || [];
    // Comptes, abonnements, vitrines : tolérant si la migration 0003 n'est pas encore appliquée.
    const sur = (path) => api(path).catch((e) => { if (e.message === "401") throw e; return { items: [] }; });
    const [co, ab, vi, st] = await Promise.all([sur("/api/admin/comptes"), sur("/api/admin/abonnements"), sur("/api/admin/vitrines"), sur("/api/admin/stats")]);
    cache.stats = st.stats || null;
    cache.comptes = co.items || []; nbUtilisateurs = co.utilisateurs || 0;
    cache.abonnements = ab.items || []; regles = ab.regles || null;
    cache.vitrines = vi.items || [];
    const modPending = cache.modifications.filter((x) => x.statut === "en_attente").length;
    const chatUnread = cache.messagerie.reduce((n, x) => n + (Number(x.non_lus) || 0), 0);
    const ps = s.rdv_par_statut || {};
    const abouties = (ps.acceptee || 0) + (ps.traitee || 0);
    const jauge = (v, cible) => `<b>${v}<small style="font-size:16px;color:var(--muted)"> / ${cible}</small></b>`;
    $("#kpis").innerHTML =
      `<div class="kpi-box" title="Objectif SMART : 10 fiches complétées avant le 15/01/2027">${jauge(s.fiches_completees ?? 0, 10)}<span>fiches complétées (objectif)</span></div>
       <div class="kpi-box" title="Objectif SMART : 5 demandes de RDV abouties avant le 15/01/2027">${jauge(abouties, 5)}<span>RDV aboutis (objectif)</span></div>
       <div class="kpi-box"><b>${s.demandes_rdv ?? cache.demandes.length}</b><span>demandes de rendez-vous</span></div>
       <div class="kpi-box"><b>${s.inscriptions ?? cache.inscriptions.length}</b><span>inscriptions d'artisans</span></div>
       <div class="kpi-box"><b>${modPending}</b><span>modifications à valider</span></div>
       <div class="kpi-box"><b>${chatUnread}</b><span>messages non lus</span></div>
       <div class="kpi-box"><b>${cache.comptes.filter((x) => x.statut === "en_attente").length}</b><span>espaces artisan à vérifier</span></div>
       <div class="kpi-box"><b>${nbUtilisateurs}</b><span>comptes créés</span></div>`;
    const perdu = $("#tableWrap").contains(document.activeElement) || document.activeElement === document.body;
    renderTable();
    if (perdu) $("#tableWrap").focus(); // le bouton utilisé vient d'être redessiné : garder sa place au clavier
  }

  const ST = { nouvelle: ["nouvelle", "Nouvelle"], acceptee: ["traitee", "Acceptée"], refusee: ["refusee", "Déclinée"], traitee: ["traitee", "Clôturée"], annulee: ["refusee", "Annulée (client)"] };
  function stBadge(s) {
    const m = ST[s] || ST.nouvelle;
    return `<span class="st st--${m[0]}">${current === "inscriptions" && s === "traitee" ? "Traitée" : m[1]}</span>`;
  }
  function rdvActions(r) {
    let h = "";
    if (r.statut === "nouvelle") h += `<button class="act" onclick="ADMIN.repondre(${r.id},'acceptee')">✓ Acceptée</button><button class="act" onclick="ADMIN.repondre(${r.id},'refusee')">✕ Déclinée</button>`;
    else if (r.statut !== "traitee") h += `<button class="act" onclick="ADMIN.setStatut(${r.id},'traitee')">Clôturer</button>`;
    else h += `<button class="act" onclick="ADMIN.setStatut(${r.id},'nouvelle')">↩ Rouvrir</button>`;
    return h + `<button class="act" onclick="ADMIN.messages(${r.id})">💬 Messages</button><button class="act act--del" onclick="ADMIN.remove(${r.id})">🗑 Suppr.</button>`;
  }
  function actions(r) { // inscriptions
    const toggle = (r.statut === "traitee") ? "nouvelle" : "traitee";
    const lbl = (r.statut === "traitee") ? "↩ Rouvrir" : "✓ Traitée";
    const ouvrir = r.siren && r.statut !== "traitee" ? `<button class="act" onclick="ADMIN.ouvrirEspace(${r.id})" title="Créer le compte (lien email) et l'espace artisan après vérification">🔑 Ouvrir l'espace</button>` : "";
    const lien = liensGeneres["i" + r.id] ? `<code class="lien-copie">${esc(liensGeneres["i" + r.id])}</code>` : "";
    return ouvrir + `<button class="act" onclick="ADMIN.setStatut(${r.id},'${toggle}')">${lbl}</button>` +
      `<button class="act act--del" onclick="ADMIN.remove(${r.id})">🗑 Suppr.</button>` + lien;
  }
  function modBadge(s) {
    const map = { approuvee: ["traitee", "Approuvée"], refusee: ["nouvelle", "Refusée"], en_attente: ["nouvelle", "En attente"] };
    const m = map[s] || map.en_attente;
    return `<span class="st st--${m[0]}">${m[1]}</span>`;
  }
  function champsPreview(json) {
    let o = {}; try { o = JSON.parse(json) || {}; } catch { o = {}; }
    return Object.keys(o).map((k) => `<div><b>${k}</b> : ${esc(String(o[k]).slice(0, 80))}</div>`).join("") || "—";
  }
  function modActions(r) {
    if (r.statut !== "en_attente") return "<span class='muted'>—</span>";
    return `<button class="act" onclick="ADMIN.approveMod(${r.id})">✓ Approuver</button><button class="act act--del" onclick="ADMIN.rejectMod(${r.id})">✕ Refuser</button>`;
  }
  function renderChats(wrap, threads) {
    if (!threads.length) { wrap.innerHTML = `<p class="muted">Aucun message pour l'instant.</p>`; return; }
    let html = "<table class='data'><thead><tr><th>Fil</th><th>Email</th><th>Dernier message</th><th>Non lus</th><th>Màj</th><th>Actions</th></tr></thead><tbody>";
    threads.forEach((t) => {
      html += `<tr><td class="muted">${esc(String(t.thread).slice(0, 8))}…</td><td>${esc(t.email) || "—"}</td><td>${esc(String(t.dernier_texte || "").slice(0, 60))}</td><td>${Number(t.non_lus) > 0 ? `<span class="st st--nouvelle">${t.non_lus}</span>` : "0"}</td><td class="muted">${esc(t.dernier)}</td><td><button class="act" onclick="ADMIN.openThread('${esc(t.thread)}')">Ouvrir</button></td></tr>`;
    });
    html += "</tbody></table><div id='threadView'></div>";
    wrap.innerHTML = html;
  }
  async function openThread(thread) {
    const d = await api("/api/admin/chat?thread=" + encodeURIComponent(thread));
    const msgs = (d && d.items) || [];
    const tv = $("#threadView"); if (!tv) return;
    tv.innerHTML = `<div class="thread"><h2>Conversation — fil ${esc(String(thread).slice(0, 8))}…</h2>
      <div class="thread-msgs" role="log" aria-label="Messages du fil" tabindex="0">${msgs.map((m) => `<div class="cm cm--${m.expediteur === "admin" ? "me" : "admin"}">${esc(m.texte)}</div>`).join("") || '<p class="muted">—</p>'}</div>
      <form onsubmit="return ADMIN.replyChat(event,'${esc(thread)}')"><input id="replyInput" aria-label="Votre réponse" placeholder="Votre réponse…" autocomplete="off" required><button class="btn btn--sm" type="submit">Répondre</button></form></div>`;
    tv.scrollIntoView({ block: "nearest" }); $("#replyInput").focus();
  }
  async function replyChat(e, thread) {
    e.preventDefault();
    const inp = document.querySelector("#replyInput"), texte = inp.value.trim();
    if (!texte) return false;
    inp.value = "";
    await post("/api/admin/chat/reply", { thread, texte });
    await loadAll();
    await openThread(thread);
    return false;
  }
  function renderTable() {
    const wrap = $("#tableWrap");
    const rows = cache[current];
    if (current === "messagerie") { renderChats(wrap, rows); return; }
    if (current === "comptes") { renderComptes(wrap, rows); return; }
    if (current === "abonnements") { renderAbonnements(wrap, rows); return; }
    if (current === "vitrines") { renderVitrines(wrap, rows); return; }
    if (current === "stats") { renderStats(wrap, cache.stats); return; }
    if (!rows.length) { wrap.innerHTML = `<p class="muted">Aucune entrée pour l'instant.</p>`; return; }
    let html = "<table class='data'><thead><tr>";
    if (current === "demandes") {
      html += "<th>#</th><th>Statut</th><th>Artisan</th><th>Objet</th><th>Date</th><th>Client</th><th>Besoin</th><th>Réponse</th><th>Reçu le</th><th>Actions</th></tr></thead><tbody>";
      rows.forEach((r) => {
        const art = esc(r.artisan) + (r.siren ? `<br><a class="muted" href="/#artisan/${esc(r.siren)}" target="_blank" rel="noopener">SIREN ${esc(r.siren)}</a>` : "");
        html += `<tr><td>${r.id}${r.code ? `<br><span class="muted">${esc(r.code)}</span>` : ""}</td><td>${stBadge(r.statut)}</td><td>${art}</td><td>${esc(r.type)}${r.regime ? `<br><span class="muted">${esc(r.regime)}</span>` : ""}</td><td>${esc(r.date_souhaitee)}${r.creneau ? `<br><span class="muted">${esc(r.creneau)}</span>` : ""}</td><td>${esc(r.email)}${r.tel ? `<br>${esc(r.tel)}` : ""}</td><td>${esc(r.besoin)}</td><td>${esc(r.reponse || "")}</td><td class="muted">${esc(r.cree_le)}</td><td>${rdvActions(r)}</td></tr>`;
      });
    } else if (current === "inscriptions") {
      html += "<th>#</th><th>Statut</th><th>Établissement</th><th>Métier</th><th>Agrément</th><th>Email</th><th>Reçu le</th><th>Actions</th></tr></thead><tbody>";
      rows.forEach((r) => {
        const sir = r.siren ? `<br><a class="muted" href="https://annuaire-entreprises.data.gouv.fr/entreprise/${esc(r.siren)}" target="_blank" rel="noopener">SIREN ${esc(r.siren)} ↗</a>` : "";
        html += `<tr><td>${r.id}</td><td>${stBadge(r.statut)}</td><td>${esc(r.etablissement)}${sir}</td><td>${esc(r.metier)}</td><td>${esc(r.agrement)}</td><td>${esc(r.email)}</td><td class="muted">${esc(r.cree_le)}</td><td>${actions(r)}</td></tr>`;
      });
    } else {
      html += "<th>#</th><th>Statut</th><th>Artisan (id)</th><th>Champs proposés</th><th>Email</th><th>Reçu le</th><th>Actions</th></tr></thead><tbody>";
      rows.forEach((r) => {
        html += `<tr><td>${r.id}</td><td>${modBadge(r.statut)}</td><td>#${r.artisan_id} ${esc(r.artisan_nom)}</td><td>${champsPreview(r.champs)}</td><td>${esc(r.email)}</td><td class="muted">${esc(r.cree_le)}</td><td>${modActions(r)}</td></tr>`;
      });
    }
    html += "</tbody></table>";
    wrap.innerHTML = html;
  }

  async function post(path, body) {
    const token = sessionStorage.getItem(KEY) || "";
    const res = await fetch(path, { method: "POST", headers: { "x-admin-token": token, "content-type": "application/json" }, body: JSON.stringify(body) });
    return res.json();
  }
  const base = () => (current === "demandes" ? "/api/admin/demandes" : "/api/admin/inscriptions");
  async function setStatut(id, statut) { await post(base() + "/update", { id, statut }); await loadAll(); }
  // Réponse de l'artisan (recueillie par l'équipe en phase pilote), relayée au client par email si configuré.
  async function repondre(id, statut) {
    const msg = prompt(statut === "acceptee" ? "Message de l'artisan pour le client (facultatif) : ex. « D'accord pour samedi 10 h, acompte sur place »" : "Motif ou alternative proposée (facultatif) :", "");
    if (msg === null) return;
    const out = await post("/api/admin/demandes/update", { id, statut, reponse: msg });
    if (!out.ok) alert(out.error || "Erreur"); await loadAll();
  }
  async function purge() {
    if (!confirm("RGPD : supprimer définitivement les demandes de RDV et messages de plus de 12 mois ?")) return;
    const out = await post("/api/admin/purge", { jours: 365 });
    alert(out.ok ? `${out.demandes_supprimees} demande(s) et ${out.messages_supprimes} message(s) supprimés.` : (out.error || "Erreur"));
    await loadAll();
  }
  async function remove(id) { if (!confirm("Supprimer définitivement l'entrée #" + id + " ?")) return; await post(base() + "/delete", { id }); await loadAll(); }
  async function refresh() { await loadAll(); }
  async function approveMod(id) { await post("/api/admin/modifications/approve", { id }); await loadAll(); }
  async function rejectMod(id) { if (!confirm("Refuser la modification #" + id + " ?")) return; await post("/api/admin/modifications/reject", { id }); await loadAll(); }

  function exportCsv() {
    const rows = cache[current];
    if (!rows.length) return;
    const cols = Object.keys(rows[0]);
    const csv = [cols.join(";")].concat(rows.map((r) => cols.map((c) => `"${String(r[c] == null ? "" : r[c]).replace(/"/g, '""')}"`).join(";"))).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "providelly-" + current + ".csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ---------- Statistiques (30 derniers jours, sans donnée personnelle) ----------
  function renderStats(wrap, S) {
    if (!S) { wrap.innerHTML = `<p class="muted">Statistiques indisponibles.</p>`; return; }
    const box = (v, t) => `<div class="kpi-box"><b>${esc(String(v))}</b><span>${esc(t)}</span></div>`;
    const jours = []; for (let i = 29; i >= 0; i--) jours.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
    const pj = {}; (S.demandes_par_jour || []).forEach((r) => { pj[r.jour] = r.n; });
    const max = Math.max(1, ...jours.map((j) => pj[j] || 0));
    const barres = jours.map((j) => `<div title="${j.split("-").reverse().join("/")} : ${pj[j] || 0}" style="flex:1;background:var(--green);border-radius:3px 3px 0 0;min-height:2px;height:${Math.round(100 * (pj[j] || 0) / max)}%"></div>`).join("");
    const euroFr = (n) => Number(n || 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
    wrap.innerHTML = `<div class="kpis">
        ${box(S.utilisateurs, "comptes (dont " + S.utilisateurs_30j + " en 30 j)")}${box(S.espaces_actifs, "espaces artisan actifs")}${box(S.espaces_a_verifier, "espaces à vérifier")}
        ${box(S.demandes_30j, "demandes (30 j)")}${box(S.abouties_30j, "demandes abouties (30 j)")}${box(S.repondues_par_artisan_30j, "réponses directes d'artisans (30 j)")}
        ${box(S.devis_acceptes + " / " + S.devis, "devis acceptés / proposés")}${box(euroFr(S.devis_montant_accepte), "montant des devis acceptés")}
        ${box(S.vues_30j, "visites de fiches (30 j, " + S.fiches_vues_30j + " fiches)")}${box(S.vitrines + (S.vitrines_masquees ? " (" + S.vitrines_masquees + " masquées)" : ""), "vitrines publiées")}
        ${box(S.pro_actifs, "abonnements Pro en cours")}${box(S.favoris, "favoris enregistrés")}
      </div>
      <h2 style="margin:18px 0 8px;font-size:19px">Demandes par jour (30 j)</h2>
      <div role="img" aria-label="Demandes par jour sur 30 jours : ${jours.reduce((n, j) => n + (pj[j] || 0), 0)} au total, ${Math.max(0, ...jours.map((j) => pj[j] || 0))} au plus en un jour" style="display:flex;align-items:flex-end;gap:3px;height:120px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px">${barres}</div>
      <h2 style="margin:18px 0 8px;font-size:19px">Fiches les plus visitées (30 j)</h2>
      ${(S.top_fiches || []).length ? `<table class="data"><thead><tr><th>Établissement</th><th>Ville</th><th>Visites</th></tr></thead><tbody>${S.top_fiches.map((r) => `<tr><td><a href="/etablissement/${esc(r.siren)}" target="_blank" rel="noopener">${esc(r.nom || r.siren)}</a></td><td>${esc(r.ville || "")}</td><td>${r.n}</td></tr>`).join("")}</tbody></table>` : `<p class="muted">Aucune visite enregistrée pour l'instant.</p>`}`;
  }

  // Fil de messages d'une demande : l'équipe lit et peut écrire (au client ; l'artisan le voit dans son espace)
  async function messages(id) {
    const avant = document.activeElement;
    const fermer = () => { box.remove(); if (document.contains(avant)) avant.focus(); };
    let box = document.getElementById("filAdmin");
    if (!box) { box = document.createElement("div"); box.id = "filAdmin"; box.className = "fil-admin"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Messages de la demande"); document.body.appendChild(box); }
    box.onkeydown = (e) => { if (e.key === "Escape") fermer(); };
    const afficher = (d) => {
      const A = { client: "Client", artisan: "Artisan", equipe: "Équipe" };
      box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b>Messages — demande #${id}</b><button class="act" type="button" data-fermer aria-label="Fermer les messages">✕</button></div>
        <div role="log" aria-label="Messages" tabindex="0" style="max-height:300px;overflow:auto;margin:10px 0">${(d.items || []).map((m) => `<p style="margin:6px 0;padding:8px 10px;border-radius:10px;background:${m.auteur === "equipe" ? "#e3f0e5" : "#f1ece2"}"><b>${A[m.auteur] || m.auteur}</b> · <span class="muted">${esc(m.cree_le)}</span><br>${esc(m.texte)}</p>`).join("") || '<p class="muted">Aucun message.</p>'}</div>
        <form><textarea maxlength="1000" required style="width:100%;min-height:70px" aria-label="Message de l'équipe"></textarea><button class="act" type="submit">Envoyer au client (au nom de l'équipe)</button></form>`;
      box.querySelector("[data-fermer]").onclick = fermer;
      box.querySelector("form").onsubmit = async (e) => { e.preventDefault(); const t = e.target.querySelector("textarea").value.trim(); if (!t) return; afficher(await post("/api/admin/messages", { id, texte: t })); };
      box.querySelector("textarea").focus();
    };
    afficher(await api("/api/admin/messages?id=" + id));
  }

  function tab(name) {
    current = name;
    document.querySelectorAll(".tab").forEach((t) => {
      const on = t.dataset.tab === name;
      t.classList.toggle("is-active", on); t.setAttribute("aria-pressed", String(on));
      if (on) $("#tableWrap").setAttribute("aria-label", t.textContent);
    });
    renderTable();
  }

  // ---------- Comptes (rattachement compte ↔ SIREN, décidé après vérification) ----------
  const VERIF = { domaine: "email au domaine de l'entreprise", rappel: "rappel au numéro public", visite: "visite en boutique", autre: "autre (préciser en note)" };
  const LIB_COMPTE = { en_attente: "À vérifier", actif: "Actif", refuse: "Refusé", suspendu: "Suspendu" };
  function renderComptes(wrap, rows) {
    const intro = `<p class="regles">Avant d'activer : vérifiez que la personne gère bien l'établissement (SIREN ↗), par un rappel au numéro public de la boutique, un email au domaine de l'entreprise ou une visite. Un seul compte actif par SIREN.</p>`;
    if (!rows.length) { wrap.innerHTML = intro + `<p class="muted">Aucune demande d'espace artisan pour l'instant.</p>`; return; }
    let h = intro + "<table class='data'><thead><tr><th>#</th><th>Statut</th><th>Établissement</th><th>Compte</th><th>Preuve proposée</th><th>Vérification</th><th>Demandé le</th><th>Actions</th></tr></thead><tbody>";
    rows.forEach((r) => {
      const act = [];
      if (r.statut !== "actif") act.push(`<button class="act" onclick="ADMIN.decider(${r.id},'actif')">✓ Activer</button>`);
      if (r.statut === "en_attente") act.push(`<button class="act act--del" onclick="ADMIN.decider(${r.id},'refuse')">✕ Refuser</button>`);
      if (r.statut === "actif") act.push(`<button class="act act--del" onclick="ADMIN.decider(${r.id},'suspendu')">⏸ Suspendre</button>`);
      act.push(`<button class="act" onclick="ADMIN.lienConnexion(${r.utilisateur_id},${r.id})" title="Lien de connexion valable 72 h, à transmettre vous-même">🔗 Lien</button>`);
      const lien = liensGeneres["c" + r.id] ? `<code class="lien-copie">${esc(liensGeneres["c" + r.id])}</code>` : "";
      h += `<tr><td>${r.id}</td><td><span class="st st--${esc(r.statut)}">${esc(LIB_COMPTE[r.statut] || r.statut)}</span></td>
        <td>${esc(r.etablissement || "?")}${r.ville ? " · " + esc(r.ville) : ""}<br><a class="muted" href="https://annuaire-entreprises.data.gouv.fr/entreprise/${esc(r.siren)}" target="_blank" rel="noopener">SIREN ${esc(r.siren)} ↗</a></td>
        <td>${esc(r.personne || "")}<br><span class="muted">${esc(r.email || "—")} (${esc(r.fournisseur)})</span></td>
        <td>${esc(r.preuve || "—")}</td><td>${esc(VERIF[r.verification] || "—")}${r.note ? `<br><span class="muted">${esc(r.note)}</span>` : ""}</td>
        <td class="muted">${esc(r.cree_le)}</td><td>${act.join("")}${lien}</td></tr>`;
    });
    wrap.innerHTML = h + "</tbody></table>";
  }
  function demanderVerification() {
    const v = prompt("Comment avez-vous vérifié que cette personne gère l'établissement ?\n1 = email au domaine de l'entreprise\n2 = rappel au numéro public\n3 = visite en boutique\n4 = autre", "2");
    if (v === null) return null;
    const verification = { 1: "domaine", 2: "rappel", 3: "visite", 4: "autre" }[v.trim()];
    if (!verification) { alert("Choix invalide."); return null; }
    const note = prompt("Note interne (facultatif) :", "") || "";
    return { verification, note };
  }
  async function decider(id, statut) {
    let extra = {};
    if (statut === "actif") { const v = demanderVerification(); if (!v) return; extra = v; }
    else if (!confirm((statut === "refuse" ? "Refuser" : "Suspendre") + " l'accès #" + id + " ?")) return;
    else extra.note = prompt("Motif (note interne, facultatif) :", "") || "";
    const out = await post("/api/admin/comptes/decider", Object.assign({ id, statut }, extra));
    if (!out.ok) alert(out.error || "Erreur");
    await loadAll();
  }
  async function lienConnexion(uid, cid) {
    const out = await post("/api/admin/comptes/lien", { utilisateur_id: uid });
    if (!out.ok) { alert(out.error || "Erreur"); return; }
    liensGeneres["c" + cid] = out.lien;
    copier(out.lien);
    renderTable();
  }
  async function ouvrirEspace(iid) {
    const v = demanderVerification(); if (!v) return;
    const out = await post("/api/admin/comptes/ouvrir", Object.assign({ inscription_id: iid }, v));
    if (!out.ok) { alert(out.error || "Erreur"); return; }
    liensGeneres["i" + iid] = out.lien;
    copier(out.lien);
    await loadAll();
  }
  function copier(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => alert("Lien de connexion copié (valable 72 h, une seule fois). Transmettez-le à l'artisan.")).catch(() => prompt("Lien à copier :", t));
    else prompt("Lien à copier :", t);
  }

  // ---------- Abonnements ----------
  const LIB_ABO = { gratuit: "Gratuit", seuil_proche: "Seuil proche", grace: "Grâce", limite: "Vitrine réduite", pro: "Pro" };
  function renderAbonnements(wrap, rows) {
    const R = regles ? `<p class="regles">Règle : gratuit jusqu'à <b>${regles.seuil}</b> clients différents servis (demandes acceptées ou clôturées) sur ${regles.jours} jours glissants ; au-delà, ${regles.grace} jours de grâce puis vitrine réduite (les demandes restent ouvertes). Formule Pro : <b>${esc(regles.prix)}</b>, activée ici après paiement hors ligne (pas de paiement sur le site).</p>` : "";
    if (!rows.length) { wrap.innerHTML = R + `<p class="muted">Aucun établissement avec un espace actif.</p>`; return; }
    let h = R + "<table class='data'><thead><tr><th>Établissement</th><th>État</th><th>Clients (30 j)</th><th>Seuil atteint le</th><th>Pro jusqu'au</th><th>Actions</th></tr></thead><tbody>";
    rows.forEach((r) => {
      const st = { gratuit: "traitee", seuil_proche: "nouvelle", grace: "nouvelle", limite: "refusee", pro: "traitee" }[r.etat] || "nouvelle";
      h += `<tr><td>${esc(r.nom || "?")}${r.ville ? " · " + esc(r.ville) : ""}<br><span class="muted">SIREN ${esc(r.siren)}</span></td>
        <td><span class="st st--${st}">${esc(LIB_ABO[r.etat] || r.etat)}</span></td><td>${r.clients} / ${r.seuil}</td>
        <td class="muted">${esc(r.seuil_atteint_le || "—")}${r.grace_jusquau ? "<br>grâce → " + esc(r.grace_jusquau) : ""}</td><td>${esc(r.pro_jusquau || "—")}</td>
        <td><button class="act" onclick="ADMIN.abonner('${esc(r.siren)}','pro')">★ Pro</button>${r.formule === "pro" ? `<button class="act act--del" onclick="ADMIN.abonner('${esc(r.siren)}','gratuit')">Repasser en gratuit</button>` : ""}</td></tr>`;
    });
    wrap.innerHTML = h + "</tbody></table>";
  }
  async function abonner(siren, formule) {
    const body = { siren, formule };
    if (formule === "pro") {
      const d = new Date(Date.now() + 31 * 864e5).toISOString().slice(0, 10);
      const fin = prompt("Formule Pro jusqu'au (AAAA-MM-JJ) :", d); if (fin === null) return;
      body.pro_jusquau = fin.trim();
      body.note = prompt("Note (référence de paiement, facture…) :", "") || "";
    } else if (!confirm("Repasser " + siren + " en formule gratuite ?")) return;
    const out = await post("/api/admin/abonnements", body);
    if (!out.ok) alert(out.error || "Erreur");
    await loadAll();
  }

  // ---------- Vitrines (publiées directement par les artisans, masquables par l'équipe) ----------
  function renderVitrines(wrap, rows) {
    if (!rows.length) { wrap.innerHTML = `<p class="muted">Aucune vitrine publiée pour l'instant.</p>`; return; }
    let h = "<table class='data'><thead><tr><th>Établissement</th><th>État</th><th>Taille</th><th>Mise à jour</th><th>Actions</th></tr></thead><tbody>";
    rows.forEach((r) => {
      h += `<tr><td>${esc(r.nom || "?")}${r.ville ? " · " + esc(r.ville) : ""}<br><span class="muted">SIREN ${esc(r.siren)}</span></td>
        <td>${r.masquee ? '<span class="st st--refusee">Masquée</span>' : '<span class="st st--traitee">En ligne</span>'}</td>
        <td class="muted">${Math.round((r.taille || 0) / 100) / 10} ko</td><td class="muted">${esc(r.maj_le)}</td>
        <td><a class="act" href="/etablissement/${esc(r.siren)}" target="_blank" rel="noopener">Voir ↗</a><button class="act${r.masquee ? "" : " act--del"}" onclick="ADMIN.masquer('${esc(r.siren)}',${r.masquee ? "false" : "true"})">${r.masquee ? "Rétablir" : "Masquer"}</button></td></tr>`;
    });
    wrap.innerHTML = h + "</tbody></table>";
  }
  async function masquer(siren, masquee) {
    if (masquee && !confirm("Masquer la vitrine de " + siren + " ? La page n'affichera plus que les données officielles.")) return;
    const out = await post("/api/admin/vitrines/masquer", { siren, masquee });
    if (!out.ok) alert(out.error || "Erreur");
    await loadAll();
  }

  window.ADMIN = { messages, login, logout, tab, setStatut, repondre, purge, remove, refresh, exportCsv, approveMod, rejectMod, openThread, replyChat, decider, lienConnexion, ouvrirEspace, abonner, masquer };
  // reconnexion automatique si un jeton est déjà en session
  if (sessionStorage.getItem(KEY)) {
    loadAll().then(() => { $("#loginView").hidden = true; $("#dashView").hidden = false; $("#logout").hidden = false; })
      .catch(() => sessionStorage.removeItem(KEY));
  }
})();
