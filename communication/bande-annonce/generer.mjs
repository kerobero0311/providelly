#!/usr/bin/env node
// Génère la bande-annonce de Providelly à partir de bande-annonce.html (animations CSS figées image par image).
//   node generer.mjs images   → images clés dans _images/ + contrôle automatique : aucun bloc ne doit en chevaucher un autre ni sortir du cadre
//   node generer.mjs video    → ../videos/bande-annonce-44s-1920x1080.mp4 et ../videos/bande-annonce-44s-vertical-1080x1920.mp4
// Encodage MP4 H.264 dans Chromium (WebCodecs + mp4-muxer du kit commun), sans ffmpeg. Pas de piste son.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const PROJECTS = join(ICI, "..", "..", "..");
const require = createRequire(join(PROJECTS, "brainon-app", "package.json"));
const { chromium } = require("@playwright/test");
const MUXER_JS = join(PROJECTS, "_commun", "outils", "kit-com", "vendor", "mp4-muxer.js");
const HTML = pathToFileURL(join(ICI, "bande-annonce.html")).href;
const DUREE = 44, FPS = 25;
const FORMATS = [
  { nom: "bande-annonce-44s-1920x1080", W: 1920, H: 1080 },
  { nom: "bande-annonce-44s-vertical-1080x1920", W: 1080, H: 1920 }
];

async function ouvrir(b, W, H) {
  const a = await b.newPage({ viewport: { width: W, height: H } });
  await a.goto(HTML, { waitUntil: "networkidle" });
  await a.evaluate(() => document.fonts.ready);
  await a.evaluate(() => Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
  return a;
}
const figer = (a, ms) => a.evaluate((ms) => document.getAnimations().forEach((x) => { x.pause(); x.currentTime = ms; }), ms);

// Blocs de la scène visible qui se chevauchent ou débordent du cadre.
function controle() {
  const sc = [...document.querySelectorAll(".scene")].find((x) => +getComputedStyle(x).opacity > 0.5);
  if (!sc) return ["aucune scène visible"];
  const blocs = [...sc.querySelectorAll(".texte-col > *, .visuel > *, .colonne > *, .tableau > *, .centre > div > *, .pied, .liste > li, .etapes > li, .metiers")];
  const r = blocs.map((e) => ({ e, b: e.getBoundingClientRect() })).filter((x) => x.b.width && x.b.height);
  const W = innerWidth, H = innerHeight, pb = [];
  const nom = (e) => (e.className || e.tagName).toString().slice(0, 28) + ":" + (e.textContent || "").trim().slice(0, 18);
  for (const x of r) if (x.b.left < -1 || x.b.top < -1 || x.b.right > W + 1 || x.b.bottom > H - 6) pb.push("déborde " + nom(x.e));
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const A = r[i], B = r[j];
    if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
    const ix = Math.min(A.b.right, B.b.right) - Math.max(A.b.left, B.b.left), iy = Math.min(A.b.bottom, B.b.bottom) - Math.max(A.b.top, B.b.top);
    if (ix > 2 && iy > 2) pb.push("chevauche " + nom(A.e) + " / " + nom(B.e));
  }
  // texte coupé à l'intérieur d'un bloc
  for (const e of sc.querySelectorAll("*")) if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow === "hidden" && !e.classList.contains("crop") && !e.classList.contains("carte")) pb.push("texte coupé " + nom(e));
  return pb;
}
let erreurs = 0;

async function images(b) {
  const dir = join(ICI, "_images"); mkdirSync(dir, { recursive: true });
  for (const f of FORMATS) {
    const a = await ouvrir(b, f.W, f.H);
    for (const t of [3, 10.3, 16.2, 22.2, 28.2, 34.2, 39.3, 43.6]) {
      await figer(a, t * 1000);
      const pb = await a.evaluate(controle);
      if (pb.length) { erreurs++; console.log(`✗ ${f.W}x${f.H} à ${t} s :`, pb.join(" | ")); }
      await a.screenshot({ path: join(dir, `${f.W}x${f.H}-${String(t).replace(".", "_")}s.png`) });
    }
    await a.close();
  }
  console.log("Images clés dans", dir, erreurs ? `— ${erreurs} image(s) à revoir` : "— aucun chevauchement ni débordement");
}

async function video(b, f, dest) {
  const N = DUREE * FPS, bps = 6_000_000;
  const a = await ouvrir(b, f.W, f.H);
  const e = await b.newPage();
  await e.route("https://enc.local/**", (r) => r.request().url().endsWith(".js")
    ? r.fulfill({ body: readFileSync(MUXER_JS), contentType: "text/javascript" })
    : r.fulfill({ body: "<body><script src=m.js></script></body>", contentType: "text/html" }));
  await e.goto("https://enc.local/");
  await e.evaluate(([W, H, bps, FPS]) => {
    const { Muxer, ArrayBufferTarget } = window.Mp4Muxer;
    window.muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: "avc", width: W, height: H, frameRate: FPS }, fastStart: "in-memory" });
    window.enc = new VideoEncoder({ output: (c, m) => window.muxer.addVideoChunk(c, m), error: (x) => console.log("enc", x.message) });
    window.enc.configure({ codec: "avc1.640032", width: W, height: H, bitrate: bps, framerate: FPS, avc: { format: "avc" } });
  }, [f.W, f.H, bps, FPS]);
  for (let i = 0; i < N; i++) {
    await figer(a, (i * 1000) / FPS);
    const jpg = (await a.screenshot({ type: "jpeg", quality: 90 })).toString("base64");
    await e.evaluate(async ([jpg, i, FPS]) => {
      const bmp = await createImageBitmap(await (await fetch("data:image/jpeg;base64," + jpg)).blob());
      const fr = new VideoFrame(bmp, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      window.enc.encode(fr, { keyFrame: i % (FPS * 2) === 0 }); fr.close(); bmp.close();
      while (window.enc.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 5));
    }, [jpg, i, FPS]);
    if (i % 250 === 0) console.log(`${f.nom} : ${i}/${N}`);
  }
  const b64 = await e.evaluate(async () => {
    await window.enc.flush(); window.muxer.finalize();
    const buf = new Uint8Array(window.muxer.target.buffer);
    let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return btoa(s);
  });
  writeFileSync(dest, Buffer.from(b64, "base64"));
  await a.close(); await e.close();
  console.log("✓", dest);
}

const b = await chromium.launch();
if (process.argv[2] === "video") {
  const out = join(ICI, "..", "videos"); mkdirSync(out, { recursive: true });
  for (const f of FORMATS) if (!process.argv[3] || f.nom.includes(process.argv[3])) await video(b, f, join(out, f.nom + ".mp4"));
} else await images(b);
await b.close();
