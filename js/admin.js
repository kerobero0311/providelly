// Terroir Direct — console d'administration (lecture seule, protégée par jeton).
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const KEY = "td_admin_token";
  let current = "demandes";
  let cache = { demandes: [], inscriptions: [], modifications: [], messagerie: [] };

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
    const modPending = cache.modifications.filter((x) => x.statut === "en_attente").length;
    const chatUnread = cache.messagerie.reduce((n, x) => n + (Number(x.non_lus) || 0), 0);
    $("#kpis").innerHTML =
      `<div class="kpi-box"><b>${s.demandes_rdv ?? cache.demandes.length}</b><span>demandes de rendez-vous</span></div>
       <div class="kpi-box"><b>${s.inscriptions ?? cache.inscriptions.length}</b><span>inscriptions d'artisans</span></div>
       <div class="kpi-box"><b>${modPending}</b><span>modifications à valider</span></div>
       <div class="kpi-box"><b>${chatUnread}</b><span>messages non lus</span></div>`;
    renderTable();
  }

  function stBadge(s) {
    const st = s === "traitee" ? "traitee" : "nouvelle";
    return `<span class="st st--${st}">${st === "traitee" ? "Traitée" : "Nouvelle"}</span>`;
  }
  function actions(r) {
    const toggle = (r.statut === "traitee") ? "nouvelle" : "traitee";
    const lbl = (r.statut === "traitee") ? "↩ Rouvrir" : "✓ Traitée";
    return `<button class="act" onclick="ADMIN.setStatut(${r.id},'${toggle}')">${lbl}</button>` +
      `<button class="act act--del" onclick="ADMIN.remove(${r.id})">🗑 Suppr.</button>`;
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
    let html = "<table class='data'><thead><tr><th>Fil</th><th>Email</th><th>Dernier message</th><th>Non lus</th><th>Màj</th><th></th></tr></thead><tbody>";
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
    tv.innerHTML = `<div class="thread"><h3>Conversation — fil ${esc(String(thread).slice(0, 8))}…</h3>
      <div class="thread-msgs">${msgs.map((m) => `<div class="cm cm--${m.expediteur === "admin" ? "me" : "admin"}">${esc(m.texte)}</div>`).join("") || '<p class="muted">—</p>'}</div>
      <form onsubmit="return ADMIN.replyChat(event,'${esc(thread)}')"><input id="replyInput" placeholder="Votre réponse…" autocomplete="off" required><button class="btn btn--sm" type="submit">Répondre</button></form></div>`;
    tv.scrollIntoView({ block: "nearest" });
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
    if (!rows.length) { wrap.innerHTML = `<p class="muted">Aucune entrée pour l'instant.</p>`; return; }
    let html = "<table class='data'><thead><tr>";
    if (current === "demandes") {
      html += "<th>#</th><th>Statut</th><th>Artisan</th><th>Type</th><th>Régime</th><th>Date</th><th>Email</th><th>Besoin</th><th>Reçu le</th><th>Actions</th></tr></thead><tbody>";
      rows.forEach((r) => {
        html += `<tr><td>${r.id}</td><td>${stBadge(r.statut)}</td><td>${esc(r.artisan)}</td><td>${esc(r.type)}</td><td>${esc(r.regime)}</td><td>${esc(r.date_souhaitee)}</td><td>${esc(r.email)}</td><td>${esc(r.besoin)}</td><td class="muted">${esc(r.cree_le)}</td><td>${actions(r)}</td></tr>`;
      });
    } else if (current === "inscriptions") {
      html += "<th>#</th><th>Statut</th><th>Établissement</th><th>Métier</th><th>Agrément</th><th>Email</th><th>Reçu le</th><th>Actions</th></tr></thead><tbody>";
      rows.forEach((r) => {
        html += `<tr><td>${r.id}</td><td>${stBadge(r.statut)}</td><td>${esc(r.etablissement)}</td><td>${esc(r.metier)}</td><td>${esc(r.agrement)}</td><td>${esc(r.email)}</td><td class="muted">${esc(r.cree_le)}</td><td>${actions(r)}</td></tr>`;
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
    a.download = "terroir-direct-" + current + ".csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function tab(name) {
    current = name;
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("is-active", t.dataset.tab === name));
    renderTable();
  }

  window.ADMIN = { login, logout, tab, setStatut, remove, refresh, exportCsv, approveMod, rejectMod, openThread, replyChat };
  // reconnexion automatique si un jeton est déjà en session
  if (sessionStorage.getItem(KEY)) {
    loadAll().then(() => { $("#loginView").hidden = true; $("#dashView").hidden = false; $("#logout").hidden = false; })
      .catch(() => sessionStorage.removeItem(KEY));
  }
})();
