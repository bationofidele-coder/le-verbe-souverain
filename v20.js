// ===== Le Verbe Souverain · v20 · ARENA 4 =====
// Partie A : la diction naturelle, une seule voix, la Forge silencieuse, « Passer » partout.
(function () {
"use strict";
const wait = ms => new Promise(r => setTimeout(r, ms)), nWords = t => String(t || "").trim().split(/\s+/).filter(Boolean).length, X = window.V12C;
const V9 = window.V9, VV = window.V20V;
const APP = "20.0"; V9.version = APP;
const inPack = c => !!(c && c.info && c.info.pack && c.info.pack.track);
const inSess = () => S.route === "seance" && inPack(S.cur) && !S.cur.bilan;
const fr = t => esc(t).replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
const P20 = () => { const p = V9.P15(); p.v20 = p.v20 || { skip: {}, vire: {}, lex: { b: {}, ex: {} }, conn: { b: {}, ex: {} } }; return p.v20; };
V9.P20 = P20;
const curCard = () => { const c = S.cur; if (!inPack(c)) return null; return buildCards(c)[c.card || 0] || null; };
const chime = () => { try { beep(1, 784); setTimeout(() => beep(1, 1175), 140); } catch (e) { } };

// =====================================================================
// 1. LA DICTION : ce qui est écrit pour l'œil est dit pour l'oreille
// =====================================================================
const NUM = ["zéro", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"];
function dire(t) {
  let s = String(t || "");
  s = s.replace(/\p{Extended_Pictographic}️?/gu, "").replace(/[★✓✗●■▶◀►◆♦︎]/g, "");
  s = s.replace(/(\d+):(\d{2})\b/g, (m, a, b) => { a = +a; b = +b; const mn = a === 0 ? "" : a === 1 ? "une minute" : (NUM[a] || a) + " minutes"; return b ? (mn ? mn + " " + b : b + " secondes") : (mn || "zéro seconde"); });
  s = s.replace(/\b(\d+) ?min\b\.?/g, (m, a) => (+a === 1 ? "une" : a) + " minute" + (+a > 1 ? "s" : ""));
  s = s.replace(/\b(\d+) ?s\b(?![’'])/g, (m, a) => a + " secondes");
  s = s.replace(/\b(?:[Dd]e )?(\d{4}) ?[-–] ?(\d{4})\b/g, "de $1 à $2");
  s = s.replace(/\b(\d+(?:-\d+){1,5})\b/g, m => m.split("-").map(x => (+x === 1 ? "un" : NUM[+x] || x)).join(", "));
  s = s.replace(/\b(\d+)\s?[x×]\s?(\d+)?\b/g, (m, a, b) => b ? a + " fois " + b : (NUM[+a] || a) + " fois");
  s = s.replace(/\b1er\b/g, "premier").replace(/\b1re\b/g, "première").replace(/\b(\d+)(?:ᵉ|ème|e)(?![\p{L}])/gu, (m, a) => (a === "2" ? "deuxième" : a === "3" ? "troisième" : a + "ième"));
  s = s.replace(/\b(?:[Nn]iveau )?N([1-4])\b/g, "niveau $1").replace(/\bn°\s?/g, "numéro ").replace(/\betc\.?/g, "et cetera").replace(/\bex\. ?:?/g, "par exemple ").replace(/\bvs\.?\b/g, "contre");
  s = s.replace(/\bPREP\b/g, "Prep").replace(/\bABC\b/g, "A, B, C").replace(/\bCEDEAO\b/g, "Cédéao").replace(/\bAES\b/g, "A. E. S.").replace(/\bTAS\b/g, "Thèse, antithèse, synthèse").replace(/\bPSA\b/g, "Problème, solution, action");
  s = s.replace(/\s*→\s*/g, ", puis ").replace(/\s*[·•|]\s*/g, ", ").replace(/\s*‖\s*/g, ". ").replace(/ \/\/ /g, "… ").replace(/ \/ /g, ", ").replace(/\*/g, "").replace(/___+/g, "blanc");
  s = s.replace(/\(\s*/g, ", ").replace(/\s*\)/g, ",").replace(/\s*\[[^\]]*\]\s*/g, " ");
  s = s.replace(/\s+([,.;!?])/g, "$1").replace(/([,;])(?=[^\s])/g, "$1 ").replace(/,\s*,+/g, ",").replace(/,\s*\./g, ".").replace(/\s{2,}/g, " ").replace(/^[,\s]+/, "").replace(/[,\s]+$/, "").trim();
  return s;
}
V9.dire = dire;
// Toute parole passe par la diction, quel que soit le chemin (voix Claude ou voix de l'appareil)
const SS = window.speechSynthesis;
if (SS) try { const sp = SS.speak.bind(SS); SS.speak = function (u) { try { if (u && u.text) u.text = dire(u.text); } catch (e) { } return sp(u); }; } catch (e) { }
let ttsPatched = false;
function patchTTS() {
  const C = V9.C15; if (ttsPatched || !C || !C.tts || !C.tts.speak) return;
  ttsPatched = true; const T0 = C.tts, sp = T0.speak.bind(T0);
  const speak = function (x, o) {
    if (typeof x === "string") x = dire(x);
    else if (Array.isArray(x)) x = x.map(l => Object.assign({}, l, { text: dire(l.text) })).filter(l => l.text);
    return sp(x, Object.assign({ rate: 1 }, o || {}));
  };
  // v21 : dans l'application Claude, l'objet voix est figé ; on l'enveloppe au lieu de le modifier
  try { T0.speak = speak; if (T0.speak !== speak) throw new Error("figé"); }
  catch (e) { const W = Object.create(T0); try { Object.defineProperty(W, "speak", { value: speak, writable: true, configurable: true }); ["stop", "onState", "onLine", "add"].forEach(k => { if (typeof T0[k] === "function") Object.defineProperty(W, k, { value: T0[k].bind(T0), writable: true, configurable: true }); }); C.tts = W; } catch (e2) { } }
}
patchTTS(); const tIv = setInterval(() => { patchTTS(); if (ttsPatched) clearInterval(tIv); }, 500); setTimeout(() => clearInterval(tIv), 30000);
// Les voix enregistrées (mp3) ne jouent plus quand la voix Claude existe : une seule voix, naturelle
const claudeVoiceOn = () => { const C = V9.C15; return !!(C && C.tts && !C.ttsOff && ((() => { try { return localStorage.getItem("vs1:v15voice"); } catch (e) { return ""; } })() || "buttery") !== "device"); };
const _vplay20 = Voice.play.bind(Voice);
Voice.play = function (id, rate, onend) {
  if (!id) return false;
  if (claudeVoiceOn() && !inSess()) { const t = V9.textOf ? V9.textOf(id) : null; if (t) { try { this.stop(true); } catch (e) { } TTS.speak(t, 1, onend); return true; } }
  return _vplay20(id, rate, onend);
};

// =====================================================================
// 2. LA DICTÉE : la dernière phrase n'est plus perdue
// =====================================================================
const D = V9.Dict15;
if (D) {
  const _end = D.end.bind(D);
  D.end = async function () {
    let t = await _end();
    // Une fin de phrase arrive parfois après l'arrêt : on l'attend un court instant, puis on garde le partiel s'il manque
    const tail = () => { const p = String(this.part || "").trim(); return p && !norm(t).includes(norm(p).slice(-20)) ? p : ""; };
    if (tail()) { this.stopping = true; await wait(900); this.stopping = false; t = this.fin.join(" ").trim() || t; const p = tail(); if (p) t = (t + " " + p).trim(); }
    return String(t || "").replace(/\s+/g, " ").trim();
  };}

// =====================================================================
// 3. « PASSER » : partout, avec la raison
// =====================================================================
const SKIP_WHY = [["ennui", "Ennuyeux"], ["panne", "Ne fonctionne pas"], ["temps", "Pas le temps"]];
function stopAll() {
  try { V9.Flow.cancel(); } catch (e) { } try { Voice.stop(); } catch (e) { } try { TTS.stop(); } catch (e) { } try { SS && SS.cancel(); } catch (e) { }
  try { if (Run.on) Run.stop(true); } catch (e) { } try { if (Coh.on) Coh.stop(); } catch (e) { } try { if (V9.YTM && V9.YTM.on) V9.YTM.close(); } catch (e) { }
  try { if (V9.RecStage && V9.RecStage.on) V9.RecStage.close && V9.RecStage.close(); } catch (e) { } try { Breath20.stop(); } catch (e) { } try { Forge.stopTick(); } catch (e) { }
}
V9.stopAll20 = stopAll;
function skipKey(cd) { return cd.k === "blk" ? "blk:" + cd.kind : cd.k; }
function skipSheet() {
  const cd = curCard(); if (!cd) return;
  const el = document.createElement("div"); el.id = "v20-skip"; el.setAttribute("role", "dialog");
  el.innerHTML = '<div class="v20-sheet"><b>Passer cet exercice ?</b><p>Dites-moi pourquoi : je m’en servirai pour ajuster vos séances.</p>' + SKIP_WHY.map(w => '<button class="btn wide ghost" data-act="v20-skip-go" data-w="' + w[0] + '">' + w[1] + '</button>').join("") + '<button class="btn wide" data-act="v20-skip-no">Continuer l’exercice</button></div>';
  document.body.appendChild(el);
}
function skipGo(why) {
  const c = S.cur, cd = curCard(); const el = document.getElementById("v20-skip"); if (el) el.remove(); if (!c || !cd) return;
  const P = P20(), k = skipKey(cd); P.skip[k] = P.skip[k] || { ennui: 0, panne: 0, temps: 0, at: 0 }; P.skip[k][why] = (P.skip[k][why] || 0) + 1; P.skip[k].at = Date.now(); saveProfile();
  stopAll(); const R0 = R(cd.k === "blk" ? "b" + cd.bi : cd.k); R0.skipped = why; saveSess();
  const cards = buildCards(c);
  toast(why === "panne" ? "Noté : la prochaine fois, je vous proposerai la version de secours." : why === "ennui" ? "Noté : cet exercice reviendra moins souvent." : "Passé.");
  if ((c.card || 0) < cards.length - 1) cardGo((c.card || 0) + 1); else render();
}
V9.skipped20 = k => P20().skip[k] || null;
// Le bouton « Passer » dans l'en-tête de chaque carte
const _vs20 = viewSession;
viewSession = function () {
  let h = _vs20.apply(this, arguments);
  if (inSess() && !/data-act="v20-skip"/.test(h)) h = h.replace("</header>", '<button class="v20-skipbtn" data-act="v20-skip" aria-label="Passer cet exercice">Passer</button></header>');
  return h;
};

// =====================================================================
// 4. LA FORGE : le texte s'affiche, le coach se tait, le chrono ne tourne que pendant la lecture
// =====================================================================
const PH = VV.PHASES, VIRE = VV.VIRE;
const READS = [["Lente et exagérée", "avec le crayon"], ["Naturelle", "avec le crayon"], ["Rapide et nette", "sans le crayon"]];
const syl = t => Math.max(4, (String(t).match(/[aeiouyàâäéèêëîïôöùûü]+/gi) || []).length);
const estSec = i => { const s = syl(VIRE[i][0]); return Math.round(3 * (s / 3.2 + 3) + 4); };
const Forge = {
  iv: null,
  ids(c) { const r = R("forge"); if (!r.v20ids) { r.v20ids = VV.duJour(c.n || 1, !!c.express); saveSess(); } return r.v20ids; },
  sec(c) { return this.ids(c).reduce((a, i) => a + estSec(i), 0) + 15; },
  state() { const r = R("forge"); r.fi = r.fi || 0; r.rep = r.rep || 0; r.times = r.times || {}; return r; },
  startTick() { this.stopTick(); this.iv = setInterval(() => { const r = R("forge"), el = document.getElementById("v20-chrono"); if (el && r.t0) el.textContent = (Math.max(0, (Date.now() - r.t0) / 1000)).toFixed(1).replace(".", ",") + " s"; }, 100); },
  stopTick() { clearInterval(this.iv); this.iv = null; }
};
V9.Forge20 = Forge;
CARD.forge = function (c, info, cd) {
  const r = Forge.state(), ids = Forge.ids(c), n = ids.length;
  let h = '<div class="v15-head"><div class="v15-ic v20-ic-forge">✏️</div><div class="v15-k">La Forge</div><h2 class="v15-t">' + n + ' virelangues · 3 lectures</h2><p class="v15-l">Le texte s’affiche. Le chrono ne tourne que pendant que vous lisez.</p></div>';
  if (r.fi >= n) {
    const best = ids.map(i => { const t = r.times[i] || []; return t.length ? Math.min(...t) : null; });
    return h + '<div class="v12-done">✓ Forge terminée · ' + n + ' virelangues, ' + (n * 3) + ' lectures<span>Vos meilleurs temps sont gardés : demain, battez-les.</span></div><ol class="v20-best">' + ids.map((i, k) => '<li><span>' + fr(VIRE[i][0].slice(0, 46)) + (VIRE[i][0].length > 46 ? "…" : "") + '</span><b>' + (best[k] ? best[k].toFixed(1).replace(".", ",") + " s" : "·") + '</b></li>').join("") + '</ol>';
  }
  const i = ids[r.fi], v = VIRE[i], P = PH[v[1]], first = r.fi === 0 || VIRE[ids[r.fi - 1]][1] !== v[1], prevBest = (P20().vire[i] || {}).best;
  h += '<div class="v20-prog"><span>Virelangue ' + (r.fi + 1) + ' sur ' + n + '</span><i style="width:' + Math.round(r.fi / n * 100) + '%"></i></div>';
  h += '<div class="v20-phase p' + v[1] + (first && r.rep === 0 ? " new" : "") + '"><b>' + fr(P.t) + '</b><span>' + fr(P.obj) + '</span><small>' + fr(P.how) + '</small></div>';
  h += '<div class="v20-vire' + (r.t0 ? " reading" : "") + '"><p>' + fr(v[0]) + '</p><span class="v20-cible">' + fr(v[2]) + '</span>' + (v[3] ? '<span class="v20-geste">🖐 ' + fr(v[3]) + '</span>' : "") + '</div>';
  h += '<ol class="v20-reads">' + READS.map((x, k) => { const t = (r.times[i] || [])[k]; return '<li class="' + (k < r.rep ? "done" : k === r.rep ? "on" : "") + '"><b>' + (k + 1) + '</b><span>' + x[0] + '<small>' + x[1] + '</small></span><em>' + (t ? t.toFixed(1).replace(".", ",") + " s" : "") + '</em></li>'; }).join("") + '</ol>';
  h += '<div class="v20-chrono-box"><b id="v20-chrono">' + (r.t0 ? "0,0 s" : "Prêt") + '</b>' + (prevBest ? '<small>Votre record : ' + prevBest.toFixed(1).replace(".", ",") + ' s</small>' : "") + '</div>';
  h += r.t0 ? '<button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" data-act="v20-f-stop">■ J’ai fini</button>' : '<button class="btn wide big-act2 v14-prim" data-keep="1" data-act="v20-f-go">▶ Je lis · lecture ' + (r.rep + 1) + '/3</button>';
  h += '<button class="link v20-next" data-act="v20-f-next">Virelangue suivant</button>';
  return h;
};
function forgeNext(c) {
  const r = Forge.state(), ids = Forge.ids(c);
  r.fi++; r.rep = 0; r.t0 = 0; saveSess(); render();
  if (r.fi >= ids.length) { const P = P20(); ids.forEach(i => { const t = r.times[i] || []; if (t.length) { const b = Math.min(...t), x = P.vire[i] || {}; x.best = x.best ? Math.min(x.best, b) : b; x.n = (x.n || 0) + 1; P.vire[i] = x; } }); r.ran = true; r.acc = 1; saveProfile(); saveSess(); chime(); V9.Flow.after(2500); }
}

// =====================================================================
// Actions
// =====================================================================
window.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, c = S.cur, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (a === "v20-skip") { stop(); skipSheet(); return; }
  if (a === "v20-skip-go") { stop(); skipGo(b.dataset.w); return; }
  if (a === "v20-skip-no") { stop(); const el = document.getElementById("v20-skip"); if (el) el.remove(); return; }
  if (!c) return;
  if (a === "v20-f-go") { stop(); try { V9.Flow.cancel(); Voice.stop(); TTS.stop(); } catch (_) { } const r = Forge.state(); r.t0 = Date.now(); saveSess(); render(); Forge.startTick(); try { beep(1, 660); } catch (_) { } return; }
  if (a === "v20-f-stop") {
    stop(); Forge.stopTick(); const r = Forge.state(), ids = Forge.ids(c), i = ids[r.fi]; if (!r.t0) return;
    const sec = Math.max(0.5, (Date.now() - r.t0) / 1000); r.times[i] = r.times[i] || []; r.times[i][r.rep] = sec; r.t0 = 0; r.rep++;
    try { beep(1, 880); } catch (_) { }
    if (r.rep >= 3) { forgeNext(c); return; }
    saveSess(); render(); return;
  }
  if (a === "v20-f-next") { stop(); Forge.stopTick(); forgeNext(c); return; }
}, true);

V9.v20A = true;
})();

// ===== Partie B : respiration calibrée, 5 mots, 5 connecteurs, restitution, quiz différé, budget =====
(function () {
"use strict";
const wait = ms => new Promise(r => setTimeout(r, ms)), nWords = t => String(t || "").trim().split(/\s+/).filter(Boolean).length, X = window.V12C;
const V9 = window.V9, VS = window.V20S || { mots: [], expr: [], conn: [], fonctions: {}, scen: {} };
const inPack = c => !!(c && c.info && c.info.pack && c.info.pack.track);
const fr = t => esc(t).replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
const P20 = V9.P20, DAY = () => Math.floor(Date.now() / 864e5), BOX = [1, 2, 4, 7, 15, 30];
const chime = () => { try { beep(1, 784); setTimeout(() => beep(1, 1175), 140); } catch (e) { } };
const say = (L, f) => { try { V9.coachSay16(L, f); } catch (e) { if (f) f(); } };
const ia = () => { const C = V9.C15; return !!(C && C.sample && !C.sampleOff); };
const canDict = () => { const C = V9.C15; return !!(C && C.dict && !C.dictOff); };
const cap1 = t => String(t || "").charAt(0).toUpperCase() + String(t || "").slice(1);
const low1 = t => { t = String(t || ""); return /^[A-ZÀ-Ý][a-zà-ÿ’]/.test(t) && !/^(Je |J’|C’est un honneur)/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
const nk = t => norm(String(t || "")).replace(/[’']/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const has = (t, w) => { const T = " " + nk(t) + " ", W = nk(w).split(" ").filter(Boolean); if (!W.length) return false; return W.every(x => x.length < 4 ? T.includes(" " + x + " ") : T.includes(" " + x.slice(0, Math.max(4, x.length - 2)))); };

// =====================================================================
// 1. LA RESPIRATION : la vidéo reste la voie normale ; son jumeau hors ligne a le même rythme
// =====================================================================
const Y = V9.YTM;
const Breath = {
  ac: null, osc: null, g: null, audio: null,
  rhythm() { const b = P20().breath; return b && b.i ? [b.i, b.h, b.o] : [4, 4, 8]; },
  ctx() { try { this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)(); if (this.ac.state === "suspended") this.ac.resume(); } catch (e) { this.ac = null; } return this.ac; },
  tone(ph, dur) {
    this.stopTone(); if (this.audio) return; const ac = this.ctx(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime, f = [[196, 294], [294, 294], [294, 165]][ph], v = [0.05, 0.025, 0.05][ph];
    o.type = "sine"; o.frequency.setValueAtTime(f[0], t); o.frequency.linearRampToValueAtTime(f[1], t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.35); g.gain.setValueAtTime(v, t + Math.max(0.4, dur - 0.5)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + 0.05); this.osc = o; this.g = g;
  },
  stopTone() { try { this.osc && this.osc.stop(); } catch (e) { } this.osc = null; },
  async ownAudio() {
    try { const db = await idb(); return await new Promise(ok => { const q = db.transaction("a").objectStore("a").get("souffle"); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch (e) { return null; }
  },
  async play() { const blob = await this.ownAudio(); if (!blob || !Y.on) return false; this.audio = new Audio(URL.createObjectURL(blob)); this.audio.loop = true; try { await this.audio.play(); return true; } catch (e) { this.audio = null; return false; } },
  stop() { this.stopTone(); if (this.audio) { try { this.audio.pause(); URL.revokeObjectURL(this.audio.src); } catch (e) { } this.audio = null; } }
};
function idb() { return new Promise((ok, ko) => { const r = indexedDB.open("vs20", 1); r.onupgradeneeded = () => r.result.createObjectStore("a"); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); }
async function saveAudio(file) { const db = await idb(); await new Promise((ok, ko) => { const t = db.transaction("a", "readwrite"); t.objectStore("a").put(file, "souffle"); t.oncomplete = ok; t.onerror = () => ko(t.error); }); P20().ownAudio = { name: file.name, at: Date.now() }; saveProfile(); }
V9.Breath20 = Breath; window.Breath20 = Breath;
// Le jumeau : cercle, son doux (montant, tenu, descendant), vibration à chaque phase, au rythme calibré
Y.guide = function () {
  if (this.phase === "guide20") return;
  this.failed = true; this.killPlayer(); this.phase = "guide20"; this.gph = -1;
  const R3 = Breath.rhythm(), v = $("#v14-m-vid"); if (v) v.hidden = true;
  const st = $("#v14-m-step"); if (st) { st.hidden = false; st.className = "v14-m-step v16-breath v20-twin"; st.innerHTML = '<div class="v16-circle" id="v16-c"><b id="v16-ph">Inspirez</b><span id="v16-n">' + Math.round(R3[0]) + '</span></div><p>' + (P20().breath ? "Votre rythme, calibré sur la vidéo" : "Inspirez 4 · bloquez 4 · soufflez 8") + '</p>'; }
  const h = $("#v14-m-hint"); if (h) h.textContent = this.twinAsked ? "Le jumeau hors ligne : même exercice, même rythme." : "La vidéo ne se charge pas : le jumeau prend le relais, au même rythme.";
  Breath.play().then(ok => { if (!ok) TTS.speak("Suivez le cercle et le son. Inspirez quand il monte, bloquez quand il se tient, soufflez quand il descend.", 1); });
};
const _tick20 = Y.tick.bind(Y);
Y.tick = function () {
  _tick20(); if (!this.on || this.phase !== "guide20") return;
  const R3 = Breath.rhythm(), cyc = R3[0] + R3[1] + R3[2], t = this.acc % cyc, ph = t < R3[0] ? 0 : t < R3[0] + R3[1] ? 1 : 2, end = ph === 0 ? R3[0] : ph === 1 ? R3[0] + R3[1] : cyc;
  const n = $("#v16-n"), lab = $("#v16-ph"), c = $("#v16-c");
  if (n) n.textContent = Math.max(1, Math.ceil(end - t));
  if (ph !== this.gph) {
    this.gph = ph; if (lab) lab.textContent = ["Inspirez", "Bloquez", "Soufflez"][ph];
    if (c) { c.className = "v16-circle p" + ph; c.style.transitionDuration = R3[ph] + "s"; }
    Breath.tone(ph, R3[ph]); try { navigator.vibrate && navigator.vibrate(ph === 1 ? [40, 60, 40] : 70); } catch (e) { }
  }
};
const _close20 = Y.close.bind(Y);
Y.close = function (s) { Breath.stop(); this.cal = null; this.twinAsked = false; return _close20(s); };
// Calibrer : pendant la vidéo, un toucher à chaque changement de phase ; l'application mesure SON rythme
const _start20 = Y.start.bind(Y);
Y.start = function (k, twin) {
  _start20(k); if (k !== "souffle" || !this.el) return;
  const btns = this.el.querySelector(".v14-m-btns");
  if (btns) btns.insertAdjacentHTML("afterbegin", '<button class="btn ghost v20-cal" id="v20-cal" data-act="v20-cal">Calibrer mon rythme</button>');
  if (twin) { this.twinAsked = true; this.guide(); }
};
function calTap() {
  const b = $("#v20-cal"); if (!Y.on || Y.phase !== "yt") { toast("Le calibrage se fait pendant la vidéo."); return; }
  if (!Y.cal) { Y.cal = []; if (b) b.textContent = "Au prochain « Inspirez », touchez"; return; }
  Y.cal.push(performance.now()); try { navigator.vibrate && navigator.vibrate(30); } catch (e) { }
  const n = Y.cal.length, nxt = ["Bloquez", "Soufflez", "Inspirez"][(n - 1) % 3];
  if (b) b.textContent = n >= 10 ? "Rythme enregistré ✓" : "Touchez au « " + nxt + " » · " + n + "/10";
  if (n >= 10) {
    const d = []; for (let i = 1; i < n; i++) d.push((Y.cal[i] - Y.cal[i - 1]) / 1000);
    const avg = k => { const L = d.filter((x, i) => i % 3 === k); return L.reduce((a, x) => a + x, 0) / L.length; };
    const r3 = [avg(0), avg(1), avg(2)].map(x => Math.round(x * 10) / 10);
    if (r3.every((x, i) => x >= 2 && x <= [8, 8, 14][i])) { P20().breath = { i: r3[0], h: r3[1], o: r3[2], at: Date.now() }; saveProfile(); toast("Votre rythme : " + r3.map(x => String(x).replace(".", ",")).join(" · ") + " s. Le jumeau le reprendra hors ligne."); }
    else { toast("Les touchers ne suivaient pas le rythme : recommencez au prochain « Inspirez »."); }
    Y.cal = null;
  }
}
// La carte : la vidéo d'abord ; le jumeau, le calibrage et votre audio en options discrètes
const _souffle20 = CARD.souffle;
CARD.souffle = function (c, info, cd) {
  let h = _souffle20(c, info, cd); if (!inPack(c)) return h;
  const b = P20().breath, own = P20().ownAudio;
  h += '<details class="v20-opts"><summary>Hors ligne, calibrage, votre audio</summary><p>' + (b ? "Rythme calibré : <b>" + [b.i, b.h, b.o].map(x => String(x).replace(".", ",")).join(" · ") + " s</b>." : "Rythme par défaut : 4 · 4 · 8 s. Pendant la vidéo, touchez « Calibrer mon rythme » pour que le jumeau reprenne exactement le sien.") + '</p>' +
    '<button class="btn ghost sm" data-act="v20-twin">Le jumeau hors ligne</button> <label class="btn ghost sm v20-file">' + (own ? "Remplacer mon audio" : "Importer mon audio") + '<input type="file" accept="audio/*" id="v20-audio" hidden></label>' +
    '<small>' + (own ? "Votre fichier « " + esc(own.name) + " » remplace le son du jumeau. Il reste sur cet appareil." : "Un enregistrement qui vous appartient (votre voix, par exemple). Il reste sur cet appareil.") + '</small></details>';
  return h;
};
document.addEventListener("change", async e => { if (e.target && e.target.id === "v20-audio" && e.target.files[0]) { const f = e.target.files[0]; if (f.size > 30e6) { toast("Fichier trop lourd (30 Mo au plus)."); return; } try { await saveAudio(f); toast("Audio enregistré sur cet appareil."); render(); } catch (err) { toast("Impossible d’enregistrer ce fichier ici."); } } });
// Bascule plus rapide si la vidéo ne démarre pas (le toucher reste possible 8 s)
const _opts20 = Y.opts.bind(Y);
Y.opts = function (k) { const o = _opts20(k); if (S.cur && S.cur.express && k === "souffle" && inPack(S.cur)) { o.end = 80; o.total = 80; o.cap = "Respiration 4-4-8 · 5 cycles · 1 min 20"; } return o; };

// =====================================================================
// 2. LA RÉPÉTITION ESPACÉE (boîtes 1-2-4-7-15-30 jours)
// =====================================================================
const BANK = {
  lex: () => VS.mots.map((x, i) => ({ id: "m" + i, w: x.m, tag: x.nat, def: x.def, ex: x.ex, trou: x.trou, rep: x.rep, th: x.theme })).concat(VS.expr.map((x, i) => ({ id: "e" + i, w: x.e, tag: "expression", def: x.sens, ex: x.ex, trou: x.trou, rep: x.rep, th: x.usage }))),
  conn: () => VS.conn.map((x, i) => ({ id: "c" + i, w: x.c, f: x.f, fl: (VS.fonctions || {})[x.f] || x.f, def: x.nuance, constr: x.constr, ex: x.ex, trou: x.trou, rep: x.rep, piege: x.piege }))
};
const LEX = BANK.lex(), CONN = BANK.conn(), byId = (L, id) => L.find(x => x.id === id);
// Ordre d'introduction : deux mots, une expression, en alternant les thèmes
const ORD_LEX = (() => { const m = LEX.filter(x => x.id[0] === "m"), e = LEX.filter(x => x.id[0] === "e"); const th = {}; m.forEach(x => (th[x.th] = th[x.th] || []).push(x)); const T = Object.values(th), mm = []; for (let i = 0; mm.length < m.length; i++) T.forEach(L => { if (L[i]) mm.push(L[i]); }); const out = []; let a = 0, b = 0; while (a < mm.length || b < e.length) { if (a < mm.length) out.push(mm[a++]); if (a < mm.length) out.push(mm[a++]); if (b < e.length) out.push(e[b++]); } return out; })();
const ORD_CONN = (() => { const fam = {}; CONN.forEach(x => (fam[x.f] = fam[x.f] || []).push(x)); const F = Object.values(fam), out = []; for (let i = 0; out.length < CONN.length; i++) F.forEach(L => { if (L[i]) out.push(L[i]); }); return out; })();
function store(kind) { const P = P20(); P[kind] = P[kind] || { b: {}, ex: {} }; P[kind].b = P[kind].b || {}; P[kind].ex = P[kind].ex || {}; return P[kind]; }
function pick(kind, nNew, nDue, famDiff) {
  const st = store(kind), ORD = kind === "lex" ? ORD_LEX : ORD_CONN, d = DAY();
  const due = Object.keys(st.b).filter(id => st.b[id].due <= d).sort((a, b) => st.b[a].due - st.b[b].due || st.b[a].box - st.b[b].box).map(id => byId(ORD, id)).filter(Boolean);
  const out = due.slice(0, nDue), fams = new Set(out.map(x => x.f));
  for (const x of ORD) { if (out.length >= nNew + nDue) break; if (st.b[x.id] || out.includes(x)) continue; if (famDiff && fams.has(x.f) && ORD.some(y => !st.b[y.id] && !out.includes(y) && !fams.has(y.f))) continue; out.push(x); fams.add(x.f); }
  if (out.length < nNew + nDue) due.slice(nDue).forEach(x => { if (out.length < nNew + nDue) out.push(x); });
  return out.map(x => x.id);
}
function gradeId(kind, id, good) { const st = store(kind), v = st.b[id] || { box: -1, n: 0 }; v.box = good ? Math.min(BOX.length - 1, (v.box < 0 ? 0 : v.box + 1)) : 0; v.due = DAY() + BOX[v.box]; v.n = (v.n || 0) + 1; v.ok = good; st.b[id] = v; }
V9.lex20 = { LEX, CONN, store, pick, gradeId };
const dayIds = (c, kind) => { const r = R(kind === "lex" ? "mots20" : "conn20"); if (!r.ids) { const ex = !!c.express; const st0 = store(kind), nd = Object.keys(st0.b).filter(id => st0.b[id].due <= DAY()).length, nNew = nd > 8 ? 1 : nd > 4 ? 2 : (kind === "lex" ? (ex ? 2 : 3) : (ex ? 1 : 2)); /* v21 : plus de révisions dues, moins de nouveautés : la file ne sature plus */ r.ids = kind === "lex" ? pick("lex", nNew, 5 - nNew) : pick("conn", nNew, (ex ? 3 : 4) - nNew, true); const st = store(kind); r.was = {}; r.ids.forEach(id => { if (st.b[id]) r.was[id] = st.b[id].box + 1; }); saveSess(); } return r.ids; };
const motsDuJour20 = c => dayIds(c, "lex").map(id => byId(LEX, id)).filter(Boolean);
const connDuJour20 = c => dayIds(c, "conn").map(id => byId(CONN, id)).filter(Boolean);
V9.motsDuJour20 = motsDuJour20; V9.connDuJour20 = connDuJour20;

// =====================================================================
// 3. LES 5 MOTS : une carte, une action ; son exemple à lui
// =====================================================================
function exBox(kind, it, r) {
  const mine = store(kind).ex[it.id], v = (r.v || {})[it.id], av = (r.av || {})[it.id];
  if (v) return '<div class="v20-mine ok"><span>Votre phrase</span><p>« ' + fr(v) + ' »</p>' + (av ? '<small class="' + (av.ok ? "good" : "warn") + '">' + (av.ok ? "✓ " : "À revoir : ") + fr(av.avis) + '</small>' : ia() ? '<small class="wait">Le coach relit votre phrase…</small>' : "") + '</div>';
  return (mine ? '<div class="v20-hint"><span>Votre phrase de la dernière fois</span>« ' + fr(mine) + ' »</div>' : "") +
    '<div class="v20-write"><label for="v20-ex">' + (kind === "lex" ? "À vous : une phrase à vous, avec « " + fr(it.w) + " »" : "À vous : une phrase avec « " + fr(it.w) + " » et, si possible, un mot du jour") + '</label><textarea id="v20-ex" rows="3" placeholder="Écrivez ou dictez votre phrase…">' + esc(r.draft || "") + '</textarea>' +
    '<div class="v20-row">' + (canDict() ? '<button class="btn ghost sm" data-act="v20-dict">' + (r.dicting ? "■ Arrêter la dictée" : "🎙️ Dicter") + '</button>' : "") + '</div><button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" data-act="v20-ex-ok" data-k="' + kind + '">Valider ma phrase</button>' + (r.warn ? '<p class="v20-warn">' + fr(r.warn) + '</p>' : "") + '</div>';
}
function head20(ic, k, t, l, cls) { return '<div class="v15-head ' + (cls || "") + '"><div class="v15-ic">' + ic + '</div><div class="v15-k">' + k + '</div><h2 class="v15-t">' + t + '</h2>' + (l ? '<p class="v15-l">' + l + '</p>' : "") + '</div>'; }
function dots(n, i) { return '<div class="v20-dots">' + Array.from({ length: n }, (_, k) => '<i class="' + (k < i ? "done" : k === i ? "on" : "") + '"></i>').join("") + '</div>'; }
CARD.mots20 = function (c) {
  const r = R("mots20"), L = motsDuJour20(c), st = store("lex"); r.i = r.i || 0;
  let h = head20("📚", "Les mots du jour", L.length + " mots et tournures", "Lisez, puis faites votre propre phrase. Le quiz vient en fin de séance.", "m-sage");
  if (r.i >= L.length) return h + '<div class="v12-done">✓ ' + L.length + ' phrases à vous<span>Le quiz les attend en fin de séance.</span></div><ul class="v20-recap">' + L.map(x => '<li><b>' + fr(x.w) + '</b><span>' + fr(((r.v || {})[x.id]) || "") + '</span></li>').join("") + '</ul>';
  const it = L[r.i], old = (r.was || {})[it.id];
  h += dots(L.length, r.i) + '<div class="v20-word"><div class="v20-wtop"><span class="tag">' + esc(it.tag) + '</span>' + (old ? '<span class="due">Révision · boîte ' + old + '</span>' : '<span class="new">Nouveau</span>') + '</div><h3>' + fr(it.w) + '</h3><p class="def">' + fr(it.def) + '</p><p class="ex">« ' + fr(it.ex) + ' »</p><button class="v14-spk" data-act="v20-say-w" aria-label="Écouter">🔊</button></div>';
  h += exBox("lex", it, r);
  if ((r.v || {})[it.id]) h += '<button class="btn wide big-act2 v14-prim" data-keep="1" data-act="v20-next-w" data-k="lex">' + (r.i < L.length - 1 ? "Mot suivant" : "Terminer") + '</button>';
  return h;
};
// =====================================================================
// 4. LES CONNECTEURS : le rappel d'abord pour ceux qui reviennent, la nuance, sa phrase
// =====================================================================
const FAM_IC = { addition: "+", gradation: "↗", cause: "∵", consequence: "∴", but: "◎", opposition: "⇄", concession: "≈", condition: "?", comparaison: "≍", illustration: "❝", reformulation: "↺", ordre: "1·2", conclusion: "■" };
function recallOpts(c, it) { const o = ORD_CONN.filter(x => x.f !== it.f && x.id !== it.id); const k = (c.n || 1) + it.id.length; const a = o[(k * 7) % o.length], b = o[(k * 13 + 5) % o.length] === a ? o[(k * 13 + 6) % o.length] : o[(k * 13 + 5) % o.length]; return [it, a, b].sort((x, y) => (x.id + c.n).localeCompare(y.id + c.n)); }
CARD.conn20 = function (c) {
  const r = R("conn20"), L = connDuJour20(c), st = store("conn"), mots = motsDuJour20(c); r.i = r.i || 0;
  let h = head20("🔗", "Les connecteurs du jour", L.length + " connecteurs", "La nuance d’abord, puis votre phrase. À réemployer dans vos discours.", "m-ink");
  if (r.i >= L.length) return h + '<div class="v12-done">✓ ' + L.length + ' connecteurs travaillés<span>Placez-les dans vos blocs : chaque réemploi compte.</span></div><ul class="v20-recap">' + L.map(x => '<li><b>' + fr(x.w) + '</b><span>' + fr(((r.v || {})[x.id]) || "") + '</span></li>').join("") + '</ul>';
  const it = L[r.i], old = (r.was || {})[it.id];
  h += dots(L.length, r.i);
  if (old && !(r.rc || {})[it.id]) {
    const O = recallOpts(c, it);
    return h + '<div class="v20-recall"><span>Rappel · quel connecteur convient ?</span><p>' + fr(it.trou).replace("___", "<b class=\"blank\">______</b>") + '</p><div class="v15-opts">' + O.map(o => '<button data-act="v20-rc" data-id="' + o.id + '">' + fr(low1(o.rep || o.w)) + '</button>').join("") + '</div></div><button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" disabled>Choisissez une réponse</button>';
  }
  const rc = (r.rc || {})[it.id];
  h += (rc ? '<p class="v20-rcres ' + (rc.ok ? "good" : "bad") + '">' + (rc.ok ? "✓ Juste." : "C’était « " + fr(low1(it.rep)) + " ».") + '</p>' : "") +
    '<div class="v20-word conn"><div class="v20-wtop"><span class="tag fam">' + (FAM_IC[it.f] || "") + " " + fr(it.fl) + '</span>' + (old ? '<span class="due">Révision</span>' : '<span class="new">Nouveau</span>') + '</div><h3>' + fr(it.w) + '</h3><p class="def">' + fr(it.def) + '</p><p class="ex">« ' + fr(it.ex) + ' »</p><details class="v21-more"><summary>Construction et piège</summary><p class="constr"><b>Construction</b> ' + fr(it.constr) + '</p><p class="piege"><b>Piège</b> ' + fr(it.piege) + '</p></details><button class="v14-spk" data-act="v20-say-c" aria-label="Écouter">🔊</button></div>';
  if (mots.length) h += '<div class="v20-chips"><span>Mots du jour</span>' + mots.map(m => '<i>' + fr(m.w) + '</i>').join("") + '</div>';
  h += exBox("conn", it, r);
  if ((r.v || {})[it.id]) h += '<button class="btn wide big-act2 v14-prim" data-keep="1" data-act="v20-next-w" data-k="conn">' + (r.i < L.length - 1 ? "Connecteur suivant" : "Terminer") + '</button>';
  return h;
};
// Valider sa phrase : présence vérifiée sur place, sens jugé par le coach quand il est là
async function judge(kind, it, txt, c) {
  if (!ia()) return;
  const r = R(kind === "lex" ? "mots20" : "conn20"); r.av = r.av || {};
  const mots = motsDuJour20(c).map(x => x.w).join(", ");
  const pr = kind === "lex"
    ? "Tu es un professeur de français exigeant et bienveillant. L’apprenant (orateur francophone, humanitaire au Sahel) devait écrire une phrase personnelle employant « " + it.w + " » au sens de : « " + it.def + " ». Sa phrase : « " + txt + " ». Juge le SENS et la construction. Réponds UNIQUEMENT en JSON : {\"ok\": true ou false, \"avis\": \"une phrase de 20 mots maximum : ce qui est juste, ou la correction précise avec la forme correcte\"}"
    : "Tu es un professeur de français exigeant et bienveillant. L’apprenant devait écrire une phrase employant le connecteur « " + it.w + " » (fonction : " + it.fl + " ; nuance : " + it.def + " ; construction : " + it.constr + "), si possible avec un de ces mots : " + mots + ". Sa phrase : « " + txt + " ». Juge la NUANCE logique et la construction (mode, ponctuation). Réponds UNIQUEMENT en JSON : {\"ok\": true ou false, \"avis\": \"une phrase de 20 mots maximum : ce qui est juste, ou la correction précise\"}";
  try { const j = await V9.ask15(pr, "quick"); if (j && typeof j.ok === "boolean") { r.av[it.id] = { ok: j.ok, avis: String(j.avis || "").slice(0, 220) }; if (!j.ok) { const st = store(kind); if (st.b[it.id]) st.b[it.id].due = DAY() + 1; saveProfile(); } saveSess(); render(); } } catch (e) { }
}
function validate(kind, c) {
  const r = R(kind === "lex" ? "mots20" : "conn20"), L = kind === "lex" ? motsDuJour20(c) : connDuJour20(c), it = L[r.i || 0]; if (!it) return;
  const ta = $("#v20-ex"), txt = String(ta ? ta.value : r.draft || "").trim();
  if (nWords(txt) < 4) { r.warn = "Une vraie phrase, s’il vous plaît : au moins quatre mots."; render(); return; }
  const ws = String(it.w).split(/\s*…\s*|\s*\.\.\.\s*/).filter(Boolean), okW = ws.every(w => has(txt, w)) || has(txt, it.rep);
  if (!okW && !r.force) { r.warn = "Je ne trouve pas « " + it.w + " » dans votre phrase. Ajoutez-le, ou touchez à nouveau « Valider » pour garder votre phrase."; r.force = true; r.draft = txt; render(); return; }
  r.v = r.v || {}; r.v[it.id] = txt; r.warn = ""; r.force = false; r.draft = "";
  const st = store(kind); st.ex[it.id] = txt;
  if (kind === "conn") { const rc = (r.rc || {})[it.id]; gradeId("conn", it.id, rc ? rc.ok && okW : okW); r.reuse = (r.reuse || 0) + (motsDuJour20(c).some(m => has(txt, m.w)) ? 1 : 0); }
  saveProfile(); saveSess(); render(); try { beep(1, 1046); } catch (e) { }
  judge(kind, it, txt, c);
}
function sayItem(kind, c, full) {
  const r = R(kind === "lex" ? "mots20" : "conn20"), L = kind === "lex" ? motsDuJour20(c) : connDuJour20(c), it = L[r.i || 0]; if (!it) return;
  if (kind === "lex") say([{ text: it.w + "." }, { text: it.def }, { text: "Par exemple : " + it.ex }].concat(full ? [{ text: "À vous : une phrase à vous, avec ce mot." }] : []));
  else if ((r.was || {})[it.id] && !(r.rc || {})[it.id]) say([{ text: "Rappel. Quel connecteur complète cette phrase ?" }]);
  else say([{ text: it.w + "." }, { text: it.def }, { text: "Par exemple : " + it.ex }].concat(full ? [{ text: "À vous : une phrase avec ce connecteur." }] : []));
}

// =====================================================================
// 5. LA RESTITUTION DE LA VIDÉO, et l'écoute ciblée avant
// =====================================================================
const _video20 = CARD.video;
CARD.video = function (c, info) {
  const h = _video20(c, info); if (!inPack(c)) return h;
  return '<div class="v20-target"><span>Pendant la vidéo, repérez</span><b>L’idée centrale · deux conseils · un connecteur</b><small>Vous les restituerez juste après, en une minute.</small></div>' + h;
};
const vidOf = c => X.videoFor(WEEK.n, c.info.pack.d);
CARD.resti = function (c) {
  const r = R("resti"), v = vidOf(c);
  let h = head20("🎧", "Restitution", "En une minute, ce que vous avez retenu", fr(v.t) + " · " + fr(v.who), "m-carmin");
  h += '<ol class="v15-next"><li><b>1</b>L’idée centrale, en une phrase</li><li><b>2</b>Deux conseils, avec les mots de l’orateur</li><li><b>3</b>Ce que vous en ferez, dès aujourd’hui</li></ol>';
  if (r.fb) return h + r.fbHtml + '<div class="v12-done">✓ Restitution faite</div>';
  if (r.wait) return h + '<div class="v15-wait"><span class="pulse"></span><b>Votre coach vous écoute…</b></div>';
  return h + (r.unheard ? '<p class="v15-note">Je n’ai presque rien entendu : cette prise n’est pas notée. Vérifiez le micro, puis recommencez.</p>' : "") + '<button class="btn wide big-act2 v14-prim" data-keep="1" data-act="v20-resti"' + (r.briefOk || r.unheard ? "" : " disabled") + '>' + (r.briefOk || r.unheard ? "🎙️ " + (r.unheard ? "Recommencer" : "Je restitue") + " · 1:00" : "Écoutez la consigne…") + '</button>';
};
async function resti(c) {
  const r = R("resti"), v = vidOf(c);
  const res = await V9.REC15({ id: "v20rs", video: false, sec: 60, lab: "Ce que j’ai retenu", txt: "L’idée centrale · deux conseils · ce que j’en fais" });
  if (res.cancelled) return render();
  r.wait = true; saveSess(); render();
  const t = res.text || "", w = nWords(t), kw = V9.kwOf20(v.why), hit = V9.kwHit20(kw, t);
  // v21 : une restitution non entendue n'est jamais notée
  if (w < 5) { r.wait = false; r.unheard = true; saveSess(); render(); say([{ text: "Je n’ai presque rien entendu. Vérifiez le micro, puis recommencez la restitution." }]); return; }
  r.unheard = false;
  let fb = null;
  if (ia() && w >= 5) { try { fb = await V9.ask15("Tu es un coach de prise de parole exigeant. L’orateur vient de regarder « " + v.t + " » de " + v.who + ". Message central de la vidéo, connu : « " + v.why + " ». Question de contrôle : « " + v.q + " ». En une minute, il devait restituer l’idée centrale, deux conseils, et ce qu’il en fera. Transcription EXACTE de sa restitution : « " + t.slice(0, 3000) + " ». Juge UNIQUEMENT d’après cette transcription et le message central connu ; ne présume pas du reste de la vidéo, que tu n’as pas vue. Réponds UNIQUEMENT en JSON : {\"score\": entier 0 à 10, \"verdict\": \"une phrase\", \"force\": \"une phrase\", \"corriger\": \"une phrase concrète\", \"dire\": \"30 mots maximum, à voix haute\"}", "quick"); } catch (e) { fb = null; } }
  if (!fb || typeof fb.score !== "number") fb = { score: Math.max(1, Math.min(10, Math.round((hit ? 5 : 2) + Math.min(4, w / 30)))), verdict: hit ? "L’idée centrale est là." : "L’idée centrale n’apparaît pas clairement.", force: w > 60 ? "Vous avez tenu la minute." : "Vous vous êtes lancé.", corriger: hit ? "Ajoutez ce que vous en ferez aujourd’hui, en une phrase datée." : "Commencez par l’idée centrale : « " + v.why + " »", dire: hit ? "Bien : l’idée centrale est là." : "Retenez l’idée centrale : " + v.why, local: true };
  r.wait = false; r.fb = fb; r.t = t;
  r.fbHtml = '<div class="v15-fb"><div class="v15-fb-top"><div class="v15-score s' + (fb.score >= 7 ? "hi" : fb.score >= 4 ? "mid" : "lo") + '"><b>' + fb.score + '</b><small>/10</small></div><p>' + fr(fb.verdict) + '</p></div>' + (fb.force ? '<div class="v15-row ok"><span>Ce qui marche</span>' + fr(fb.force) + '</div>' : "") + (fb.corriger ? '<div class="v15-row fix"><span>À corriger</span><b>' + fr(fb.corriger) + '</b></div>' : "") + '<div class="v15-row say"><span>Le message de la vidéo</span>' + fr(v.why) + '</div>' + (t ? '<details class="v15-heard"><summary>Ce que j’ai entendu</summary><p>' + esc(t) + '</p></details>' : "") + '</div>';
  const P = V9.P15(); P.hist = (P.hist || []).concat([{ n: c.n, k: "resti", s: fb.score, at: Date.now() }]).slice(-300); saveProfile(); saveSess(); render();
  say([{ text: fb.dire || fb.corriger }]); V9.Flow.after(9000);
}

// =====================================================================
// 6. LE QUIZ DIFFÉRÉ : un paragraphe à trous, deux leurres, en fin de séance
// =====================================================================
function quizSet(c) {
  const r = R("quiz20"); if (r.Q) return r.Q;
  const L = motsDuJour20(c).filter(x => x.trou), n = c.express ? 3 : 5, items = L.slice(0, n);
  const kinds = items.map(x => x.id[0]), pool = k => ORD_LEX.filter(x => !items.includes(x) && x.id[0] === k);
  const pA = pool(kinds[0] || "m"), pB = pool(kinds[kinds.length - 1] || "e");
  const dec = [pA[((c.n || 1) * 11) % pA.length], pB[((c.n || 1) * 17 + 3) % pB.length]].filter(Boolean);
  const tags = items.map(x => ({ id: x.id, t: low1(x.rep) })).concat(dec.map(x => ({ id: "x" + x.id, t: low1(x.rep) })));
  tags.sort((a, b) => (a.t + c.n).length % 3 - (b.t + c.n).length % 3 || a.t.localeCompare(b.t));
  r.Q = { items: items.map(x => x.id), tags }; saveSess(); return r.Q;
}
CARD.quiz20 = function (c) {
  const r = R("quiz20"), Q = quizSet(c), A = r.a = r.a || {}, items = Q.items.map(id => byId(LEX, id)).filter(Boolean);
  let h = head20("✍️", "Le quiz des mots", "Replacez les mots du jour", "Touchez un mot, il se place dans le premier blanc. Deux intrus se sont glissés.", "m-sage");
  if (!items.length) return h + '<div class="v12-done">✓ Rien à réviser aujourd’hui</div>';
  const cur = items.findIndex(x => A[x.id] === undefined), done = cur < 0;
  h += '<div class="v20-para">' + items.map((x, i) => { const a = A[x.id], tg = a !== undefined ? Q.tags.find(t => t.id === a) : null, good = tg && tg.id === x.id; const start = /^___/.test(x.trou); const fill = tg ? (start ? cap1(tg.t) : tg.t) : ""; return '<span class="s">' + fr(x.trou).replace("___", '<b class="blank' + (tg ? (done ? (good ? " good" : " bad") : " fill") : i === cur ? " cur" : "") + '"' + (tg && !done ? ' data-act="v20-q-undo" data-id="' + x.id + '"' : "") + '>' + (tg ? fr(fill) : "______") + '</b>') + (done && !good ? ' <small class="v20-sol">(' + fr(start ? cap1(low1(x.rep)) : low1(x.rep)) + ')</small>' : "") + '</span> '; }).join("") + '</div>';
  if (!done) { const used = new Set(Object.values(A)); h += '<div class="v20-tags">' + Q.tags.map(t => '<button data-act="v20-q-tag" data-id="' + t.id + '"' + (used.has(t.id) ? " disabled" : "") + '>' + fr(t.t) + '</button>').join("") + '</div><button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" disabled>' + (items.length - cur) + ' blanc' + (items.length - cur > 1 ? "s" : "") + ' à remplir</button>'; }
  else { const ok = items.filter(x => A[x.id] === x.id).length; h += '<p class="v15-qres">' + ok + ' sur ' + items.length + ' juste' + (ok > 1 ? "s" : "") + '.</p>' + (ok === items.length ? '<div class="v12-done">✓ Sans faute : ces mots montent d’une boîte.</div>' : '<p class="v15-note">Les mots manqués reviendront demain, avec votre phrase comme indice.</p>'); }
  return h;
};
function quizDone(c) {
  const r = R("quiz20"), Q = quizSet(c), m = R("mots20"); if (r.graded) return; r.graded = true;
  Q.items.forEach(id => { const good = r.a[id] === id, produced = !!((m.v || {})[id]); gradeId("lex", id, good && produced); });
  saveProfile(); saveSess(); render(); chime(); V9.Flow.after(3000);
}

// =====================================================================
// 7. LES RÉEMPLOIS : un mot ou un connecteur du jour employé en discours est compté
// =====================================================================
const _rec20 = V9.REC15;
V9.REC15 = async function (o) {
  const res = await _rec20(o); const c = S.cur;
  try {
    if (res && !res.cancelled && inPack(c) && res.text) {
      const t = res.text, got = [];
      motsDuJour20(c).forEach(x => { if (has(t, x.w) || has(t, x.rep)) got.push(x.w); });
      connDuJour20(c).forEach(x => { const ws = String(x.w).split(/\s*…\s*/).filter(Boolean); if (ws.every(w => has(t, w))) got.push(x.w); });
      if (got.length) { const r = R("reuse20"); r.w = Array.from(new Set((r.w || []).concat(got))); saveSess(); toast("Réemploi : « " + got.slice(0, 3).join(" », « ") + " » ✓"); }
    }
  } catch (e) { }
  return res;
};

// =====================================================================
// 8. LA SÉANCE : 30 minutes tenues (10 en express), minute par minute
// =====================================================================
const _bc20 = buildCards;
buildCards = function (c) {
  const C0 = _bc20(c); if (!inPack(c) || c.practice) return C0;
  const ex = !!c.express, get = k => C0.find(x => x.k === k), out = [];
  const SEC = { meteo: ex ? 15 : 15, lien: 60, souffle: ex ? 80 : 210, visage: 45, forge: ex ? 86 : 210 };
  ["meteo", "lien", "souffle", "visage", "forge"].forEach(k => { const x = get(k); if (!x || (ex && k === "visage")) return; x.sec = SEC[k]; if (k === "forge") { const n = (window.V20V ? V20V.duJour(c.n || 1, ex).length : 4); x.n = n; x.t = "La Forge · " + n + " virelangues"; } out.push(x); });
  out.push({ k: "mots20", B: "D", act: 2, sec: ex ? 120 : 210, t: "Les mots du jour" });
  out.push({ k: "conn20", B: "D", act: 2, sec: ex ? 90 : 180, t: "Les connecteurs" });
  const v = get("video"); if (!ex && v) { v.sec = 120; out.push(v); out.push({ k: "resti", B: "D", act: 2, sec: 60, t: "Restitution · 1 min" }); }
  const blks = C0.filter(x => x.k === "blk"); out.push(...blks);
  out.push({ k: "quiz20", B: "D", act: 3, sec: ex ? 30 : 45, t: "Le quiz des mots" });
  const f = get("fin"); if (f) { f.sec = ex ? 30 : 45; out.push(f); }
  const cap = ex ? 600 : 1800, rest = out.filter(x => x.k !== "blk").reduce((a, x) => a + x.sec, 0);
  if (blks.length) { const each = Math.max(ex ? 120 : 240, Math.min(360, Math.floor((cap - rest) / blks.length))); blks.forEach(x => { x.sec = each; }); }
  return out;
};
V9.budget20 = c => buildCards(c).reduce((a, x) => a + x.sec, 0);
// L'arrivée sur une carte : une phrase, jamais le contenu d'un exercice à lire
const _cg20 = cardGo;
cardGo = function (i, auto = true) {
  _cg20(i, auto);
  const c = S.cur; if (!inPack(c) || !auto) return;
  const cd = buildCards(c)[c.card || 0]; if (!cd) return;
  const still = k => S.cur === c && (buildCards(c)[c.card || 0] || {}).k === k;
  if (cd.k === "mots20") setTimeout(() => { if (still("mots20") && (R("mots20").i || 0) < motsDuJour20(c).length) sayItem("lex", c, true); }, 450);
  if (cd.k === "conn20") setTimeout(() => { if (still("conn20") && (R("conn20").i || 0) < connDuJour20(c).length) sayItem("conn", c, true); }, 450);
  if (cd.k === "quiz20") setTimeout(() => { if (still("quiz20") && !R("quiz20").graded) say([{ text: "Le quiz des mots. Replacez chaque mot du jour dans sa phrase. Attention, deux intrus." }]); }, 450);
  if (cd.k === "resti") { const r = R("resti"); if (!r.fb) { r.briefOk = false; setTimeout(() => { if (!still("resti")) return; const tok = r.tok = (r.tok || 0) + 1, ok = () => { if (r.tok === tok && !r.briefOk) { r.briefOk = true; saveSess(); render(); } }; setTimeout(ok, 15000); say([{ text: "Restitution. En une minute : l’idée centrale, deux conseils avec les mots de l’orateur, et ce que vous en ferez aujourd’hui." }, { text: "Touchez « Je restitue » quand vous êtes prêt." }], ok); }, 450); } }
};

// =====================================================================
// Actions
// =====================================================================
window.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, c = S.cur, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (a === "v20-cal") { stop(); calTap(); return; }
  if (a === "v20-twin") { stop(); if (c) Y.start("souffle", true); return; }
  if (!c) return;
  if (a === "v20-ex-ok") { stop(); try { V9.hush15(); } catch (_) { } validate(b.dataset.k, c); return; }
  if (a === "v20-dict") {
    stop(); const k = buildCards(c)[c.card || 0].k, r = R(k), D = V9.Dict15, ta = $("#v20-ex");
    if (!r.dicting) { try { V9.hush15(); } catch (_) { } r.draft = ta ? ta.value : ""; if (D.begin()) { r.dicting = true; render(); const iv = setInterval(() => { const t = $("#v20-ex"); if (!r.dicting) return clearInterval(iv); if (t) t.value = ((r.draft ? r.draft + " " : "") + D.fin.join(" ") + " " + (D.part || "")).trim(); }, 300); } else toast("La dictée n’est pas disponible ici : écrivez votre phrase."); }
    else { r.dicting = false; D.end().then(t => { r.draft = ((r.draft ? r.draft + " " : "") + t).trim(); saveSess(); render(); }); }
    return;
  }
  if (a === "v20-next-w") { stop(); const k = b.dataset.k, r = R(k === "lex" ? "mots20" : "conn20"), L = k === "lex" ? motsDuJour20(c) : connDuJour20(c); r.i = (r.i || 0) + 1; r.draft = ""; r.warn = ""; saveSess(); render(); if (r.i < L.length) setTimeout(() => sayItem(k, c, true), 250); else { chime(); V9.Flow.after(2500); } return; }
  if (a === "v20-say-w") { stop(); sayItem("lex", c, false); return; }
  if (a === "v20-say-c") { stop(); sayItem("conn", c, false); return; }
  if (a === "v20-rc") { stop(); const r = R("conn20"), it = connDuJour20(c)[r.i || 0]; if (!it) return; r.rc = r.rc || {}; const ok = b.dataset.id === it.id; r.rc[it.id] = { ok }; try { beep(1, ok ? 1046 : 330); } catch (_) { } saveSess(); render(); setTimeout(() => sayItem("conn", c, true), 300); return; }
  if (a === "v20-q-tag") { stop(); const r = R("quiz20"), Q = quizSet(c), A = r.a = r.a || {}; const id = Q.items.find(x => A[x] === undefined); if (!id) return; A[id] = b.dataset.id; try { beep(1, 700); } catch (_) { } saveSess(); if (Q.items.every(x => A[x] !== undefined)) quizDone(c); else render(); return; }
  if (a === "v20-q-undo") { stop(); const r = R("quiz20"); if (r.graded) return; delete r.a[b.dataset.id]; saveSess(); render(); return; }
  if (a === "v20-resti") { stop(); const r = R("resti"); if (!r.briefOk) return; try { V9.hush15(); beep(1, 880); } catch (_) { } V9.Dict15.begin(); resti(c); return; }
}, true);
document.addEventListener("input", e => { if (e.target && e.target.id === "v20-ex" && S.cur) { const k = (buildCards(S.cur)[S.cur.card || 0] || {}).k; if (k === "mots20" || k === "conn20") R(k).draft = e.target.value; } });

// L'accueil : la version et le déroulé exact
const _h20 = viewHome;
viewHome = function () { return _h20().replace(/Version 1\d\.\d/, "Version 20.0").replace(/Chaque séance : échauffement[^<]*/, "Chaque séance de 30 minutes : respiration 4-4-8 sur la vidéo, visage, la Forge (4 virelangues, une phase par jour), 5 mots et 5 connecteurs avec vos propres phrases, la vidéo du maître et sa restitution, deux blocs de 5 minutes, le quiz des mots et le bilan."); };
render();
})();
