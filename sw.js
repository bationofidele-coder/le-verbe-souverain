// Le Verbe Souverain : hors ligne et mise à jour automatique (v22, Académie).
// Le code (pages, scripts, styles) forme un bloc par version : jamais de mélange entre deux versions.
// Les médias (voix, images, polices, modèles) vivent dans un cache séparé, rempli en tâche de fond.
const BUILD = "20261216150000";
const CODE_CACHE = "vs-b" + BUILD, MEDIA_CACHE = "vs-media";
const CODE_FILES = ["./", "index.html", "academie.js", "academie-contenu.js", "academie.css", "classique.html", "v9.js", "v10.js", "v11.js", "v12-content.js", "v12.js", "v13.js", "v14.js", "v15-content.js", "v15.js", "v16-content.js", "v16.js", "v17-content.js", "v17.js", "v18.js", "v19.js", "v19.css", "v20-vire.js", "v20-content.js", "v20.js", "v20.css", "asr-worker.js", "v9.css", "manifest.webmanifest", "v21-content.js", "v21.js", "v21.css"];
const MEDIA_FILES = ["lib/jspdf.umd.min.js", "fonts/atkinson-400-italic.woff2", "fonts/atkinson-400-normal.woff2", "fonts/atkinson-700-normal.woff2", "fonts/gloock.woff2", "fonts/inter-400.woff2", "fonts/inter-500.woff2", "fonts/inter-600.woff2", "fonts/inter-700.woff2", "img/arene.jpg", "img/diction.jpg", "img/filmer.jpg", "img/gestes.jpg", "img/posture.jpg", "img/question.jpg", "img/reseau.jpg", "img/silence.jpg", "img/souffle.jpg", "icons/icon-192.png", "icons/icon-512.png", "a1/c-act1.mp3", "a1/c-act2.mp3", "a1/c-act3.mp3", "a1/c-act4.mp3", "a1/c-bilan.mp3", "a1/c-bilan7.mp3", "a1/c-bravo.mp3", "a1/c-breath.mp3", "a1/c-breathDone.mp3", "a1/c-capsule.mp3", "a1/c-coh.mp3", "a1/c-dire.mp3", "a1/c-empan.mp3", "a1/c-empty.mp3", "a1/c-film.mp3", "a1/c-fin30.mp3", "a1/c-hold.mp3", "a1/c-in.mp3", "a1/c-meteo.mp3", "a1/c-mot.mp3", "a1/c-mots3.mp3", "a1/c-out.mp3", "a1/c-po0.mp3", "a1/c-po1.mp3", "a1/c-po2.mp3", "a1/c-po3.mp3", "a1/c-po4.mp3", "a1/c-po5.mp3", "a1/c-posture.mp3", "a1/c-prep.mp3", "a1/c-prescrit.mp3", "a1/c-prise1.mp3", "a1/c-prise2.mp3", "a1/c-question.mp3", "a1/c-rappel.mp3", "a1/c-roulette.mp3", "a1/c-souffle.mp3", "a1/c-vire.mp3", "a1/c-visu.mp3", "a1/c-welcome.mp3", "a1/c8-bilan7.mp3", "a1/c8-empan.mp3", "a1/c8-empan2.mp3", "a1/c8-forge.mp3", "a1/c8-meteo.mp3", "a1/c8-modele.mp3", "a1/c8-mots3.mp3", "a1/c8-prescrit.mp3", "a1/c8-question.mp3", "a1/c8-rappel.mp3", "a1/c8-souffle.mp3", "a1/c8-studio.mp3", "a1/c8-suite.mp3", "a1/cap1.mp3", "a1/cap2.mp3", "a1/cap3.mp3", "a1/cap4.mp3", "a1/cap5.mp3", "a1/d-ancrage.mp3", "a1/d-avant.mp3", "a1/d-ecoute.mp3", "a1/d-entonnoir.mp3", "a1/d-humour.mp3", "a1/d-intensites.mp3", "a1/d-interets.mp3", "a1/d-metronome.mp3", "a1/d-motimpose.mp3", "a1/d-objections.mp3", "a1/d-ouvertures.mp3", "a1/d-palais.mp3", "a1/d-prep.mp3", "a1/d-rapide.mp3", "a1/d-recadrage.mp3", "a1/d-recit5.mp3", "a1/d-regard.mp3", "a1/d-relais.mp3", "a1/m1.mp3", "a1/m2.mp3", "a1/m3.mp3", "a1/m5.mp3", "a1/nego4.mp3", "a1/q0-0.mp3", "a1/q0-1.mp3", "a1/q0-2.mp3", "a1/q0-3.mp3", "a1/q0-4.mp3", "a1/q0-5.mp3", "a1/q0-6.mp3", "a1/q0-7.mp3", "a1/q0-8.mp3", "a1/q0-9.mp3", "a1/q1-0.mp3", "a1/q1-1.mp3", "a1/q1-2.mp3", "a1/q1-3.mp3", "a1/q1-4.mp3", "a1/q1-5.mp3", "a1/q1-6.mp3", "a1/q1-7.mp3", "a1/q1-8.mp3", "a1/q1-9.mp3", "a1/q2-0.mp3", "a1/q2-1.mp3", "a1/q2-2.mp3", "a1/q2-3.mp3", "a1/q2-4.mp3", "a1/q2-5.mp3", "a1/q2-6.mp3", "a1/q2-7.mp3", "a1/q2-8.mp3", "a1/q2-9.mp3", "a1/s1-dire.mp3", "a1/s1-ex.mp3", "a1/s1-prise.mp3", "a1/s1-q.mp3", "a1/s1-tech.mp3", "a1/s1-w0.mp3", "a1/s1-w1.mp3", "a1/s1-w2.mp3", "a1/s2-dire.mp3", "a1/s2-ex.mp3", "a1/s2-prise.mp3", "a1/s2-q.mp3", "a1/s2-tech.mp3", "a1/s2-w0.mp3", "a1/s2-w1.mp3", "a1/s2-w2.mp3", "a1/s3-dire.mp3", "a1/s3-ex.mp3", "a1/s3-prise.mp3", "a1/s3-q.mp3", "a1/s3-tech.mp3", "a1/s3-w0.mp3", "a1/s3-w1.mp3", "a1/s3-w2.mp3", "a1/s4-dire.mp3", "a1/s4-ex.mp3", "a1/s4-prise.mp3", "a1/s4-q.mp3", "a1/s4-tech.mp3", "a1/s4-w0.mp3", "a1/s4-w1.mp3", "a1/s4-w2.mp3", "a1/s5-dire.mp3", "a1/s5-ex.mp3", "a1/s5-prise.mp3", "a1/s5-q.mp3", "a1/s5-tech.mp3", "a1/s5-w0.mp3", "a1/s5-w1.mp3", "a1/s5-w2.mp3", "a1/t0.mp3", "a1/t1.mp3", "a1/t10.mp3", "a1/t11.mp3", "a1/t12.mp3", "a1/t13.mp3", "a1/t14.mp3", "a1/t15.mp3", "a1/t16.mp3", "a1/t17.mp3", "a1/t18.mp3", "a1/t19.mp3", "a1/t2.mp3", "a1/t20.mp3", "a1/t21.mp3", "a1/t22.mp3", "a1/t23.mp3", "a1/t24.mp3", "a1/t25.mp3", "a1/t26.mp3", "a1/t27.mp3", "a1/t28.mp3", "a1/t29.mp3", "a1/t3.mp3", "a1/t4.mp3", "a1/t5.mp3", "a1/t6.mp3", "a1/t7.mp3", "a1/t8.mp3", "a1/t9.mp3", "a1/v0.mp3", "a1/v0f.mp3", "a1/v1.mp3", "a1/v1f.mp3", "a1/v2.mp3", "a1/v2f.mp3", "a1/v3.mp3", "a1/v3f.mp3", "a1/v4.mp3", "a1/v4f.mp3", "a1/v5.mp3", "a1/v5f.mp3", "a1/x0.mp3", "a1/x1.mp3", "a1/x10.mp3", "a1/x11.mp3", "a1/x12.mp3", "a1/x13.mp3", "a1/x14.mp3", "a1/x15.mp3", "a1/x16.mp3", "a1/x17.mp3", "a1/x18.mp3", "a1/x19.mp3", "a1/x2.mp3", "a1/x20.mp3", "a1/x21.mp3", "a1/x22.mp3", "a1/x23.mp3", "a1/x24.mp3", "a1/x25.mp3", "a1/x26.mp3", "a1/x27.mp3", "a1/x28.mp3", "a1/x29.mp3", "a1/x3.mp3", "a1/x30.mp3", "a1/x31.mp3", "a1/x32.mp3", "a1/x33.mp3", "a1/x34.mp3", "a1/x35.mp3", "a1/x36.mp3", "a1/x37.mp3", "a1/x38.mp3", "a1/x39.mp3", "a1/x4.mp3", "a1/x40.mp3", "a1/x41.mp3", "a1/x42.mp3", "a1/x43.mp3", "a1/x44.mp3", "a1/x45.mp3", "a1/x46.mp3", "a1/x47.mp3", "a1/x48.mp3", "a1/x49.mp3", "a1/x5.mp3", "a1/x6.mp3", "a1/x7.mp3", "a1/x8.mp3", "a1/x9.mp3", "asr/wb/added_tokens.json", "asr/wb/config.json", "asr/wb/generation_config.json", "asr/wb/normalizer.json", "asr/wb/preprocessor_config.json", "asr/wb/special_tokens_map.json", "asr/wb/tokenizer.json", "asr/wb/tokenizer_config.json", "audio/souffle.mp3"];
const withV = u => /^v\d/.test(u) ? u + "?v=21" : /^academie/.test(u) ? u + "?v=22" : u;
self.addEventListener("install", e => { e.waitUntil(caches.open(CODE_CACHE).then(c => c.addAll(CODE_FILES.map(u => new Request(withV(u), { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith("vs-b") || k.startsWith("vs-v")) && k !== CODE_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
  // médias : un par un, sans bloquer, une coupure n'annule pas le reste
  caches.open(MEDIA_CACHE).then(async c => { for (const u of MEDIA_FILES) { try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); } } catch (err) { } } });
});
const CODE = /\.(html|js|mjs|css|json|webmanifest)$/;
function fresh(req, wait) {
  return new Promise(resolve => {
    let done = false; const t = setTimeout(() => { if (!done) { done = true; resolve(null); } }, wait);
    fetch(req, { cache: "no-cache" }).then(r => { if (done) return; done = true; clearTimeout(t); resolve(r && r.ok ? r : null); }).catch(() => { if (!done) { done = true; clearTimeout(t); resolve(null); } });
  });
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/asr\/[^/]+\.p\d\.wasm$/.test(u.pathname)) return;
  const isCode = e.request.mode === "navigate" || (CODE.test(u.pathname) && !/\/(lib|asr)\//.test(u.pathname));
  if (isCode) {
    e.respondWith(caches.open(CODE_CACHE).then(async c => {
      // Le cache ne répond que pour la même version exacte (paramètre ?v compris) : aucun mélange possible
      const hit = await c.match(e.request);
      const r = await fresh(e.request, hit ? 6000 : 30000);
      if (r) { if (u.search === "" || /[?&]v=2[12]\b/.test(u.search)) c.put(e.request, r.clone()); return r; }
      if (hit) return hit;
      if (e.request.mode === "navigate") { const idx = await c.match("index.html") || await c.match("./"); if (idx) return idx; }
      return fetch(e.request);
    }));
    return;
  }
  e.respondWith(caches.open(MEDIA_CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true }) || await caches.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(e.request); if (r.ok && r.type === "basic") c.put(e.request, r.clone()); return r;
  }));
});
