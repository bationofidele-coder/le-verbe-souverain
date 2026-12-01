// ===== Le Verbe Souverain · v16 · audit ARENA =====
// 1. Un seul canal sonore : plus de voix enregistrée qui se mêle à la voix du coach.
// 2. La caméra ne s'allume que pour une prise filmée, après « Me filmer », et s'éteint ensuite.
// 3. La prise filmée commence quand l'orateur touche « Je commence », consigne sous les yeux.
// 4. Respiration : vidéo 4-4-8, ou guide 4-4-8 au même rythme si la vidéo ne se charge pas.
// 5. Échauffement : les virelangues de l'orateur, par phases, crayon entre les dents.
// 6. Chaque jour : trois mots de la liste, avec révision espacée ; et la vidéo du maître.
// 7. Durées calculées, séance ≤ 30 min, express ≤ 10 min.
(function () {
"use strict";
const V9 = window.V9, L = window.V16C, X = window.V12C;
const APP = "16.0"; V9.version = APP;
S.v16 = S.v16 || { audioOnly: true };
const inPack = c => !!(c && c.info && c.info.pack && c.info.pack.track);
const inSess = () => S.route === "seance" && inPack(S.cur) && !S.cur.bilan;
const today = () => Math.floor(Date.now() / 864e5);
const fr = t => esc(t).replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
const P15 = () => { const p = S.profile; p.v15 = p.v15 || { words: [], subj: [], facts: [], lvl: { mem: 8, nback: 2 }, hist: [] }; return p.v15; };
const chime = () => { try { beep(1, 784); setTimeout(() => beep(1, 1175), 140); } catch (e) { } };

// =====================================================================
// 1. UN SEUL CANAL SONORE
// =====================================================================
// Pendant la séance, les voix enregistrées (mp3) ne jouent plus jamais : tout passe par la voix du coach.
const _vplay16 = Voice.play.bind(Voice);
const MUTE = /^(c8?-|c-|ui:|br:|lab|labf|cap\d|d-)/;
Voice.play = function (id, rate, onend) {
  if (!id) return false;
  if (!inSess()) return _vplay16(id, rate, onend);
  if (MUTE.test(String(id))) return false;
  const t = V9.textOf ? V9.textOf(id) : null;
  if (!t) return false;
  try { this.stop(true); } catch (e) { }
  const me = { id, tts: true }; this.cur = me;
  TTS.speak(t, Math.min(1.05, rate || 1), () => { if (this.cur === me) { this.cur = null; if (onend) onend(); } });
  return true;
};
try { localStorage.setItem("vs1:voicemode", "tts"); } catch (e) { }
// Le bilan des 30 minutes de l'ancienne séance ne doit plus renvoyer au début
// (le gardien lit le temps écoulé : on le neutralise pendant le changement de carte, voir cardGo plus bas)

// =====================================================================
// 2. LA CAMÉRA, SEULEMENT QUAND ON FILME
// =====================================================================
// Au lancement de la séance, rien ne s'allume
const _ss16 = startSession;
startSession = async function () {
  const open = Studio.open; Studio.open = () => Promise.resolve(false);
  try { return await _ss16.apply(this, arguments); } finally { Studio.open = open; S.v16.audioOnly = true; }
};
// Hors prise filmée : micro seul
if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
  const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = function (c) { if (inSess() && S.v16.audioOnly && c && c.video) c = Object.assign({}, c, { video: false }); return gum(c); };
}
// La vignette caméra n'apparaît jamais pendant la séance (la scène d'enregistrement a sa propre image)
if (V9.Pip) { const P = V9.Pip, _show = P.show.bind(P), _paint = P.paint.bind(P); P.show = function () { if (inSess()) return this.hide(); return _show(); }; P.paint = function () { _paint(); if (this.el && inSess()) this.el.hidden = true; }; }
// En fin de séance ou en quittant : tout s'éteint
const _close16 = closeSession;
closeSession = async function () { try { Studio.shut(); } catch (e) { } return _close16.apply(this, arguments); };
window.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (!b) return; if (b.dataset.act === "quit" && inSess()) { try { Studio.shut(); } catch (_) { } } }, true);

