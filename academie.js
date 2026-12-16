// ===== Le Verbe Souverain · Académie (v22) =====
// Une salle d'entraînement à la parole : la séance s'enchaîne seule, on parle, le coach évalue.
(function () {
"use strict";
const A = window.AC, VERSION = "22.2";
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SPEED = Number(window.__vsSpeed) || 1; // accélération réservée aux tests automatiques
const sleep = ms => new Promise(r => setTimeout(r, ms / SPEED));
const pick = (arr, seed) => arr[((seed % arr.length) + arr.length) % arr.length];
const IN_CLAUDE = !!window.claude;
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const daysBetween = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);

// ---------------------------------------------------------------- Mémoire du coach
const KEY = "vs22";
const DEF = { n: 0, hist: [], words: {}, vire: 1.4, vid: 0, used: [], voice: "buttery", dev: "", mirror: true };
let P;
try { P = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { P = Object.assign({}, DEF); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };

// ---------------------------------------------------------------- Services de Claude (artefact)
const C = { tts: null, dict: null, sample: null };
if (IN_CLAUDE && window.claude.use) {
  window.claude.use("tts").then(t => { C.tts = t; paintHome(); }).catch(() => { });
  window.claude.use("dictation").then(d => {
    C.dict = d; if (!d) return;
    try {
      d.onFinal(({ text }) => { if (text) { Ear.finals.push({ t: Date.now(), text }); Ear.heard = Date.now(); } });
      d.onPartial(({ text }) => { if (text) Ear.heard = Date.now(); });
      d.onState(({ state }) => { Ear.claudeState = state; if (state === "idle" && Ear.on) Ear.dropped = true; });
    } catch (e) { }
    paintHome();
  }).catch(() => { });
  window.claude.use("sample").then(s => { C.sample = s; }).catch(() => { });
}

// ---------------------------------------------------------------- Sons : bips, repères enregistrés, musique
let AC_ctx = null;
function unlockAudio() { try { AC_ctx = AC_ctx || new (window.AudioContext || window.webkitAudioContext)(); if (AC_ctx.state === "suspended") AC_ctx.resume(); } catch (e) { } }
function beep(f = 660, ms = 140, vol = 0.12) {
  try { unlockAudio(); const o = AC_ctx.createOscillator(), g = AC_ctx.createGain(); o.frequency.value = f; o.type = "sine"; g.gain.value = 0.0001; o.connect(g); g.connect(AC_ctx.destination); const t = AC_ctx.currentTime; g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000); o.start(t); o.stop(t + ms / 1000 + 0.05); } catch (e) { }
}
const chime = () => { beep(784, 160); setTimeout(() => beep(1046, 220), 170); };
function clip(name, vol = 1) {
  return new Promise(res => { try { const a = new Audio("a1/" + name + ".mp3"); a.volume = vol; const done = () => res(); a.onended = done; a.onerror = done; setTimeout(done, 4000); a.play().catch(done); } catch (e) { res(); } });
}

// ---------------------------------------------------------------- La voix du coach
const CLAUDE_VOICES = [["buttery", "Chaleureuse"], ["rounded", "Ronde"], ["airy", "Légère"], ["glassy", "Claire"]];
const Voice = {
  speaking: false,
  devVoices() { try { return speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); } catch (e) { return []; } },
  score(v) { let s = 0; if (/natural|neural|online/i.test(v.name)) s += 10; if (/google/i.test(v.name)) s += 6; if (/premium|enhanced|amélie|amelie|thomas|audrey|aurélie|denise|henri|vivienne|remy|eloise/i.test(v.name)) s += 4; if (!v.localService) s += 1; return s; },
  best() { const vs = this.devVoices(); if (!vs.length) return null; const chosen = vs.find(v => v.name === P.dev); return chosen || vs.slice().sort((a, b) => this.score(b) - this.score(a))[0]; },
  // Une voix de l'appareil est jugée naturelle si elle est neuronale, en ligne ou de qualité supérieure
  natural() { const v = this.best(); return !!v && this.score(v) >= 4; },
  ok() { return !!C.tts || this.natural(); },
  label() { if (C.tts) return "Voix Claude " + (CLAUDE_VOICES.find(v => v[0] === P.voice) || CLAUDE_VOICES[0])[1].toLowerCase(); const v = this.best(); return v ? v.name.replace(/Microsoft |Google /, "").replace(/ - .*| \(.*/, "") : "aucune"; },
  gen: 0,
  async say(text) {
    if (!text) return;
    this.speaking = true;
    try {
      for (let k = 0; k < 4; k++) {
        const g = this.gen;
        await this.once(text, g);
        if (g === this.gen || !R.paused) break;
        // Mise en pause pendant la phrase : on attend la reprise, puis on la redit
        while (R.paused) { check(); await sleep(100); }
      }
    } finally { this.speaking = false; }
  },
  async once(text, g) {
    if (C.tts) {
      if (Ear.on && Ear.mode === "claude") await Ear.stop();
      await guard(C.tts.speak(text, { voice: P.voice, rate: 0.93 }).catch(() => g === this.gen ? sleep(Math.min(6000, text.length * 55)) : null));
    } else if (this.natural()) {
      await guard(this.device(text, g));
    } else await guard(sleep(Math.min(5000, 900 + text.length * 45)));
  },
  device(text, g) {
    return new Promise(res => {
      try {
        speechSynthesis.cancel();
        const parts = String(text).match(/[^.!?;:]+[.!?;:]*/g) || [text];
        const v = this.best(); let i = 0;
        const next = () => { if (i >= parts.length || g !== this.gen) return res(); const u = new SpeechSynthesisUtterance(parts[i++].trim()); u.lang = "fr-FR"; if (v) u.voice = v; u.rate = 0.95; u.onend = next; u.onerror = next; speechSynthesis.speak(u); };
        next(); setTimeout(res, 4000 + text.length * 90);
      } catch (e) { res(); }
    });
  },
  stop() { this.gen++; try { if (C.tts) C.tts.stop(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
};
try { speechSynthesis.onvoiceschanged = () => paintHome(); } catch (e) { }

// ---------------------------------------------------------------- L'oreille : dictée Claude ou reconnaissance du navigateur
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const Ear = {
  on: false, finals: [], heard: 0, dropped: false, rec: null, err: "",
  get mode() { return C.dict ? "claude" : (SR && !IN_CLAUDE ? "web" : "none"); },
  get needsTap() { return this.mode === "claude"; },
  // Doit être appelé directement dans un clic pour la dictée Claude
  start() {
    this.dropped = false; this.err = ""; this.on = true;
    if (this.mode === "claude") { try { C.dict.start().catch(e => { this.err = (e && e.code) || "refus"; this.on = false; }); } catch (e) { this.err = "refus"; this.on = false; } return; }
    if (this.mode === "web") {
      try {
        const r = new SR(); r.lang = "fr-FR"; r.continuous = true; r.interimResults = true;
        r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; this.heard = Date.now(); if (x.isFinal) this.finals.push({ t: Date.now(), text: x[0].transcript }); } };
        r.onerror = e => { if (e.error === "not-allowed" || e.error === "service-not-allowed") { this.err = "micro"; this.on = false; } };
        r.onend = () => { if (this.on && this.rec === r) { try { r.start(); } catch (e) { } } };
        this.rec = r; r.start();
      } catch (e) { this.err = "micro"; this.on = false; }
    }
  },
  async stop() {
    if (!this.on) return; this.on = false;
    if (this.mode === "claude") { try { await Promise.race([C.dict.stop(), sleep(2500)]); } catch (e) { } }
    else if (this.rec) { const r = this.rec; this.rec = null; try { r.stop(); } catch (e) { } await sleep(500); }
  },
  since(t0) { return this.finals.filter(f => f.t >= t0).map(f => f.text).join(" ").replace(/\s+/g, " ").trim(); }
};

// ---------------------------------------------------------------- Déroulé : pause, passer, quitter
const R = { paused: false, skip: false, quit: false, running: false };
class Skip extends Error { }
class Quit extends Error { }
function check() { if (R.quit) throw new Quit(); if (R.skip) { R.skip = false; throw new Skip(); } }
async function wait(ms, tick) {
  let t = 0;
  while (t < ms) { check(); await sleep(100); if (!R.paused) { t += 100; if (tick) tick(t); } }
}
// Toute attente longue (voix, analyse) reste interruptible
async function guard(p) {
  let done = false, val, err;
  p.then(v => { done = true; val = v; }, e => { done = true; err = e; });
  while (!done) { if (R.quit || R.skip) { Voice.stop(); check(); } await sleep(80); }
  if (err) throw err; return val;
}
async function item(fn) { try { return await fn(); } catch (e) { if (e instanceof Skip) { Voice.stop(); await Ear.stop(); return null; } throw e; } }

// ---------------------------------------------------------------- Mesures sur la transcription
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9' -]/g, " ").replace(/\s+/g, " ").trim();
const TICS = ["euh", "heu", "hum", "ben", "bah", "en fait", "du coup", "voila", "genre", "tu vois", "quoi"];
const CONCL = ["en conclusion", "pour conclure", "en somme", "c'est pourquoi", "voila pourquoi", "en definitive", "je demande", "je vous demande", "je propose"];
function measure(text, sec) {
  const n = norm(text), words = n ? n.split(" ").length : 0;
  const tics = TICS.reduce((a, t) => a + (n.match(new RegExp("(^| )" + t + "( |$)", "g")) || []).length, 0);
  const conns = A.conn.filter(c => n.includes(norm(c.c))).map(c => c.c);
  return { words, sec, wpm: sec > 5 ? Math.round(words / sec * 60) : 0, tics, conns: [...new Set(conns)], concl: CONCL.some(c => n.includes(c)) };
}
const usedWord = (text, w) => { const n = norm(text), m = norm(w); if (!m) return false; const stem = m.length > 6 ? m.slice(0, m.length - 2) : m; return n.includes(stem); };

// ---------------------------------------------------------------- Le coach : quatre points, jamais plus
const HAB = {
  tics: "Demain : remplacer chaque « euh » par un silence.",
  structure: "Demain : annoncer votre plan dès la première phrase.",
  conclusion: "Demain : finir chaque prise sur une phrase forte, puis silence.",
  connecteurs: "Demain : trois connecteurs différents dans chaque prise.",
  debit: "Demain : ralentir, une idée par respiration.",
  longueur: "Demain : tenir le temps imparti jusqu'au bout.",
  precision: "Demain : un chiffre ou un nom concret dans chaque réponse.",
  voix: "Demain : poser la voix et finir les phrases vers le bas."
};
function habits() { const c = {}; P.hist.slice(-5).forEach(h => (h.hab || []).forEach(k => c[k] = (c[k] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(x => x[0]); }

function localCoach(t) {
  const m = t.m, target = t.sec || 60;
  const out = { force: "", faiblesse: "", correction: t.model || "", defi: t.retry || "Recommencez, plus net.", note: 5, habitude: "" };
  if (!m.words) return { force: "Vous avez tenu le temps de parole.", faiblesse: "Je n'ai rien pu entendre : le micro ne m'a rien transmis.", correction: t.model || "", defi: "Rapprochez-vous du micro et recommencez.", note: 0, habitude: "voix", silent: true };
  const ratio = m.sec / target, wpm = m.wpm;
  const forces = [], fails = [];
  if (m.tics === 0 && m.words > 30) forces.push("Aucun tic de langage : la parole est nette."); else if (m.tics > 2) fails.push(["tics", m.tics + " tics de langage : chaque « euh » affaiblit l'autorité."]);
  if (m.conns.length >= 2) forces.push("Vos idées sont reliées : " + m.conns.slice(0, 3).map(c => "« " + c + " »").join(", ") + "."); else fails.push(["connecteurs", "Les idées s'enchaînent sans lien logique visible."]);
  if (wpm >= 110 && wpm <= 165) forces.push("Débit maîtrisé, facile à suivre."); else if (wpm > 175) fails.push(["debit", "Débit trop rapide : l'auditoire décroche."]); else if (wpm && wpm < 90) fails.push(["debit", "Débit lent et haché : l'énergie retombe."]);
  if (ratio < 0.55) fails.push(["longueur", "Prise trop courte : le temps disponible n'est pas exploité."]);
  if (t.method && !m.concl) fails.push(["conclusion", "Pas de conclusion nette : la fin s'éteint."]); else if (m.concl) forces.push("Une vraie conclusion, qui ferme le propos.");
  if (t.word && !usedWord(t.text, t.word)) fails.unshift(["precision", "Le mot « " + t.word + " » n'a pas été placé."]);
  if (t.connector && !norm(t.text).includes(norm(t.connector).split("…")[0].split(" ... ")[0].trim())) fails.unshift(["connecteurs", "Le connecteur « " + t.connector + " » n'a pas été entendu."]);
  out.force = forces[0] || (m.words > 40 ? "Vous êtes allé au bout sans vous arrêter." : "Vous avez osé vous lancer.");
  const f = fails[0] || ["structure", "Rendez la structure audible : annoncez vos parties."];
  out.faiblesse = f[1]; out.habitude = f[0];
  out.note = Math.max(2, Math.min(9, 5 + forces.length - fails.length + (ratio >= 0.8 ? 1 : 0)));
  return out;
}

async function aiCoach(t) {
  if (!C.sample) return null;
  const hab = habits().slice(0, 2);
  const prompt = [
    "Tu es un coach d'élite en prise de parole, exigeant et bienveillant. Ton apprenant : Fidèle, professionnel de l'humanitaire et du développement en Afrique de l'Ouest (genre, sécurité alimentaire, gouvernance), qui vise une éloquence d'excellence en français.",
    "Exercice : " + t.consigne,
    t.method ? "Structure attendue : " + t.method : "",
    t.word ? "Mot à placer : « " + t.word + " »." : "",
    t.connector ? "Connecteur à employer : « " + t.connector + " »." : "",
    t.expected ? "Contenu attendu : " + t.expected : "",
    "Durée prévue : " + (t.sec || 60) + " s. Durée parlée : " + Math.round(t.m.sec) + " s. Mots : " + t.m.words + ". Débit : " + t.m.wpm + " mots/min.",
    hab.length ? "Habitudes récurrentes à surveiller : " + hab.join(", ") + "." : "",
    "Transcription automatique (elle peut contenir des erreurs de reconnaissance et omettre les « euh » : ne juge ni l'orthographe ni la ponctuation) :",
    "« " + (t.text || "(rien entendu)") + " »",
    "Réponds en JSON strict, en français, phrases courtes (15 mots maximum chacune), sans tiret long :",
    '{"force":"un point fort précis, cité de la prise","faiblesse":"le défaut le plus coûteux, précis","correction":"la phrase exacte qu\'il aurait dû dire, à la première personne, prête à redire (40 mots maximum)","defi":"la consigne de reprise immédiate, 15 mots maximum","note":0-10,"habitude":"tics|structure|conclusion|connecteurs|debit|longueur|precision|voix"}',
    "Aucun compliment vague. Si rien n'a été dit, note 0 et demande de recommencer."
  ].filter(Boolean).join("\n");
  try {
    const r = await guard(Promise.race([C.sample.json(prompt, { modelTier: "default", cache: false }), sleep(25000).then(() => null)]));
    if (r && r.force && r.correction) return { force: String(r.force), faiblesse: String(r.faiblesse || ""), correction: String(r.correction), defi: String(r.defi || t.retry || "Recommencez."), note: Math.max(0, Math.min(10, Number(r.note) || 0)), habitude: HAB[r.habitude] ? r.habitude : "", ai: true };
  } catch (e) { if (e instanceof Skip || e instanceof Quit) throw e; }
  return null;
}
async function coach(t) {
  t.m = measure(t.text, t.spoke);
  let fb = null;
  if (t.m.words) { screen({ cls: "think", kick: "Le coach", big: "J'écoute votre prise…", ring: false }); fb = await aiCoach(t); }
  fb = fb || localCoach(t);
  S.notes.push(fb.note); if (fb.habitude) S.hab.push(fb.habitude);
  return fb;
}

// ---------------------------------------------------------------- Interface : un écran, une action
const stage = () => $("#stage");
function screen(o) {
  const el = stage(); if (!el) return;
  el.className = "stage " + (o.cls || "");
  el.innerHTML =
    (o.kick ? '<div class="kick">' + esc(o.kick) + '</div>' : "") +
    (o.ring !== false && o.ring ? '<div class="ring"><svg viewBox="0 0 120 120"><circle class="rb" cx="60" cy="60" r="54"/><circle class="rf" id="rf" cx="60" cy="60" r="54"/></svg><div class="rt" id="rt">' + esc(o.ring) + '</div></div>' : "") +
    (o.big ? '<div class="big' + (o.bigCls ? " " + o.bigCls : "") + '">' + o.big + '</div>' : "") +
    (o.line ? '<div class="line">' + o.line + '</div>' : "") +
    (o.html || "") +
    (o.btn ? '<button class="go" id="go">' + o.btn + '</button>' : "");
}
function ring(frac, label) { const f = $("#rf"), t = $("#rt"); if (f) f.style.strokeDashoffset = String(339.3 * (1 - Math.max(0, Math.min(1, frac)))); if (t && label != null) t.textContent = label; }
function topbar() {
  const t = $("#top"); if (!t || !S.plan) return;
  const i = S.block, left = Math.max(1, Math.round(S.plan.slice(i).reduce((a, b) => a + b.min, 0) - (S.inBlock || 0))), fini = i >= S.plan.length;
  t.innerHTML = '<div class="segs">' + S.plan.map((b, k) => '<i class="' + (k < i ? "d" : k === i ? "on" : "") + '" title="' + esc(b.t) + '"></i>').join("") + '</div><div class="tl"><b>' + esc(S.plan[i] ? S.plan[i].t : "Bilan") + '</b><span>' + (fini ? "terminé" : "reste " + left + " min") + '</span></div>';
}

// Un tour de parole : le coach écoute, l'apprenant parle
async function speakTurn({ sec, kick, big, line, bigCls, html: extra = "", silenceEnd }) {
  const sil = silenceEnd || (sec >= 60 ? 9000 : 6500);
  check();
  const mode = Ear.mode;
  const html = extra + '<div class="mic' + (mode === "none" ? " off" : "") + '" id="mic"><i></i><i></i><i></i></div>';
  if (mode === "claude") {
    screen({ kick, big, line, bigCls, ring: Math.round(sec) + " s", html, btn: "🎙 Je parle" });
    await guardTap(() => Ear.start());
    if (Ear.err) { screen({ kick: "Micro", big: "Le micro n'a pas démarré.", line: "Autorisez la dictée quand le navigateur le demande, puis touchez à nouveau.", btn: "🎙 Réessayer" }); await guardTap(() => Ear.start()); }
  } else {
    screen({ kick, big, line, bigCls, ring: Math.round(sec) + " s", html });
    if (mode === "web") Ear.start();
  }
  const go = $("#go"); if (go) go.remove();
  const fin = document.createElement("button"); fin.className = "go ghost"; fin.id = "fin"; fin.textContent = "J'ai fini"; stage().appendChild(fin);
  let done = false; fin.onclick = () => { done = true; };
  const t0 = Date.now(); beep(880, 120);
  let el = 0, warned = false;
  try {
    while (el < sec * 1000 && !done) {
      check(); await sleep(100); if (R.paused) continue; el += 100;
      ring(1 - el / (sec * 1000), Math.ceil(sec - el / 1000) + " s");
      const mic = $("#mic"); if (mic) mic.classList.toggle("live", Date.now() - Ear.heard < 900);
      if (Ear.heard > t0 && el > sec * 500 && Date.now() - Ear.heard > sil) break;
      if (Ear.err === "micro" && !warned) { warned = true; const w = document.createElement("div"); w.className = "line small"; w.textContent = "Micro refusé. " + permHelp("Micro"); stage().appendChild(w); }
      if (Ear.dropped && mode === "claude") { Ear.dropped = false; Ear.on = false; }
    }
  } finally { await Ear.stop(); }
  beep(520, 140);
  const spoke = Math.min(sec, el / 1000), text = Ear.since(t0);
  if (text) S.spoke += spoke;
  return { text, spoke };
}
async function guardTap(onTap) {
  let key = null;
  try {
    await guard(new Promise(res => {
      const b = $("#go"); if (!b) return res();
      let fired = false;
      const fire = () => { if (fired) return; fired = true; document.removeEventListener("keydown", key); onTap && onTap(); res(); };
      key = e => { if ((e.code === "Space" || e.code === "Enter") && !e.repeat) { e.preventDefault(); fire(); } };
      b.onclick = fire; document.addEventListener("keydown", key);
    }));
  } finally { if (key) document.removeEventListener("keydown", key); }
}

// Le retour du coach : force, faiblesse, correction, défi
function fbHtml(fb, label) {
  return '<div class="fb">' +
    '<div class="r ok"><b>✓</b><span>' + esc(fb.force) + '</span></div>' +
    '<div class="r ko"><b>△</b><span>' + esc(fb.faiblesse) + '</span></div>' +
    (fb.correction ? '<div class="r fix"><b>✎</b><span><em>' + esc(label || "Dites plutôt") + ' :</em> « ' + esc(fb.correction) + ' »</span></div>' : "") +
    '<div class="r re"><b>↻</b><span>' + esc(fb.defi) + '</span></div>' +
    '</div>';
}
async function showFeedback(fb, kick, opts = {}) {
  screen({ kick: kick || "Le coach", html: fbHtml(fb, opts.label) + (fb.note != null && !fb.silent ? '<div class="note">' + fb.note + '<small>/10</small></div>' : "") });
  await Voice.say(fb.force + " " + fb.faiblesse);
  if (fb.correction) await Voice.say((opts.label || "Dites plutôt") + " : " + fb.correction);
  if (!opts.noDefi) await Voice.say(fb.defi);
  await wait(3000);
}

// ---------------------------------------------------------------- Écran allumé pendant la séance
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && "wakeLock" in navigator && !document.hidden) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); }
    else if (!on && wakeLock) { const w = wakeLock; wakeLock = null; await w.release(); }
  } catch (e) { wakeLock = null; }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && R.running) keepAwake(true); });

