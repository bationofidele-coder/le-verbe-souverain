// ===== Le Verbe Souverain · v21 · ARENA 5 (audit sévère) =====
// Partie A : un chargement vérifié, la vidéo qui s'ouvre partout, la respiration en musique.
(function () {
"use strict";
const V9 = window.V9, X = window.V12C, Y = V9.YTM, B = V9.Breath20;
const APP = "21.0"; V9.version = APP; window.__v21 = APP;
const inPack = c => !!(c && c.info && c.info.pack && c.info.pack.track);
// Dans un artefact claude.ai, toute iframe et tout script externe sont bloqués : YouTube ne peut pas s'y afficher.
const ARTEFACT = !!(window.claude && V9.IN_FRAME);
V9.ARTEFACT = ARTEFACT;

// ---------------------------------------------------------------------
// 1. La musique de respiration fournie avec l'application (audio/souffle.mp3)
// ---------------------------------------------------------------------
let bundled = null;
const bundledAudio = () => bundled || (bundled = fetch("audio/souffle.mp3", { cache: "force-cache" }).then(r => r.ok ? r.blob() : null).then(b => b && b.size > 20000 ? b : null).catch(() => null));
V9.bundledAudio = bundledAudio;
if (B) {
const _own = B.ownAudio.bind(B);
B.ownAudio = async function () { return (await _own()) || (await bundledAudio()); };
// La musique suit le rythme : elle repart du début à chaque séance, sans boucle coupée
const _play = B.play.bind(B);
B.play = async function () { const ok = await _play(); if (ok && this.audio) { this.audio.loop = false; this.audio.volume = 1; this.audio.onended = () => { if (Y.on && Y.k === "souffle") Y.finish(true); }; } return ok; };
}
// Avec la musique disponible, la respiration n'attend plus YouTube : cercle + musique, partout, même hors ligne
const _ystart = Y.start.bind(Y);
Y.start = function (k, twin) {
  if (k === "souffle" && !twin) {
    _ystart(k, false);
    bundledAudio().then(b => { if (!this.on || this.k !== "souffle") return; if (b || ARTEFACT) { this.twinAsked = true; this.guide(); const h = $("#v14-m-hint"); if (h) h.textContent = b ? "Inspirez 4 · bloquez 4 · soufflez 8, avec votre musique." : "Inspirez 4 · bloquez 4 · soufflez 8 : suivez le cercle et le son."; } });
    return;
  }
  if (k === "video" && ARTEFACT) return videoOut(this);
  return _ystart(k, twin);
};

// ---------------------------------------------------------------------
// 2. La vidéo du maître dans l'artefact : un vrai lien vers YouTube, puis retour
// ---------------------------------------------------------------------
function videoOut(y) {
  y.close(true); try { V9.Flow && V9.Flow.cancel(); } catch (e) { }
  const c = S.cur, v = X.videoFor(WEEK.n, c.info.pack.d), o = y.opts("video");
  y.k = "video"; y.on = true; y.o = o; y.acc = 0; y.playing = false; y.phase = "out"; y.last = performance.now();
  const url = "https://www.youtube.com/watch?v=" + v.id + (o.start ? "&t=" + o.start + "s" : "");
  const el = document.createElement("div"); el.id = "v14-media"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = '<div class="v14-m-in v21-out"><div class="v14-m-top"><b>Vidéo du maître</b><span id="v14-m-t">' + fmtSec(o.total) + '</span></div>' +
    '<div class="v21-out-card"><div class="v21-yt">▶</div><h3>' + esc(v.t) + '</h3><p>' + esc(v.who) + ' · ' + fmtSec(o.total) + ' à regarder</p>' +
    '<a class="btn v14-cta v21-yt-go" href="' + url + '" target="_blank" rel="noopener" data-act="v21-yt-open">Ouvrir sur YouTube</a>' +
    '<p class="v21-out-how">La vidéo s’ouvre dans un nouvel onglet. Regardez jusqu’à ' + fmtSec(o.total) + ', puis revenez ici.</p></div>' +
    '<div class="v20-target"><span>Pendant la vidéo, repérez</span><b>L’idée centrale · deux conseils · un connecteur</b><small>Vous les restituerez juste après, en une minute.</small></div>' +
    '<div class="v14-m-bar"><i id="v14-m-bar"></i></div><p class="v14-m-hint" id="v14-m-hint">Le minuteur démarre quand vous ouvrez la vidéo.</p>' +
    '<div class="v14-m-btns"><button class="btn v14-cta" data-act="v14-m-done">J’ai regardé : je restitue</button><button class="btn ghost" data-act="v14-m-stop">Fermer</button></div></div>';
  document.body.appendChild(el); y.el = el;
  clearInterval(y.iv); y.iv = setInterval(() => y.tick(), 250);
}
// Si YouTube échoue (hors ligne, blocage, erreur), même panneau : jamais de chrono qui « valide » une vidéo non vue
const _fail = Y.fail.bind(Y);
Y.fail = function () { if (this.on && this.k === "video") return videoOut(this); return _fail(); };
// Le minuteur ne tourne qu'une fois la vidéo ouverte
document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('[data-act="v21-yt-open"]'); if (a && Y.on && Y.phase === "out") { Y.playing = true; const h = $("#v14-m-hint"); if (h) h.textContent = "Revenez ici à la fin de l’extrait."; } }, true);
const _tick = Y.tick.bind(Y);
Y.tick = function () { if (this.phase === "out") { const now = performance.now(), dt = (now - this.last) / 1000; this.last = now; if (this.playing) this.acc += dt; const left = Math.max(0, this.o.total - this.acc), t = $("#v14-m-t"), bar = $("#v14-m-bar"); if (t) t.textContent = fmtSec(Math.ceil(left)); if (bar) bar.style.width = Math.min(100, this.acc / this.o.total * 100) + "%"; return; } return _tick(); };