// La scène de prise filmée : consigne visible, l'orateur décide quand il commence
const RS = V9.RecStage, _rsOpen16 = RS.open.bind(RS), _rsBtns16 = RS.drawBtns.bind(RS);
RS.open = async function (id, budget, title) {
  const ok = await _rsOpen16(id, budget, title);
  if (this.on && String(id).startsWith("v15") && V9.v15rs) {
    const inn = $("#v9-stage .rs-in"), x = V9.v15rs;
    if (inn && !inn.querySelector(".v16-rs")) {
      const d = document.createElement("div"); d.className = "v14-rs v16-rs";
      d.innerHTML = '<p class="v16-rs-now">Prêt ? Touchez <b>« Je commence »</b>, parlez face à la caméra, puis <b>« Terminer »</b>.</p>' + (x.subj ? '<p><b>Sujet</b> ' + esc(x.subj) + '</p>' : "") + (x.parts.length ? '<div class="v14-steps mini" style="grid-template-columns:repeat(' + Math.min(6, x.parts.length) + ',1fr)">' + x.parts.map((p, i) => '<span><b>' + (i + 1) + '</b>' + esc(p) + '</span>').join("") + '</div>' : "");
      inn.insertBefore(d, inn.querySelector("#rs-checks"));
    }
    this.drawBtns();
  }
  return ok;
};
RS.drawBtns = function () {
  if (String(this.id || "").startsWith("v15") && this.phase === "check") { const b = $("#rs-btns"); if (b) b.innerHTML = '<button class="btn wide big-act" data-act="v9-rec-go">● Je commence · ' + fmtSec(this.budget) + '</button><button class="btn ghost wide" data-act="v9-rec-cancel">Annuler</button>'; return; }
  if (String(this.id || "").startsWith("v15") && this.phase === "rec") { const n = $("#v9-stage .v16-rs-now"); if (n) n.innerHTML = "<b>● Parlez maintenant.</b> Touchez « Terminer » quand vous avez fini."; }
  return _rsBtns16();
};