// ---------------------------------------------------------------- La séance
const S = {};
function newSession(express) {
  const dow = new Date().getDay();
  Object.assign(S, { express, block: 0, inBlock: 0, spoke: 0, start: Date.now(), notes: [], hab: [], log: [], vireAcc: [], wordsUsed: 0, wordsTried: 0, connUsed: 0, todayWords: [], todayConn: null, best: null, firstNote: null, lastNote: null, day: A.plan[dow] });
  S.plan = express
    ? [{ k: "check", t: "Vérification", min: 0.7 }, { k: "souffle", t: "Souffle", min: 2 }, { k: "vire", t: "Virelangues", min: 5.5 }, { k: "mots", t: "Mots", min: 2.3 }, { k: "conn", t: "Connecteurs", min: 2.7 }, { k: "prise", t: "Prise", min: 5 }]
    : [{ k: "check", t: "Vérification", min: 1 }, { k: "souffle", t: "Souffle", min: 4.5 }, { k: "vire", t: "Virelangues", min: 13 }, { k: "video", t: "Vidéo", min: 7.5 }, { k: "mots", t: "Mots", min: 5 }, { k: "conn", t: "Connecteurs", min: 5 }, { k: "prise", t: "Prise", min: 7 }];
}
async function run(express) {
  newSession(express); R.paused = R.skip = R.quit = false; R.running = true; keepAwake(true);
  document.body.classList.add("in");
  $("#app").innerHTML = '<header id="top"></header><main id="stage" class="stage"></main><footer id="ctl"><button id="b-pause">⏸ Pause</button><button id="b-skip">Passer ›</button><button id="b-quit" class="q">✕</button></footer>';
  $("#b-pause").onclick = () => { R.paused = !R.paused; $("#b-pause").textContent = R.paused ? "▶ Reprendre" : "⏸ Pause"; if (R.paused) Voice.stop(); document.body.classList.toggle("paused", R.paused); };
  $("#b-skip").onclick = () => { R.skip = true; };
  let armed = false; $("#b-quit").onclick = () => { if (!armed) { armed = true; $("#b-quit").textContent = "Quitter ?"; setTimeout(() => { armed = false; const q = $("#b-quit"); if (q) q.textContent = "✕"; }, 2500); return; } R.quit = true; };
  const BLOCKS = { check: bCheck, souffle: bSouffle, vire: bVire, video: bVideo, mots: bMots, conn: bConn, prise: bPrise };
  try {
    for (S.block = 0; S.block < S.plan.length; S.block++) {
      topbar(); S.inBlock = 0;
      try { if (S.block >= 2) await interlude(S.plan[S.block].k); await BLOCKS[S.plan[S.block].k](); } catch (e) { if (e instanceof Skip) { Voice.stop(); await Ear.stop(); continue; } throw e; }
      chime();
    }
    S.block = S.plan.length; topbar();
    await bBilan();
  } catch (e) {
    if (!(e instanceof Quit)) { console.error(e); }
  } finally {
    Voice.stop(); await Ear.stop(); R.running = false; keepAwake(false); document.body.classList.remove("in", "paused"); stopMirror();
    if (R.quit) home();
  }
}

