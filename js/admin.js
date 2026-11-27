// Terroir Direct — console d'administration (lecture seule, protégée par jeton).
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const KEY = "td_admin_token";
  let current = "demandes";
  let cache = { demandes: [], inscriptions: [] };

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
    const [d, i, s] = await Promise.all([api("/api/admin/demandes"), api("/api/admin/inscriptions"), api("/api/stats")]);
    cache.demandes = d.items || [];
    cache.inscriptions = i.items || [];
    $("#kpis").innerHTML =
      `<div class="kpi-box"><b>${s.demandes_rdv ?? cache.demandes.length}</b><span>demandes de rendez-vous</span></div>
       <div class="kpi-box"><b>${s.inscriptions ?? cache.inscriptions.length}</b><span>inscriptions d'artisans</span></div>`;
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
  function renderTable() {
    const wrap = $("#tableWrap");
    const rows = cache[current];
    if (!rows.length) { wrap.innerHTML = `<p class="muted">Aucune entrée pour l'instant.</p>`; return; }
    let html = "<table class='data'><thead><tr>";
    if (current === "demandes") {
      html += "<th>#</th><th>Statut</th><th>Artisan</th><th>Type</th><th>Régime</th><th>Date</th><th>Email</th><th>Besoin</th><th>Reçu le</th><th>Actions</th></tr></thead><tbody>";
      rows.forEach((r) => {
        html += `<tr><td>${r.id}</td><td>${stBadge(r.statut)}</td><td>${esc(r.artisan)}</td><td>${esc(r.type)}</td><td>${esc(r.regime)}</td><td>${esc(r.date_souhaitee)}</td><td>${esc(r.email)}</td><td>${esc(r.besoin)}</td><td class="muted">${esc(r.cree_le)}</td><td>${actions(r)}</td></tr>`;
      });
    } else {
      html += "<th>#</th><th>Statut</th><th>Établissement</th><th>Métier</th><th>Agrément</th><th>Email</th><th>Reçu le</th><th>Actions</th></tr></thead><tbody>";
      rows.forEach((r) => {
        html += `<tr><td>${r.id}</td><td>${stBadge(r.statut)}</td><td>${esc(r.etablissement)}</td><td>${esc(r.metier)}</td><td>${esc(r.agrement)}</td><td>${esc(r.email)}</td><td class="muted">${esc(r.cree_le)}</td><td>${actions(r)}</td></tr>`;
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

  window.ADMIN = { login, logout, tab, setStatut, remove, refresh, exportCsv };
  // reconnexion automatique si un jeton est déjà en session
  if (sessionStorage.getItem(KEY)) {
    loadAll().then(() => { $("#loginView").hidden = true; $("#dashView").hidden = false; $("#logout").hidden = false; })
      .catch(() => sessionStorage.removeItem(KEY));
  }
})();