// =====================================================================
// 3. LA RESPIRATION 4-4-8
// =====================================================================
if (X && X.C && X.C.souffle) X.C.souffle.how = "Suivez la vidéo : inspirez par le nez 4 secondes, bloquez 4 secondes, soufflez lentement 8 secondes.";
const Y = V9.YTM;
const _ystart = Y.start.bind(Y), _yfail = Y.fail.bind(Y), _ytick = Y.tick.bind(Y), _yfinish = Y.finish.bind(Y);
Y.start = function (k) { _ystart(k); this.t0 = performance.now(); };
// Si la vidéo ne vient pas, le guide prend le relais, au même rythme 4-4-8
Y.fail = function () { if (this.on && this.k === "souffle") return this.guide(); return _yfail(); };
Y.guide = function () {
  if (this.phase === "guide") return;
  this.failed = true; this.killPlayer(); this.phase = "guide"; this.gph = -1;
  const v = $("#v14-m-vid"); if (v) v.hidden = true;
  const st = $("#v14-m-step"); if (st) { st.hidden = false; st.className = "v14-m-step v16-breath"; st.innerHTML = '<div class="v16-circle" id="v16-c"><b id="v16-ph">Inspirez</b><span id="v16-n">4</span></div><p>Inspirez 4 · bloquez 4 · soufflez 8</p>'; }
  const h = $("#v14-m-hint"); if (h) h.textContent = "La vidéo ne se charge pas ici : même exercice, même rythme 4-4-8, avec le cercle.";
  TTS.speak("Suivez le cercle. Inspirez quatre secondes, bloquez quatre, soufflez huit.", 1);
};
Y.tick = function () {
  _ytick();
  if (!this.on) return;
  if (this.k === "souffle" && this.phase === "yt" && !this.playing && !this.failed && performance.now() - (this.t0 || 0) > 10000) this.guide();
  if (this.phase === "guide") {
    const t = this.acc % 16, ph = t < 4 ? 0 : t < 8 ? 1 : 2, end = ph === 0 ? 4 : ph === 1 ? 8 : 16;
    const n = $("#v16-n"), lab = $("#v16-ph"), c = $("#v16-c");
    if (n) n.textContent = Math.max(1, Math.ceil(end - t));
    if (ph !== this.gph) { this.gph = ph; if (lab) lab.textContent = ["Inspirez", "Bloquez", "Soufflez"][ph]; if (c) c.className = "v16-circle p" + ph; try { beep(1, [660, 520, 440][ph]); } catch (e) { } }
  }
};
// La vidéo du maître : regardée, c'est fait ; on enchaîne
Y.finish = function (ok) {
  if (this.k === "video" && inSess()) { this.close(); if (ok && S.cur) { R("video").opened = true; R("video").ran = true; saveSess(); render(); chime(); V9.Flow.after(2500); } return; }
  return _yfinish(ok);
};
const _yopts16 = Y.opts.bind(Y);
Y.opts = function (k) {
  const o = _yopts16(k);
  if (S.cur && S.cur.express && k === "souffle") { o.end = 96; o.total = 96; o.cap = "Respiration 4-4-8 · 6 cycles complets · 1 min 36"; }
  if (S.cur && S.cur.express && k === "visage") { o.total = 30; o.cap = "Massage du visage · 30 secondes"; }
  if (k === "video" && inSess()) { o.end = Math.min(o.end, 120); o.total = o.end; o.t = "Voir · la vidéo du maître"; }
  return o;
};

// =====================================================================
// 4. LES VIRELANGUES DE L'ORATEUR, AVEC LE CRAYON
// =====================================================================
const VV = L.VIRE;
VIRE10.splice(0, VIRE10.length, ...VV.map(v => v[0]));
const phaseOf = i => (VV[i] || [0, 1])[1];
forgeSegs = function (ids) {
  const out = [], sorted = ids.slice().sort((a, b) => phaseOf(a) - phaseOf(b) || a - b); let last = 0;
  sorted.forEach(i => {
    const t = VIRE10[i], ph = phaseOf(i), P = L.PHASES[ph], s = Math.max(4, syllEst(t));
    if (ph !== last) { last = ph; out.push({ kind: "ecoute", lab: t, txt: P.t + " · " + P.how + " · écoutez le modèle", aud: "x" + i, waitAud: true, sec: 10 }); }
    out.push({ kind: "dire", lab: t, txt: "✏️ Crayon entre les dents : 2 fois, puis 1 fois sans le crayon · " + VV[i][2], sec: clamp(Math.round(s * 0.7 + 6), 10, 30), tag: i });
  });
  return out;
};
const forgeIds = (c, n) => vireOfDay(c.info.pack.d).slice(0, n);
const forgeSec = ids => forgeSegs(ids).reduce((a, s) => a + (s.kind === "ecoute" ? 7 : s.sec + 2), 0);
const _cf16 = CARD.forge;
CARD.forge = function (c, info, cd) {
  let h = _cf16(c, info, cd); if (!inPack(c)) return h;
  const ids = forgeIds(c, cd.n).slice().sort((a, b) => phaseOf(a) - phaseOf(b) || a - b);
  let last = 0, k = 0, list = '<div class="v16-crayon">✏️ <b>Crayon entre les dents</b> · chaque phrase 3 fois : 2 avec le crayon, 1 sans</div><div class="v16-vire">';
  ids.forEach(i => { const ph = phaseOf(i); if (ph !== last) { last = ph; list += '<div class="v16-ph">' + fr(L.PHASES[ph].t) + '<small>' + fr(L.PHASES[ph].how) + '</small></div>'; } list += '<p><b>' + (++k) + '</b><span>' + fr(VIRE10[i]) + '<i>' + fr(VV[i][2]) + '</i></span></p>'; });
  list += '</div>';
  h = h.replace(/<ol class="vire-list">[\s\S]*?<\/ol>/, list).replace(/(data-act="forge8"[^>]*>)([^<]*)/, (m, a, t) => a + t.replace(/· \d+:\d\d/, "· " + fmtSec(forgeSec(ids))));
  return h;
};