// Transition : on souffle, on dit où l'on va et pourquoi, sans se presser
async function interlude(k) {
  const ou = S.day.ou.toLowerCase();
  const T = {
    vire: ["Articuler", "Une bouche précise rend la pensée claire."],
    video: ["Observer", "Regarder un maître, puis l'imiter aussitôt."],
    mots: ["Les mots justes", "Des mots précis pour : " + ou + "."],
    conn: ["Relier", "Enchaîner vos idées sans perdre le fil."],
    prise: ["Tout rassembler", ou.charAt(0).toUpperCase() + ou.slice(1) + "."]
  }[k];
  if (!T) return;
  screen({ cls: "night", kick: "Respirez", big: T[0], line: esc(T[1]) });
  clip("c-in", 0.7); await wait(4000);
  clip("c-out", 0.7); await wait(6000);
  await Voice.say(T[0] + ". " + T[1]);
  await wait(1500);
}

function permHelp(kind) {
  const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent), app = window.matchMedia && matchMedia("(display-mode: standalone)").matches;
  if (/iPhone|iPad/i.test(navigator.userAgent)) return "Réglages › Safari › " + kind + " : Autoriser.";
  if (mobile) return "Chrome › Paramètres › Paramètres des sites › " + kind + " : autoriser ce site.";
  if (app) return "Menu ⋯ de l'application › Autorisations du site › " + kind + " : Autoriser.";
  return "Cadenas à gauche de l'adresse › " + kind + " : Autoriser.";
}

