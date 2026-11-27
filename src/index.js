// Terroir Direct — Worker : API (D1) + service des fichiers statiques.
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8" } });

const isEmail = (s) => typeof s === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 160;
const clean = (s, max = 400) => (typeof s === "string" ? s.trim().slice(0, max) : "");

async function readJson(request) {
  try {
    const ct = request.headers.get("content-type") || "";
    if (!ct.includes("application/json")) return null;
    const txt = await request.text();
    if (txt.length > 8000) return null;
    return JSON.parse(txt);
  } catch { return null; }
}

// Notification email (Resend) — active seulement si RESEND_API_KEY et NOTIFY_EMAIL sont configurés.
async function notify(env, subject, text) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "authorization": "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({ from: env.NOTIFY_FROM || "Terroir Direct <onboarding@resend.dev>", to: env.NOTIFY_EMAIL, subject, text })
    });
  } catch { /* non bloquant */ }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith("/api/")) {
      try {
        if (path === "/api/health") return json({ ok: true, service: "terroir-direct" });

        if (path === "/api/rdv" && request.method === "POST") {
          const b = await readJson(request);
          if (!b) return json({ ok: false, error: "Requête invalide." }, 400);
          const artisan = clean(b.artisan, 120), email = clean(b.email, 160);
          if (!artisan) return json({ ok: false, error: "Artisan manquant." }, 400);
          if (!isEmail(email)) return json({ ok: false, error: "Email invalide." }, 400);
          const r = await env.DB.prepare(
            "INSERT INTO demandes_rdv (artisan, type, regime, date_souhaitee, email, besoin) VALUES (?,?,?,?,?,?)"
          ).bind(artisan, clean(b.type, 80), clean(b.regime, 80), clean(b.date, 40), email, clean(b.besoin, 600)).run();
          await notify(env, "Nouvelle demande de RDV — " + artisan, `Artisan : ${artisan}\nEmail : ${email}\nType : ${clean(b.type, 80)}\nDate : ${clean(b.date, 40)}`);
          return json({ ok: true, id: r.meta.last_row_id });
        }

        if (path === "/api/inscription" && request.method === "POST") {
          const b = await readJson(request);
          if (!b) return json({ ok: false, error: "Requête invalide." }, 400);
          const etab = clean(b.etablissement, 160), email = clean(b.email, 160);
          if (!etab) return json({ ok: false, error: "Nom d'établissement manquant." }, 400);
          if (!isEmail(email)) return json({ ok: false, error: "Email invalide." }, 400);
          const r = await env.DB.prepare(
            "INSERT INTO inscriptions (etablissement, metier, agrement, email) VALUES (?,?,?,?)"
          ).bind(etab, clean(b.metier, 100), clean(b.agrement, 60), email).run();
          await notify(env, "Nouvelle inscription artisan — " + etab, `Établissement : ${etab}\nMétier : ${clean(b.metier, 100)}\nEmail : ${email}`);
          return json({ ok: true, id: r.meta.last_row_id });
        }

        if (path === "/api/stats") {
          const rdv = await env.DB.prepare("SELECT COUNT(*) AS n FROM demandes_rdv").first();
          const insc = await env.DB.prepare("SELECT COUNT(*) AS n FROM inscriptions").first();
          return json({ ok: true, demandes_rdv: rdv.n, inscriptions: insc.n });
        }

        // --- Routes admin (protégées par jeton) ---
        if (path.startsWith("/api/admin/")) {
          const token = request.headers.get("x-admin-token") || "";
          if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
            return json({ ok: false, error: "Non autorisé." }, 401);
          }
          if (path === "/api/admin/demandes" && request.method === "GET") {
            const r = await env.DB.prepare("SELECT * FROM demandes_rdv ORDER BY id DESC LIMIT 200").all();
            return json({ ok: true, items: r.results });
          }
          if (path === "/api/admin/inscriptions" && request.method === "GET") {
            const r = await env.DB.prepare("SELECT * FROM inscriptions ORDER BY id DESC LIMIT 200").all();
            return json({ ok: true, items: r.results });
          }
          // Actions (POST) : update statut / suppression
          if (request.method === "POST") {
            const table = path.startsWith("/api/admin/demandes") ? "demandes_rdv"
              : path.startsWith("/api/admin/inscriptions") ? "inscriptions" : null;
            if (!table) return json({ ok: false, error: "Route admin inconnue." }, 404);
            const b = await readJson(request);
            const id = b && Number(b.id);
            if (!id || !Number.isInteger(id)) return json({ ok: false, error: "id invalide." }, 400);
            if (path.endsWith("/update")) {
              const statut = clean(b.statut, 20);
              if (!["nouvelle", "traitee"].includes(statut)) return json({ ok: false, error: "Statut invalide." }, 400);
              await env.DB.prepare(`UPDATE ${table} SET statut=? WHERE id=?`).bind(statut, id).run();
              return json({ ok: true });
            }
            if (path.endsWith("/delete")) {
              await env.DB.prepare(`DELETE FROM ${table} WHERE id=?`).bind(id).run();
              return json({ ok: true });
            }
          }
          return json({ ok: false, error: "Route admin inconnue." }, 404);
        }

        return json({ ok: false, error: "Route inconnue." }, 404);
      } catch (e) {
        return json({ ok: false, error: "Erreur serveur." }, 500);
      }
    }

    // Tout le reste → fichiers statiques
    return env.ASSETS.fetch(request);
  }
};