// =====================================================================
// 5. LES MOTS DU JOUR : 3 mots nouveaux, révision espacée
// =====================================================================
const BOX = [1, 2, 4, 7, 15, 30];
function lex() { const P = P15(); P.lex = P.lex || { idx: 0, b: {} }; return P.lex; }
function motsDuJour(c) {
  const r = R("mots"); if (r.list) return r.list;
  const X0 = lex(), M = L.MOTS, list = [];
  for (let k = 0; k < 3; k++) { const w = M[(X0.idx + k) % M.length]; list.push({ m: w[0], def: w[1], ex: w[2] }); }
  r.list = list; saveSess(); return list;
}
V9.motsDuJour = motsDuJour;
function dueWords(c, n) { const X0 = lex(), t = today(), cur = new Set(motsDuJour(c).map(w => w.m)); return Object.entries(X0.b).filter(([m, v]) => v.due <= t && !cur.has(m)).sort((a, b) => a[1].due - b[1].due).slice(0, n).map(([m]) => { const w = L.MOTS.find(x => x[0] === m); return w ? { m: w[0], def: w[1], ex: w[2] } : null; }).filter(Boolean); }
function motsQuiz(c) {
  const r = R("mots"); if (r.q) return r.q;
  const items = dueWords(c, c.express ? 1 : 3).map(w => Object.assign({ rev: true }, w)).concat(motsDuJour(c)).slice(0, c.express ? 2 : 4);
  r.q = items.map((w, i) => { const others = L.MOTS.filter(x => x[0] !== w.m), o = pickN(others, 2, (c.n || 1) * 7 + i, 23).map(j => others[j][0]); const opts = [w.m, o[0], o[1]].sort((a, b) => seeded(c.n || 1, a.length * 3 + i) - seeded(c.n || 1, b.length * 5)); return { m: w.m, rev: !!w.rev, q: "Quel mot signifie : « " + w.def + " » ?", opts, ok: opts.indexOf(w.m) }; });
  saveSess(); return r.q;
}
function grade(m, good) { const X0 = lex(), v = X0.b[m] || { box: 0 }; v.box = good ? Math.min(BOX.length - 1, (v.box || 0) + 1) : 0; v.due = today() + BOX[v.box]; X0.b[m] = v; }
CARD.mots = function (c) {
  const r = R("mots"), list = motsDuJour(c), ph = r.ph || "learn";
  let h = '<div class="v15-head"><div class="v15-ic">📜</div><div class="v15-k">MOTS DU JOUR</div><h2 class="v15-t">' + list.map(w => fr(w.m)).join(" · ") + '</h2><p class="v15-l">Trois mots de votre liste. Puis on vérifie, avec les mots à revoir.</p><button class="v14-spk" data-act="v16-mots-say" aria-label="Réécouter">🔊</button></div>';
  if (ph === "learn") return h + '<ul class="v15-words">' + list.map((w, i) => '<li data-hl="mw' + i + '"><b>' + fr(w.m) + '</b><p>' + fr(w.def) + '</p><i>« ' + fr(w.ex) + ' »</i></li>').join("") + '</ul><button class="btn wide big-act2 v14-prim" data-keep="1" data-act="v16-mots-quiz">Je vérifie</button>';
  const Q = motsQuiz(c), A = r.a || [], done = A.filter(x => x !== undefined).length >= Q.length;
  h += '<div class="v15-quiz">' + Q.map((q, i) => { const a = A[i]; return '<div class="v15-q"><p><b>' + (i + 1) + '.</b> ' + (q.rev ? '<span class="v16-rev">Révision</span> ' : "") + fr(q.q) + '</p><div class="v15-opts">' + q.opts.map((o, j) => '<button class="' + (a === undefined ? "" : j === q.ok ? "good" : j === a ? "bad" : "dim") + '" data-act="v16-mots-ans" data-q="' + i + '" data-o="' + j + '"' + (a !== undefined ? " disabled" : "") + '>' + fr(o) + '</button>').join("") + '</div></div>'; }).join("") + '</div>';
  if (done) { const ok = A.filter((a, i) => a === Q[i].ok).length; h += '<div class="v12-done">✓ ' + ok + ' sur ' + Q.length + '<span>Les mots manqués reviendront demain ; les autres, plus tard.</span></div>'; }
  return h;
};
function motsDone(c) {
  const r = R("mots"); if (r.fin) return; r.fin = true;
  const X0 = lex(), P = P15();
  motsDuJour(c).forEach(w => { if (!X0.b[w.m]) grade(w.m, true); if (!P.words.some(x => x.m === w.m)) P.words.push({ m: w.m, def: w.def, ex: w.ex, n: c.n }); });
  X0.idx = (X0.idx + 3) % L.MOTS.length; saveProfile(); saveSess();
  setTimeout(() => { const s = S.cur; if (s && buildCards(s)[s.card || 0].k === "mots") V9.Flow.after(2500); }, 600);
}
// La vidéo du maître : une seule action, regarder
const _cv16 = CARD.video;
CARD.video = function (c, info) {
  if (!inPack(c)) return _cv16(c, info);
  const v = X.videoFor(WEEK.n, info.pack.d), r = R("video"), on = navigator.onLine !== false;
  let h = '<div class="v15-head"><div class="v15-ic">🎬</div><div class="v15-k">VOIR</div><h2 class="v15-t">' + fr(v.t) + '</h2><p class="v15-l">' + fr(v.who) + ' · 2 minutes · ' + fr(v.why) + '</p></div>';
  h += '<button class="v14-thumb" data-act="v14-yt" data-k="video" aria-label="Lancer la vidéo">' + (on ? '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">' : "") + '<span>▶</span></button><div class="v15-subj alt"><span>En regardant, cherchez</span><b>' + fr(v.q) + '</b></div>';
  return h + (r.opened ? '<div class="v12-done">✓ Vidéo vue.<span>Vous l’appliquerez dans les exercices qui suivent.</span></div>' : '<button class="btn wide big-act2 v14-prim" data-keep="1" data-act="v14-yt" data-k="video">▶ Regarder · 2 min</button>');
};