// 0. Vérification : on parle tout de suite, et chaque appareil est confirmé
async function bCheck() {
  const rows = [];
  const paint = (extra) => screen({ kick: "Vérification", big: "Bonjour Fidèle.", html: '<ul class="chk">' + rows.map(r => '<li class="' + r[1] + '"><b>' + (r[1] === "ok" ? "✓" : r[1] === "ko" ? "✕" : "…") + '</b>' + esc(r[0]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : "") + '</li>').join("") + '</ul>' + (extra || "") });
  rows.push(["Voix du coach", Voice.ok() ? "ok" : "ko", Voice.ok() ? Voice.label() : "Voix naturelle absente : les consignes s'affichent en grand."]);
  // Caméra et micro (application installée)
  if (!IN_CLAUDE && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    rows.push(["Micro", "wait"]); rows.push(["Caméra", "wait"]); paint();
    try { const s = await guard(navigator.mediaDevices.getUserMedia({ audio: true })); const lv = await level(s, 900); s.getTracks().forEach(t => t.stop()); rows[1] = ["Micro", "ok", lv > 0.002 ? "le son arrive" : "branché"]; }
    catch (e) { rows[1] = ["Micro", "ko", permHelp("Micro")]; }
    try { const v = await guard(navigator.mediaDevices.getUserMedia({ video: true })); const ok = await camFrame(v); v.getTracks().forEach(t => t.stop()); rows[2] = ["Caméra", ok ? "ok" : "ko", ok ? "image reçue" : "Aucune image : fermez les autres logiciels qui utilisent la caméra."]; S.cam = ok; }
    catch (e) { rows[2] = ["Caméra", "ko", permHelp("Caméra")]; S.cam = false; }
    paint();
  }
  const ear = Ear.mode;
  if (ear === "none") {
    rows.push(["Écoute", "ko", IN_CLAUDE ? "La dictée n'est pas proposée ici. Ouvrez l'application installée." : "Ouvrez l'application dans Chrome ou Edge pour que le coach vous entende."]);
    paint('<p class="line">Sans écoute, le coach ne peut pas évaluer. La séance reste guidée.</p><button class="go" id="go">Continuer</button>');
    await guardTap(); return filDuJour();
  }
  rows.push(["Écoute", "wait"]); paint();
  await Voice.say("Bonjour Fidèle. Dites simplement : je suis prêt.");
  const r = await speakTurn({ sec: 7, kick: "Vérification", big: "Dites : « Je suis prêt. »", silenceEnd: 1600 });
  const ok = r.text.length > 2;
  rows[rows.length - 1] = ["Écoute", ok ? "ok" : "ko", ok ? "« " + r.text.slice(0, 40) + " »" : "Je n'ai rien entendu. Vérifiez que le micro choisi est le bon."];
  S.earOk = ok; S.spoke -= r.spoke;
  paint(ok ? "" : '<button class="go" id="go">Continuer quand même</button>');
  if (ok) { await Voice.say("Je vous entends parfaitement."); await wait(600); }
  else { await Voice.say("Je ne vous entends pas encore. Vérifiez le micro, puis continuez."); await guardTap(); }
  await filDuJour();
}
async function filDuJour() {
  screen({ kick: "Le fil du jour", big: esc(S.day.ou), line: "Chaque exercice y prépare." });
  await Voice.say("Le fil du jour : " + S.day.ou + ". Chaque exercice vous y prépare. Prenons notre temps.");
  await wait(1500);
}
function level(stream, ms) {
  return new Promise(res => { try { unlockAudio(); const src = AC_ctx.createMediaStreamSource(stream), an = AC_ctx.createAnalyser(); an.fftSize = 512; src.connect(an); const d = new Float32Array(an.fftSize); let mx = 0; const t0 = Date.now(); const loop = () => { an.getFloatTimeDomainData(d); for (const x of d) mx = Math.max(mx, Math.abs(x)); if (Date.now() - t0 < ms) requestAnimationFrame(loop); else { src.disconnect(); res(mx); } }; loop(); } catch (e) { res(0); } });
}
function camFrame(stream) {
  return new Promise(res => { const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.srcObject = stream; v.onloadeddata = () => res(v.videoWidth > 0); v.play().catch(() => { }); setTimeout(() => res(v.videoWidth > 0), 2500); });
}

