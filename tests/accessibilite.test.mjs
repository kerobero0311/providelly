// L7 — Accessibilité : garde-fous statiques (contrastes des couleurs du thème, noms et états, clavier).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const lire = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const css = lire("css/styles.css"), index = lire("index.html"), admin = lire("admin.html"), app = lire("js/app.js");
const couleur = (n) => css.match(new RegExp(`--${n}:(#[0-9a-f]{6})`))[1];
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test("contrastes : les couleurs de texte du thème atteignent 4,5:1 sur tous les fonds clairs", () => {
  for (const t of ["ink", "muted", "green", "ochre-d"]) for (const f of ["cream", "card", "soft"]) {
    const c = contraste(couleur(t), couleur(f)); assert.ok(c >= 4.5, `${t} sur ${f} : ${c.toFixed(2)}`);
  }
  assert.ok(contraste("#ffffff", couleur("ochre-d")) >= 4.5, "texte blanc sur ocre");
  assert.ok(contraste("#8c8676", "#ffffff") >= 3, "contour des champs");
});

test("formulaires et boutons à bascule : chaque champ a un libellé, chaque filtre annonce son état", () => {
  for (const [page, h] of [["index", index], ["admin", admin]]) for (const [balise] of h.matchAll(/<(?:input|select|textarea)\b[^>]*>/g)) {
    const id = (balise.match(/\bid="([^"]+)"/) || [])[1];
    assert.ok(/aria-label=/.test(balise) || h.includes(`<label for="${id}"`) || new RegExp(`<label[^>]* for="${id}"`).test(h), `${page} : ${balise}`);
  }
  for (const id of ["f-near", "f-pilote"]) assert.match(index, new RegExp(`id="${id}" aria-pressed="false"`));
  assert.equal((admin.match(/class="tab[^"]*" aria-pressed=/g) || []).length, (admin.match(/data-tab=/g) || []).length);
});

test("clavier : pas de faux bouton, repères de carte hors tabulation, connexion admin par Entrée", () => {
  assert.doesNotMatch(app, /role="button"/, "utiliser un vrai <button>");
  assert.match(app, /keyboard: false/, "jusqu'à 300 repères avant la liste sinon");
  assert.match(admin, /<form id="loginView"/);
  assert.match(admin, /<main /);
});

// P3 (25/12) — espaces et pages d'établissement : défauts trouvés par axe-core sur le serveur local, corrigés.
test("vitrines et espace artisan : couleurs de texte lisibles, listes des formules visibles, titres dans l'ordre", () => {
  const esp = lire("css/espace.css"), art = lire("js/artisan.js");
  const vt = [...esp.matchAll(/\.vt--[a-z]+\{--vt:(#[0-9a-f]{6})/g)].map((m) => m[1]).concat(couleur("green"));
  for (const c of vt) for (const f of ["#ffffff", "#f0f0f0"]) assert.ok(contraste(c, f) >= 4.5, `couleur de vitrine ${c} sur ${f} : ${contraste(c, f).toFixed(2)}`);
  assert.match(esp, /\.vt-offre__type\{[^}]*color:var\(--vt\)/, "le type d'offre utilise la couleur foncée de la vitrine");
  assert.ok(!/<ul class="checklist">/.test(art), "les listes des formules (fond blanc) utilisent checklist--dark");
  assert.ok(!/<div class="support">[^`]*<h3>/.test(art), "supports : titres h2 sous le h1 de l'onglet");
});