// ---------------------------------------------------------------------
// 4. « Structurer » : le contexte du jour en tête du bloc 1
// ---------------------------------------------------------------------
try {
  const K = V9.K15, SP = V9.SPEC15;
  if (K && K.SK && K.SK.structurer) K.SK.methode = Object.assign({}, K.SK.methode || {}, { t: K.SK.structurer.t, ic: K.SK.structurer.ic });
  if (SP && SP.methode && K && K.CTX21) {
    const _line = SP.methode.line;
    SP.methode.line = c => { let m = ""; try { m = (c.res.v15 && c.res.v15.content && c.res.v15.content.methode || {}).m || (V9.plan15(c).find(x => x[0] === "methode") || [])[1]; } catch (e) { } const X = Object.values(K.CTX21).find(x => x.m === m); return (X ? "Contexte : " + X.ctx + " · " : "") + _line(c); };
  }
} catch (e) { }

// ---------------------------------------------------------------------
// 5. Fluidité : le retour de l'expert reste à l'écran ; retour arrière ; progression
// ---------------------------------------------------------------------
const F = V9.Flow, _after21 = F.after.bind(F);
const FB_SEL = "#main .v15-fb, #main .v21-model, #main .v15-qres, #main .v20-qres, #main .v20-quiz-res, #main .v20-mine small";
F.after = function (ms) {
  // Un retour à lire : pas de compte à rebours, la suite attend « Continuer »
  if (!document.querySelector(FB_SEL)) return _after21(ms);
  if (V9.YTM && V9.YTM.on) return;
  const c = S.cur; if (!c || S.route !== "seance" || c.bilan) return;
  const cards = buildCards(c), i = c.card || 0, nx = cards[i + 1]; if (!nx) return;
  this.cancel(); this.i = i; this.n = c.n; this.until = 0; this.next = nx.t;
  if (!this.el) { this.el = document.createElement("div"); this.el.id = "v13-flow"; this.el.setAttribute("role", "status"); document.body.appendChild(this.el); }
  this.paint(); this.el.hidden = false; try { chime(); } catch (e) { }
};
const secOf = cd => Number(cd && cd.sec) || 0;
function topBar() {
  const c = S.cur, top = document.querySelector(".sess-top"); if (!top || !c || S.route !== "seance" || c.bilan) return;
  let cs; try { cs = buildCards(c); } catch (e) { return; }
  const i = c.card || 0, left = Math.max(1, Math.round(cs.slice(i).reduce((a, x) => a + secOf(x), 0) / 60));
  let bar = document.getElementById("v21-prog");
  if (!bar) { bar = document.createElement("div"); bar.id = "v21-prog"; top.insertAdjacentElement("afterend", bar); }
  bar.innerHTML = (i > 0 ? '<button class="v21-back" data-act="v21-back" aria-label="Étape précédente">‹ Retour</button>' : "") + '<div class="v21-seg">' + cs.map((x, k) => '<i class="' + (k < i ? "d" : k === i ? "on" : "") + '"></i>').join("") + '</div><span>' + (i + 1) + ' / ' + cs.length + ' · reste ' + left + ' min</span>';
  const w = document.querySelector("#main .v20-warn"); if (w && !w.dataset.seen) { w.dataset.seen = "1"; try { w.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { } }
}
const _render21 = render;
render = function () { const r = _render21.apply(this, arguments); try { topBar(); } catch (e) { } return r; };
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-act="v21-back"]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const c = S.cur; if (!c || !(c.card > 0)) return; try { hush15(); } catch (_) { } try { F.cancel(); } catch (_) { } cardGo(c.card - 1, true); }, true);
function hush15() { if (V9.hush15) V9.hush15(); }

// ---------------------------------------------------------------------
// 3. Le contexte isolé : aucune lecture risquée ne doit casser l'accueil
// ---------------------------------------------------------------------
try { navigator.serviceWorker; } catch (e) { try { Object.defineProperty(Navigator.prototype, "serviceWorker", { get: () => undefined, configurable: true }); } catch (_) { } }
// ---------------------------------------------------------------------
// 4. L'accueil affiche le vrai numéro de version
// ---------------------------------------------------------------------
if (typeof viewHome === "function") { const _h21 = viewHome; viewHome = function () { return String(_h21.apply(this, arguments)).replace(/Version \d+\.\d+/, "Version " + APP); }; }
})();