// 1. Le souffle : les yeux fermés, la voix et la musique guident tout
async function bSouffle() {
  const cycles = S.express ? 5 : 12;
  screen({ cls: "night", kick: "Souffle 4-4-8", big: "Fermez les yeux.", line: "Laissez-vous guider par la voix." });
  await Voice.say("Installez-vous. Fermez les yeux. Je compte pour vous. Inspirez sur quatre, bloquez sur quatre, soufflez lentement sur huit.");
  screen({ cls: "night", html: '<div class="breath" id="br"><div class="orb"></div><div class="ph" id="ph">Inspirez</div></div>' });
  let music = null;
  try { music = new Audio("audio/souffle.mp3"); music.volume = 0.55; await music.play(); } catch (e) { music = null; }
  try {
    for (let c = 0; c < cycles; c++) {
      for (const [ph, cue, ms] of [["Inspirez", "c-in", 4000], ["Bloquez", "c-hold", 4000], ["Soufflez", "c-out", 8000]]) {
        const p = $("#ph"), br = $("#br"); if (p) p.textContent = ph; if (br) br.className = "breath " + cue;
        if (c < 3 || ph !== "Bloquez") clip(cue, 0.9); else beep(392, 90, 0.05);
        if (music && R.paused) music.pause(); else if (music && music.paused && !R.paused) music.play().catch(() => { });
        await wait(ms);
      }
    }
  } finally { if (music) { const m = music; let v = m.volume; const f = setInterval(() => { v -= 0.05; if (v <= 0) { clearInterval(f); m.pause(); } else m.volume = v; }, 120); } }
  await clip("c-breathDone");
  await Voice.say("Ouvrez doucement les yeux. Votre voix est prête. Place à l'articulation.");
}

// 2. Les virelangues : dix, trois fois chacun, vingt secondes, sans toucher l'écran
function vireOrder(n) {
  const lvl = P.vire, recent = new Set(P.used.slice(-12));
  const pool = A.vire.slice().sort((a, b) => Math.abs(a.n - lvl) - Math.abs(b.n - lvl) + (recent.has(a.t) ? 1.5 : 0) - (recent.has(b.t) ? 1.5 : 0));
  return pool.slice(0, n).sort((a, b) => a.n - b.n);
}
function accuracy(text, model) {
  if (!norm(text)) return null;
  const want = [...new Set(norm(model).split(" ").filter(w => w.length > 2))], got = new Set(norm(text).split(" "));
  if (!want.length || !got.size) return null;
  const hit = want.filter(w => got.has(w) || [...got].some(g => g.length > 3 && (g.startsWith(w.slice(0, 4)) && w.startsWith(g.slice(0, 4)))));
  return { acc: hit.length / want.length, miss: want.filter(w => !hit.includes(w)) };
}
async function bVire() {
  const N = S.express ? 4 : 10, REPS = 3, SEC = 20, list = vireOrder(N);
  const cont = Ear.mode === "claude"; // la dictée Claude écoute en continu : un seul toucher pour tout le bloc
  screen({ kick: "Virelangues", big: N + " virelangues, trois fois chacun.", line: "Articulez fort. La séance avance seule." });
  await Voice.say(N + " virelangues. Trois fois chacun, vingt secondes par passage. Lentement, puis plus vite. Je passe seul au suivant.");
  if (cont) { screen({ kick: "Virelangues", big: "Touchez pour que je vous écoute.", line: "Ensuite, vous ne touchez plus rien.", btn: "🎙 Commencer" }); await guardTap(() => Ear.start()); }
  try {
    for (let i = 0; i < list.length; i++) {
      const v = list[i];
      await item(async () => {
        S.inBlock = i * (REPS * SEC + 18) / 60; topbar();
        screen({ kick: "Virelangue " + (i + 1) + " / " + N + " · " + v.k, big: esc(v.t), bigCls: "vire", html: '<div class="reps">' + [1, 2, 3].map(r => '<i id="rp' + r + '"></i>').join("") + '</div>', ring: SEC + " s" });
        if (!cont) { await Voice.say(v.t); await wait(1500); }
        else { const ln = document.createElement("div"); ln.className = "line small"; ln.textContent = "Lisez-le une fois dans votre tête."; stage().appendChild(ln); await wait(5000); ln.remove(); }
        const t0 = Date.now();
        for (let r = 1; r <= REPS; r++) {
          const d = $("#rp" + r); if (d) d.className = "on";
          beep(r === 1 ? 740 : 880, 110);
          if (!cont && Ear.mode === "web") Ear.start();
          await wait(SEC * 1000, t => ring(1 - t / (SEC * 1000), Math.ceil(SEC - t / 1000) + " s"));
          if (!cont) await Ear.stop();
          if (d) d.className = "d";
          if (r < REPS) { ring(1, "souffle"); await wait(4000); }
          if (cont && Ear.dropped) { Ear.dropped = false; Ear.on = false; }
        }
        const a = accuracy(Ear.since(t0), v.t);
        if (a) { S.vireAcc.push(a.acc); S.spoke += REPS * SEC; }
        if (a) {
          const msg = a.acc >= 0.8 ? "Net. Bravo." : a.acc >= 0.5 ? "Presque. Mordez « " + a.miss.slice(0, 2).join(" », « ") + " »." : "Ralentissez : syllabe par syllabe.";
          const ln = document.createElement("div"); ln.className = "line flash"; ln.textContent = msg; stage().appendChild(ln);
          if (!cont) await Voice.say(msg); await wait(cont ? 2500 : 1200);
        } else await wait(400);
        P.used.push(v.t); P.used = P.used.slice(-30);
      });
      if (cont && !Ear.on && i < list.length - 1 && !R.quit) {
        screen({ kick: "Virelangues", big: "L'écoute s'est arrêtée.", line: "Touchez pour reprendre.", btn: "🎙 Reprendre" }); await guardTap(() => Ear.start());
      }
    }
  } finally { if (cont) await Ear.stop(); }
  // Difficulté adaptée à la précision mesurée
  if (S.vireAcc.length) { const m = S.vireAcc.reduce((a, b) => a + b, 0) / S.vireAcc.length; P.vire = Math.max(1, Math.min(4, P.vire + (m >= 0.75 ? 0.4 : m < 0.45 ? -0.4 : 0.1))); }
  else P.vire = Math.min(4, P.vire + 0.15);
  P.vire = Math.round(P.vire * 10) / 10;
  save();
}