// =====================================================================
// 6. LA SÉANCE : ordre, durées calculées, une seule entrée sonore par carte
// =====================================================================
const _bc16 = buildCards;
buildCards = function (c) {
  let C = _bc16(c); if (!inPack(c)) return C;
  C = C.filter(x => x.k !== "studio");
  C.forEach(x => { x.auto = null; });
  const ex = !!c.express, iF = C.findIndex(x => x.k === "forge");
  if (iF >= 0) { const n = ex ? 3 : 10; C[iF].n = n; C[iF].sec = forgeSec(forgeIds(c, n)); C[iF].t = "La Forge · " + n + " virelangues"; }
  C.forEach(x => { if (x.k === "souffle") x.sec = ex ? 100 : 215; if (x.k === "visage") x.sec = ex ? 30 : 90; if (x.k === "meteo") x.sec = 15; if (x.k === "fin") x.sec = ex ? 40 : 90; });
  const iB = C.findIndex(x => x.k === "blk");
  const extra = [{ k: "mots", B: "D", act: 2, sec: ex ? 45 : 75, t: "Mots du jour" }];
  if (!ex) extra.push({ k: "video", B: "D", act: 2, sec: 130, t: "Voir · le maître" });
  if (iB >= 0) C.splice(iB, 0, ...extra); else C.splice(C.length - 1, 0, ...extra);
  // Le temps restant est partagé entre les blocs (5 à 6 minutes chacun)
  const blks = C.filter(x => x.k === "blk"), rest = C.filter(x => x.k !== "blk").reduce((a, x) => a + x.sec, 0), cap = ex ? 585 : 1790;
  const each = blks.length ? clamp(Math.floor((cap - rest) / blks.length), ex ? 240 : 300, 360) : 0;
  blks.forEach(x => { x.sec = each; });
  return C;
};
V9.budget16 = c => buildCards(c).reduce((a, x) => a + x.sec, 0);
// L'arrivée sur les nouvelles cartes : une seule phrase
const _cg16 = cardGo;
cardGo = function (i, auto = true) {
  const c0 = S.cur, sv = inPack(c0) ? [c0.elapsed, c0.resumeAt] : null;
  if (sv) { c0.elapsed = 0; c0.resumeAt = Date.now(); }
  try { _cg16(i, auto); } finally { if (sv && S.cur === c0) { c0.elapsed = sv[0]; c0.resumeAt = sv[1]; } }
  const c = S.cur; if (!inPack(c) || !auto) return;
  const cd = buildCards(c)[c.card || 0]; if (!cd) return;
  if (cd.k === "mots") setTimeout(() => { if (buildCards(S.cur)[S.cur.card || 0].k !== "mots" || (R("mots").ph || "learn") !== "learn") return; const w = motsDuJour(c); V9.coachSay16 && V9.coachSay16([{ text: "Les mots du jour." }].concat(w.map((x, i) => ({ text: x.m + ". " + x.def + " Par exemple : " + x.ex, id: "mw" + i }))).concat([{ text: "Touchez « Je vérifie »." }])); }, 450);
  if (cd.k === "video") setTimeout(() => { if (buildCards(S.cur)[S.cur.card || 0].k === "video" && !R("video").opened) TTS.speak("La vidéo du maître, deux minutes. Touchez Regarder.", 1); }, 450);
};
// Actions des nouvelles cartes
window.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, c = S.cur, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (a === "v16-mots-quiz") { stop(); try { Voice.stop(); } catch (_) { } R("mots").ph = "quiz"; saveSess(); render(); return; }
  if (a === "v16-mots-say") { stop(); const w = motsDuJour(c); V9.coachSay16 && V9.coachSay16(w.map((x, i) => ({ text: x.m + ". " + x.def + " Par exemple : " + x.ex, id: "mw" + i }))); return; }
  if (a === "v16-mots-ans") {
    stop(); const r = R("mots"), Q = motsQuiz(c), q = Number(b.dataset.q), o = Number(b.dataset.o); r.a = r.a || []; if (r.a[q] !== undefined) return;
    r.a[q] = o; const good = o === Q[q].ok; grade(Q[q].m, good); try { beep(1, good ? 1046 : 330); } catch (_) { }
    saveSess(); render(); if (r.a.filter(x => x !== undefined).length >= Q.length) motsDone(c);
  }
}, true);

// =====================================================================
// 7. L'ACCUEIL ET LA VERSION
// =====================================================================
const _h16 = viewHome;
viewHome = function () { return _h16().replace(/Version 1[3-5]\.0/, "Version " + APP).replace(/Chaque séance : échauffement[^<]*/, "Chaque séance : échauffement de 9 minutes (respiration 4-4-8, visage, 10 virelangues au crayon), 3 mots du jour, la vidéo du maître, trois blocs de 5 à 6 minutes, et un bilan de 90 secondes."); };
render();
})();
