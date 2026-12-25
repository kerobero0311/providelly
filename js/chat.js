/* Providelly — chat visiteur ↔ admin (fil identifié par un jeton en localStorage, sans compte). */
(function () {
  "use strict";
  const KEY = "td_chat_thread";
  const $ = (s) => document.querySelector(s);
  let timer = null, open = false, rendu = null;

  function thread() {
    let t = localStorage.getItem(KEY);
    if (!t) { t = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); localStorage.setItem(KEY, t); } // imprévisible : le fil se lit avec ce seul identifiant
    return t;
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  async function load() {
    try {
      const r = await fetch("/api/chat?thread=" + encodeURIComponent(thread()));
      const d = await r.json();
      render((d && d.items) || []);
    } catch (e) { /* ignore */ }
  }
  function render(items) {
    const box = $("#chatMsgs"); if (!box) return;
    const html = items.length
      ? items.map((m) => `<div class="cm cm--${m.expediteur === "admin" ? "admin" : "me"}">${esc(m.texte)}</div>`).join("")
      : `<p class="chat-empty">Posez votre question — nous vous répondons rapidement.</p>`;
    if (html === rendu) return; // rien de neuf : ne pas faire relire tout le fil au lecteur d'écran (relève toutes les 8 s)
    rendu = html; box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
  }
  function toggle() {
    open = !open;
    $("#chatPanel").hidden = !open;
    $("#chatBtn").classList.toggle("is-open", open);
    $("#chatBtn").setAttribute("aria-expanded", String(open));
    if (open) { load(); timer = setInterval(load, 8000); $("#chatInput").focus(); }
    else { clearInterval(timer); $("#chatBtn").focus(); }
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open && $("#chatPanel").contains(document.activeElement)) toggle(); });
  async function send(e) {
    e.preventDefault();
    const inp = $("#chatInput"), texte = inp.value.trim();
    if (!texte) return false;
    inp.value = "";
    try {
      await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ thread: thread(), texte }) });
      load();
    } catch (err) { /* ignore */ }
    return false;
  }
  function prefill(texte) {
    if (!open) toggle();
    const inp = $("#chatInput"); if (inp) { inp.value = texte; inp.focus(); }
  }
  window.CHAT = { toggle, send, prefill };
})();