// 3. La vidéo : observer, dire, comprendre, appliquer
async function bVideo() {
  const v = A.videos[P.vid % A.videos.length];
  screen({ kick: "Vidéo · " + v.who, big: "Votre mission :", line: "<b>" + esc(v.mission) + "</b>" });
  await Voice.say("Vidéo du jour. Votre mission : " + v.mission);
  const url = "https://www.youtube.com/watch?v=" + v.id;
  if (IN_CLAUDE) {
    screen({ kick: "Vidéo · " + v.t, big: esc(v.mission), html: '<a class="go" id="yt" href="' + url + '" target="_blank" rel="noopener">▶ Ouvrir la vidéo</a><p class="line small">Regardez ' + Math.round(v.sec / 60) + ' minutes, puis revenez : je reprends seul.</p><button class="go ghost" id="go">J\'ai regardé</button>' });
    await guard(new Promise(res => {
      let leftAt = 0;
      const vis = () => { if (document.hidden) leftAt = Date.now(); else if (leftAt && Date.now() - leftAt > 30000) fin(); };
      const fin = () => { document.removeEventListener("visibilitychange", vis); res(); };
      document.addEventListener("visibilitychange", vis);
      $("#go").onclick = fin;
    }));
  } else {
    screen({ kick: "Vidéo · " + v.t, html: '<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&end=' + v.sec + '" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="' + esc(v.t) + '"></iframe></div><p class="line small"><b>' + esc(v.mission) + '</b></p><a class="lnk" href="' + url + '" target="_blank" rel="noopener">La vidéo ne démarre pas ? L\'ouvrir sur YouTube</a><button class="go ghost" id="go">J\'ai regardé</button>', ring: false });
    let seen = false; $("#go").onclick = () => { seen = true; };
    let t = 0; const lim = (v.sec + 90) * 1000;
    while (!seen && t < lim) { check(); await sleep(100); if (!R.paused) t += 100; }
  }
  P.vid++; save();
  const q = await speakTurn({ sec: 40, kick: "Ce que vous avez observé", big: esc(v.q) });
  const fb = await coach({ consigne: "Après une vidéo de " + v.who + " (« " + v.t + " »), dire la technique observée. Mission : " + v.mission, expected: v.tech, text: q.text, spoke: q.spoke, sec: 40, model: v.tech, retry: v.defi });
  fb.correction = v.tech;
  await showFeedback(fb, "L'explication de l'expert", { label: "L'essentiel", noDefi: true });
  const p = await speakTurn({ sec: v.dsec, kick: "À vous d'appliquer", big: esc(v.defi) });
  const fb2 = await coach({ consigne: "Appliquer la technique « " + v.tech + " » : " + v.defi, text: p.text, spoke: p.spoke, sec: v.dsec, retry: "Gardez cette technique dans la prise du jour." });
  await showFeedback(fb2, "Le coach");
}

// 4. Les mots : on les emploie en situation, d'abord, et on les retrouve les jours suivants
const BOX = [1, 3, 7, 16, 35];
function wordsOfDay() {
  const t = today(), due = [], fresh = [];
  for (const [m, w] of Object.entries(P.words)) if (daysBetween(w.last, t) >= BOX[Math.min(w.box, BOX.length - 1)]) due.push(A.mots.find(x => x.m === m));
  const lvl = Math.min(3, 1 + Math.floor(P.n / 20));
  for (const w of A.mots) { if (fresh.length >= (S.express ? 1 : 3)) break; if (!P.words[w.m] && w.n <= lvl) fresh.push(w); }
  return { due: due.filter(Boolean).slice(0, S.express ? 1 : 2), fresh };
}
async function wordTurn(w, recall, k) {
  const sit = pick(A.situations, P.n * 3 + k);
  const consigne = sit[0] + " " + sit[1] + ", en employant « " + w.m + " ».";
  screen({ kick: recall ? "Mot à retrouver" : "Mot nouveau", big: esc(w.m), bigCls: "word", line: recall ? "Sans aide : vous souvenez-vous de son sens ?" : esc(w.d) });
  await Voice.say(recall ? "Mot à retrouver : " + w.m + "." : w.m + ". " + w.d);
  let r = await speakTurn({ sec: 30, kick: w.m, big: esc(sit[0]) + " " + esc(sit[1]) + ".", line: "Placez « <b>" + esc(w.m) + "</b> »." });
  let ok = usedWord(r.text, w.m);
  S.wordsTried++;
  if (!ok && r.text) {
    screen({ kick: w.m, big: "Le mot n'est pas venu.", line: "Exemple : « " + esc(w.ex) + " »" });
    await Voice.say("Le mot n'est pas venu. Écoutez : " + w.ex + " À vous, encore une fois.");
    r = await speakTurn({ sec: 25, kick: w.m, big: consigne.replace(", en employant", ".<br>Employez") });
    ok = usedWord(r.text, w.m);
  }
  if (ok) { S.wordsUsed++; S.todayWords.push(w.m); }
  const st = P.words[w.m] || { box: 0, last: today() };
  st.box = ok ? Math.min(BOX.length - 1, st.box + (recall ? 1 : 0)) : 0; st.last = today(); P.words[w.m] = st; save();
  screen({ kick: w.m, big: ok ? "✓ Mot placé." : "On le reverra demain.", line: recall ? esc(w.d) : "« " + esc(w.ex) + " »" });
  await Voice.say(ok ? (recall ? "Bien retrouvé. " + w.d : "Mot placé. Il est à vous.") : "On le reverra demain.");
  await wait(600);
}
async function bMots() {
  const { due, fresh } = wordsOfDay();
  screen({ kick: "Mots", big: due.length ? "D'abord, les mots à retrouver." : "Les mots du jour.", line: "On les emploie en situation, on ne les récite pas." });
  await Voice.say(due.length ? "Les mots. D'abord, ceux à retrouver." : "Les mots du jour. Employez-les, ne les récitez pas.");
  let k = 0;
  for (const w of due) await item(() => wordTurn(w, true, k++));
  for (const w of fresh) await item(() => wordTurn(w, false, k++));
}

// 5. Les connecteurs : quatre manches de jeu
function connOfDay() {
  const fs = Object.keys(A.fonctions), f = fs[P.n % fs.length];
  const list = A.conn.filter(c => c.f === f), conc = A.conn.filter(c => c.f === "concession" || c.f === "opposition");
  return { f, label: A.fonctions[f], a: list[0], b: list[1] || list[0], c: list[2] || list[0], conc: pick(conc, P.n) };
}
async function connCheck(r, c, sec, round) {
  const ok = norm(r.text).includes(norm(c.c).split(/…|\.\.\./)[0].trim());
  if (ok) S.connUsed++;
  const msg = !r.text ? "Je n'ai rien entendu." : ok ? "✓ « " + c.c + " » bien placé." : "« " + c.c + " » n'est pas venu. Exemple : « " + c.ex + " »";
  screen({ kick: "Manche " + round, big: ok ? "✓" : "↻", line: esc(msg) });
  await Voice.say(ok ? "Bien placé." : r.text ? "Le connecteur n'est pas venu. Écoutez : " + c.ex : "Je n'ai rien entendu.");
  if (!ok && r.text && sec <= 30) {
    const r2 = await speakTurn({ sec: 20, kick: "Manche " + round + " · reprise", big: "Avec « " + esc(c.c) + " », cette fois." });
    if (norm(r2.text).includes(norm(c.c).split(/…|\.\.\./)[0].trim())) { S.connUsed++; await Voice.say("Voilà. Bien placé."); }
  }
}
async function bConn() {
  const d = connOfDay(), seed = P.n; S.todayConn = d.a.c;
  screen({ kick: "Connecteurs · " + d.label, big: "« " + esc(d.a.c) + " »", bigCls: "word", line: "Quatre manches. Parlez, je vérifie." });
  await Voice.say("Connecteurs. Objectif : " + d.label.toLowerCase() + ". Quatre manches.");
  if (!S.express) await item(async () => {
    const s = pick(A.affirmations, seed);
    await Voice.say("Manche un. Je dis : " + s + " Continuez avec : " + d.a.c + ".");
    const r = await speakTurn({ sec: 20, kick: "Manche 1 · Continuer", big: "« " + esc(s) + " »", line: "Continuez avec « <b>" + esc(d.a.c) + "</b> »." });
    await connCheck(r, d.a, 20, 1);
  });
  await item(async () => {
    const o = pick(A.hostiles, seed + 1);
    await Voice.say("Manche deux. On vous attaque : " + o + " Répondez avec : " + d.conc.c + ".");
    const r = await speakTurn({ sec: 30, kick: "Manche 2 · Réfuter", big: "« " + esc(o) + " »", line: "Répondez avec « <b>" + esc(d.conc.c) + "</b> »." });
    await connCheck(r, d.conc, 30, 2);
  });
  if (!S.express) await item(async () => {
    const t = pick(A.triplets, seed + 2);
    await Voice.say("Manche trois. Reliez trois idées : " + t.join(", ") + ". Avec " + d.b.c + ".");
    const r = await speakTurn({ sec: 40, kick: "Manche 3 · Relier", big: t.map(esc).join(" · "), line: "Reliez-les avec « <b>" + esc(d.b.c) + "</b> »." });
    await connCheck(r, d.b, 40, 3);
  });
  await item(async () => {
    const mo = pick(A.motions, seed + 3), cs = [d.a.c, d.b.c, d.conc.c].filter((x, i, a) => a.indexOf(x) === i);
    await Voice.say("Dernière manche. Une minute pour défendre votre position : " + mo);
    const r = await speakTurn({ sec: 60, kick: "Manche 4 · Mini-discours", big: esc(mo), line: "Placez : " + cs.map(c => "« <b>" + esc(c) + "</b> »").join(", ") + "." });
    const fb = await coach({ consigne: "Mini-discours d'une minute sur la motion : " + mo + ". Employer les connecteurs : " + cs.join(", ") + ".", connector: cs[0], text: r.text, spoke: r.spoke, sec: 60, retry: "Demain, même exigence, une idée de plus." });
    await showFeedback(fb, "Le coach");
  });
}

// 6. La prise structurée : méthode du jour, situation réelle, reprise immédiate
let mirrorStream = null;
async function startMirror() {
  if (IN_CLAUDE || !P.mirror || S.cam === false || !navigator.mediaDevices) return;
  try { mirrorStream = mirrorStream || await navigator.mediaDevices.getUserMedia({ video: { width: 480 } }); const v = document.createElement("video"); v.className = "mirror"; v.muted = true; v.playsInline = true; v.autoplay = true; v.srcObject = mirrorStream; document.body.appendChild(v); v.play().catch(() => { }); } catch (e) { }
}
function stopMirror() { document.querySelectorAll("video.mirror").forEach(v => v.remove()); if (mirrorStream) { mirrorStream.getTracks().forEach(t => t.stop()); mirrorStream = null; } }
async function bPrise() {
  const day = S.day, M = A.methodes[day.m], subs = A.sujets[day.m] || A.sujets.prep, su = subs[P.n % subs.length];
  const parts = M.parts.map(p => p[0]), model = (su.g || []).map((l, i) => (parts[i] ? parts[i] + " : " : "") + l).join(" ");
  const chips = '<div class="chips">' + parts.map(p => '<span>' + esc(p) + '</span>').join('<i>›</i>') + '</div>';
  screen({ kick: "Prise · " + day.ou, big: esc(su.s), html: chips, line: "Méthode " + esc(M.t) + "." });
  const reuse = [S.todayWords[0], S.todayConn].filter(Boolean), PREP = S.express ? 30 : 45;
  const reuseLine = reuse.length ? "Glissez : " + reuse.map(x => "« <b>" + esc(x) + "</b> »").join(" et ") + "." : "";
  await Voice.say(day.ou + ". Méthode " + M.t + ". Le sujet : " + su.s + (reuse.length ? " Glissez-y ce que vous venez de travailler : " + reuse.join(", et ") + "." : "") + " Prenez " + PREP + " secondes pour préparer.");
  screen({ kick: "Préparez dans votre tête", big: esc(su.s), html: chips, line: reuseLine, ring: PREP + " s" });
  await wait(PREP * 1000, t => ring(1 - t / (PREP * 1000), Math.ceil(PREP - t / 1000) + " s"));
  await startMirror();
  try {
    const r1 = await speakTurn({ sec: M.sec, kick: "Prise 1 · " + M.t, big: esc(su.s), line: reuseLine, html: chips });
    const fb1 = await coach({ consigne: day.ou + " : « " + su.s + " »", method: M.t + " (" + parts.join(", ") + "). " + M.fin + (reuse.length ? " Employer aussi : " + reuse.join(", ") + "." : ""), text: r1.text, spoke: r1.spoke, sec: M.sec, model, retry: "Refaites-la en suivant la version modèle." });
    S.firstNote = fb1.note;
    await showFeedback(fb1, "Le coach");
    if (model) {
      screen({ kick: "Version modèle", html: '<div class="model">' + (su.g || []).map((l, i) => '<p><b>' + esc(parts[i] || "") + '</b>' + esc(l) + '</p>').join("") + '</div>' });
      await Voice.say("Écoutez la version modèle. " + (su.g || []).join(" "));
      await wait(2500);
    }
    screen({ kick: "Prise 2", big: "Respirez. À vous, à votre rythme.", line: esc(fb1.defi) });
    await Voice.say("Respirez. À vous, à votre rythme."); await wait(2000);
    const r2 = await speakTurn({ sec: M.sec, kick: "Prise 2 · encore mieux", big: esc(fb1.defi), html: chips });
    const fb2 = await coach({ consigne: "Deuxième essai, après correction. " + day.ou + " : « " + su.s + " ». Premier essai noté " + fb1.note + "/10. Défi donné : " + fb1.defi, method: M.t + " (" + parts.join(", ") + ")", text: r2.text, spoke: r2.spoke, sec: M.sec, retry: "Gardez ce niveau demain." });
    S.lastNote = fb2.note;
    const gain = fb2.note - fb1.note;
    fb2.defi = gain > 0 ? "Progrès de " + gain + " point" + (gain > 1 ? "s" : "") + " en une reprise." : fb2.defi;
    await showFeedback(fb2, "Prise 2");
  } finally { stopMirror(); }
}

// 7. Le bilan : ce qui a progressé, une réussite, l'objectif de demain
async function bBilan() {
  const tot = (Date.now() - S.start) / 1000 * SPEED, spoke = (Math.round(S.spoke / 60 * 10) / 10).toLocaleString("fr-FR");
  const hab = S.hab.length ? Object.entries(S.hab.reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1])[0][0] : "conclusion";
  const vire = S.vireAcc.length ? Math.round(S.vireAcc.reduce((a, b) => a + b, 0) / S.vireAcc.length * 100) : null;
  const prev = P.hist[P.hist.length - 1];
  const succ = S.lastNote != null && S.firstNote != null && S.lastNote > S.firstNote ? "Votre prise est passée de " + S.firstNote + " à " + S.lastNote + " sur 10."
    : S.wordsUsed ? S.wordsUsed + " mot" + (S.wordsUsed > 1 ? "s" : "") + " nouveau" + (S.wordsUsed > 1 ? "x" : "") + " employé" + (S.wordsUsed > 1 ? "s" : "") + " en situation."
    : vire != null ? "Virelangues articulés à " + vire + " %." : "Séance menée jusqu'au bout.";
  const rec = { d: today(), spoke: S.spoke, tot, vire, notes: S.notes, hab: S.hab, words: S.wordsUsed, conns: S.connUsed, express: S.express };
  P.hist.push(rec); P.hist = P.hist.slice(-60); P.n++; save();
  const ctl = $("#ctl"); if (ctl) ctl.hidden = true;
  const last7 = P.hist.slice(-7), mx = Math.max(1, ...last7.map(h => h.spoke));
  const bars = '<div class="bars">' + last7.map((h, i) => '<i style="height:' + Math.max(6, Math.round(h.spoke / mx * 100)) + '%" class="' + (i === last7.length - 1 ? "on" : "") + '"><span>' + Math.round(h.spoke / 60) + '</span></i>').join("") + '</div>';
  const diff = prev ? Math.round((S.spoke - prev.spoke) / 60) : 0;
  screen({ cls: "bilan", kick: "Bilan · séance " + P.n, big: spoke + " min parlées", html:
    '<div class="kpis"><div><b>' + Math.min(100, Math.round(S.spoke / Math.max(1, tot) * 100)) + ' %</b><span>du temps à parler</span></div>' +
    (vire != null ? '<div><b>' + vire + ' %</b><span>articulation</span></div>' : "") +
    '<div><b>' + S.wordsUsed + '/' + S.wordsTried + '</b><span>mots placés</span></div><div><b>' + S.connUsed + '</b><span>connecteurs placés</span></div></div>' + bars +
    '<div class="r ok"><b>★</b><span>' + esc(succ) + '</span></div><div class="r re"><b>→</b><span>' + esc(HAB[hab]) + '</span></div>',
    btn: "Terminer" });
  await Voice.say("Bilan. Vous avez parlé " + Math.round(S.spoke / 60) + " minutes" + (prev && diff > 0 ? ", " + diff + " de plus que la dernière fois" : "") + ". " + succ + " " + HAB[hab]);
  await guardTap();
  home();
}

// ---------------------------------------------------------------- Accueil
function home() {
  stopMirror(); document.body.classList.remove("in");
  const app = $("#app"); if (!app) return;
  app.innerHTML = '<main class="home" id="home"></main>';
  paintHome();
}
function paintHome() {
  const h = $("#home"); if (!h || R.running) return;
  const day = A.plan[new Date().getDay()], M = A.methodes[day.m];
  const wk = P.hist.filter(x => daysBetween(x.d, today()) < 7), min = Math.round(wk.reduce((a, x) => a + x.spoke, 0) / 60);
  const streak = (() => { let s = 0, d = today(); const set = new Set(P.hist.map(x => x.d)); if (!set.has(d)) { const y = new Date(); y.setDate(y.getDate() - 1); d = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0"); } while (set.has(d)) { s++; const x = new Date(d + "T12:00"); x.setDate(x.getDate() - 1); d = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); } return s; })();
  const hab = habits()[0];
  h.innerHTML =
    '<div class="brand"><span class="mark">V</span><div><b>Le Verbe Souverain</b><small>Académie de la parole</small></div></div>' +
    '<section class="today"><div class="kick">Séance ' + (P.n + 1) + ' · ' + esc(day.ou) + '</div>' +
    '<h1>Aujourd\'hui, vous allez parler.</h1>' +
    '<p class="sub">Souffle, articulation, vidéo, mots, connecteurs. Puis la prise du jour : ' + esc(M.t) + (/[?.!]$/.test(M.t) ? "" : ".") + '</p>' +
    '<button class="go big" id="start">Commencer · 40 à 45 min</button>' +
    '<button class="go ghost" id="express">Séance express · 18 min</button></section>' +
    '<section class="stats"><div><b>' + streak + '</b><span>jour' + (streak > 1 ? "s" : "") + ' d\'affilée</span></div><div><b>' + min + '</b><span>min parlées en 7 jours</span></div><div><b>' + P.n + '</b><span>séance' + (P.n > 1 ? "s" : "") + '</span></div></section>' +
    (hab ? '<p class="focus">Votre point de travail : ' + esc(HAB[hab].replace("Demain : ", "")) + '</p>' : "") +
    '<footer class="foot"><button class="lnk" id="set">Voix : ' + esc(Voice.label()) + '</button><a class="lnk" href="classique.html">Version classique</a><span class="ver">Version ' + VERSION + '</span></footer>';
  $("#start").onclick = () => { unlockAudio(); primeVoice(); run(false); };
  $("#express").onclick = () => { unlockAudio(); primeVoice(); run(true); };
  $("#set").onclick = settings;
}
// Le premier clic débloque la voix de l'appareil (exigence des navigateurs)
function primeVoice() { try { if (!C.tts && window.speechSynthesis) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { } }
function settings() {
  const h = $("#home"); if (!h) return;
  const opts = C.tts ? CLAUDE_VOICES.map(([k, n]) => ({ k, n, on: P.voice === k })) : Voice.devVoices().sort((a, b) => Voice.score(b) - Voice.score(a)).slice(0, 8).map(v => ({ k: v.name, n: v.name.replace(/Microsoft |Google /, "").replace(/ - .*/, ""), on: Voice.best() && Voice.best().name === v.name, nat: Voice.score(v) >= 4 }));
  h.innerHTML = '<div class="brand"><span class="mark">V</span><div><b>La voix du coach</b><small>Touchez pour écouter et choisir</small></div></div>' +
    '<div class="voices">' + (opts.length ? opts.map(o => '<button class="vo' + (o.on ? " on" : "") + '" data-k="' + esc(o.k) + '">' + esc(o.n) + (o.nat === false ? ' <small>synthétique</small>' : "") + '</button>').join("") : '<p class="sub">Aucune voix française sur cet appareil.</p>') + '</div>' +
    (!IN_CLAUDE ? '<label class="tog"><input type="checkbox" id="mir"' + (P.mirror ? " checked" : "") + '> Me voir pendant les prises (miroir)</label>' : "") +
    '<button class="go" id="back">Retour</button>';
  h.querySelectorAll(".vo").forEach(b => b.onclick = () => { if (C.tts) P.voice = b.dataset.k; else P.dev = b.dataset.k; save(); h.querySelectorAll(".vo").forEach(x => x.classList.toggle("on", x === b)); Voice.say("Bonjour Fidèle. Je serai votre coach aujourd'hui."); });
  const mir = $("#mir"); if (mir) mir.onchange = () => { P.mirror = mir.checked; save(); };
  $("#back").onclick = home;
}

// ---------------------------------------------------------------- Démarrage et mise à jour automatique
window.__academie = VERSION;
if (window.__vsSpeed) window.__vsT = { measure, accuracy, Ear, S, norm };
document.addEventListener("keydown", e => { if (!R.running) return; if (e.key === "p" || e.key === "P") $("#b-pause") && $("#b-pause").click(); if (e.key === "ArrowRight") R.skip = true; });
if (!IN_CLAUDE && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => { const up = () => { try { reg.update(); } catch (e) { } }; setTimeout(up, 3000); document.addEventListener("visibilitychange", () => { if (!document.hidden) up(); }); }).catch(() => { });
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!had) return; const t = setInterval(() => { if (!R.running) { clearInterval(t); location.reload(); } }, 2000); });
}
home();
})();
