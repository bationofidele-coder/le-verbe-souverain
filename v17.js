// ===== Le Verbe Souverain · v17 · le studio de l'expert et l'arène de débat =====
// Formule gagnante de l'ARENA 2 (base « L'expert d'abord », greffons « Le produit d'abord ») :
// 1. Trois entrées : Séance du jour · S'entraîner à… (menu des compétences) · Débattre.
// 2. Pratique libre d'une compétence, à volonté, avec l'expert et un contenu neuf à chaque fois.
// 3. Débat face-à-face en temps réel : vous défendez votre position, l'adversaire réplique en 1 à 3 s.
// 4. Après chaque débat : verdict de l'arbitre, puis « Le point sur le sujet » (faits, acteurs, enjeux,
//    vos erreurs, 3 choses à retenir), rangé dans le carnet de culture.
(function () {
"use strict";
const V9 = window.V9, K = window.V17C, C = V9.C15 || {};
const APP = "17.0"; V9.version = APP;
const P15 = () => V9.P15();
const fr = t => esc(t).replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
const wait = ms => new Promise(r => setTimeout(r, ms));
const coachIA = () => !!(C.sample && !C.sampleOff);
const say = (lines, f) => V9.coachSay16 ? V9.coachSay16(lines, f) : (f && f());
const nt = s => norm(String(s || "")).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// =====================================================================
// 1. LE NIVEAU ET LA RECOMMANDATION PAR COMPÉTENCE
// =====================================================================
const KEYS = K.FAMILLES.flatMap(f => f[1]);
function stats(key) {
  const H = (P15().hist || []).filter(h => h.k === key || (key === "debat" && h.k === "debat"));
  const last5 = H.slice(-5), avg = last5.length ? last5.reduce((a, h) => a + h.s, 0) / last5.length : null;
  const lvl = avg == null ? 0 : H.length >= 5 && avg >= 8.5 ? 4 : avg >= 7 ? 3 : avg >= 5 ? 2 : 1;
  const lastAt = H.length ? H[H.length - 1].at : 0;
  return { n: H.length, avg, lvl, lastAt, weak: avg != null && avg < 6 };
}
const ago = t => { if (!t) return ""; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? "aujourd’hui" : d === 1 ? "hier" : "il y a " + d + " j"; };
function recommend() {
  let best = null, bs = -1;
  KEYS.forEach(k => { if (k === "rappel") return; const s = stats(k); const days = s.lastAt ? (Date.now() - s.lastAt) / 864e5 : 10; const sc = (s.avg == null ? 0.55 : (10 - s.avg) / 10) * 0.65 + Math.min(1, days / 7) * 0.35 + (k === "debat" ? 0.02 : 0); if (sc > bs) { bs = sc; best = k; } });
  return best || "debat";
}
V9.recommend17 = recommend;

// =====================================================================
// 2. LA PRATIQUE LIBRE : une compétence, l'expert, un contenu neuf
// =====================================================================
let todayN = 1;
function practiceSession(key) {
  const P = P15(); P.pc = (P.pc || 0) + 1; saveProfile();
  const n = 700 + (P.pc % 250), info = sessionInfo(todayN);
  const p = key === "debat" ? null : key.includes(":") ? key.split(":") : [key];
  return { n, info, status: "en-cours", card: 0, step: 0, startedAt: Date.now(), stepAt: Date.now(), resumeAt: Date.now(), elapsed: 0, res: {}, express: false, practice: { key, p } };
}
async function startPractice(key) {
  try { Voice.stop(); } catch (e) { }
  S.cur = practiceSession(key); S.route = "seance"; render();
  if (key !== "debat" && V9.prepare15) V9.prepare15(S.cur);
  setTimeout(() => { if (S.cur && S.cur.practice) cardGo(0, true); }, 150);
}
V9.startPractice17 = startPractice;
// Une pratique libre n'est pas une séance du programme : rien n'est mêlé aux statistiques des séances
const _save17 = saveSess;
saveSess = function () { if (S.cur && S.cur.practice) return; return _save17.apply(this, arguments); };
const _bc17 = buildCards;
buildCards = function (c) {
  if (c && c.practice) {
    if (c.practice.key === "debat") return [{ k: "debat", B: "E", act: 2, sec: 480, t: "Débat face-à-face" }];
    const C0 = _bc17(c).filter(x => x.k === "blk" || x.k === "fin");
    C0.forEach(x => { if (x.k === "blk") x.sec = 330; if (x.k === "fin") { x.sec = 45; x.t = "Fin de la pratique"; } });
    return C0;
  }
  return _bc17(c);
};
const _close17 = closeSession;
closeSession = async function () {
  const c = S.cur;
  if (c && c.practice) { try { Studio.shut(); } catch (e) { } try { Voice.stop(); } catch (e) { } S.cur = null; S.route = "home"; render(); toast("Pratique enregistrée. Votre niveau est à jour."); return; }
  return _close17.apply(this, arguments);
};
const _fin17 = CARD.fin;
CARD.fin = function (c, info, cd) {
  let h = _fin17(c, info, cd);
  if (c && c.practice) h = h.replace(/<p class="v15-cap center">Votre trac, maintenant :<\/p>[\s\S]*?<\/div>(?=<ul class="v15-scores">)/, "").replace("Terminer la séance", "Terminer") + '<button class="btn ghost wide" data-act="v17-again">Encore une fois</button>';
  return h;
};

// =====================================================================
// 3. L'ARÈNE : débat face-à-face en temps réel
// =====================================================================
const D = () => { const r = R("debat"); r.ph = r.ph || "setup"; r.turns = r.turns || []; return r; };
const theme = r => K.THEMES.find(t => t.id === r.theme) || K.THEMES[0];
const MAXU = 5; // ouverture, 3 répliques, conclusion
const turnSec = r => { const u = r.turns.filter(t => t.me).length; return u === 0 ? 60 : u >= MAXU - 1 ? 30 : 45; };
const turnLab = r => { const u = r.turns.filter(t => t.me).length; return u === 0 ? "Votre ouverture" : u >= MAXU - 1 ? "Votre conclusion" : "Votre réplique"; };
CARD.debat = function (c) {
  const r = D(), T = theme(r);
  let h = '<div class="v15-head"><div class="v15-ic">⚔️</div><div class="v15-k">DÉBAT</div><h2 class="v15-t">Face-à-face</h2><p class="v15-l">Vous défendez votre position. L’adversaire attaque. L’arbitre juge, puis l’expert fait le point sur le sujet.</p></div>';
  if (r.ph === "setup") {
    h += '<h3 class="v15-h3">1 · Le thème</h3><div class="v17-chips">' + K.THEMES.map(t => '<button class="' + (t.id === r.theme ? "on" : "") + '" data-act="v17-theme" data-v="' + t.id + '">' + fr(t.t) + '</button>').join("") + '</div>';
    if (r.theme) {
      h += '<h3 class="v15-h3">2 · La motion</h3>' + (T.motions.length ? '<div class="v17-motions">' + T.motions.map((m, i) => '<button class="' + (r.motion === m ? "on" : "") + '" data-act="v17-motion" data-i="' + i + '">' + fr(m) + '</button>').join("") + '</div>' : "") +
        '<label class="v17-field">' + (T.motions.length ? "Ou votre propre sujet" : "Votre sujet") + '<input type="text" data-v17="motion" maxlength="200" placeholder="Ex. : Faut-il une monnaie commune en Afrique de l’Ouest ?" value="' + esc(T.motions.includes(r.motion) ? "" : r.motion || "") + '"></label>';
      h += '<h3 class="v15-h3">3 · Votre position</h3><div class="v17-chips">' + [["pour", "Je suis pour"], ["contre", "Je suis contre"]].map(([v, l]) => '<button class="' + (r.side === v ? "on" : "") + '" data-act="v17-side" data-v="' + v + '">' + l + '</button>').join("") + '</div><label class="v17-field">Votre thèse en une phrase (facultatif)<input type="text" data-v17="these" maxlength="200" value="' + esc(r.these || "") + '"></label>';
    }
    return h + (r.theme && r.motion && r.side ? '<button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" data-act="v17-fiche">Voir la fiche du sujet</button>' : "");
  }
  if (r.ph === "fiche") {
    h += subj(r) + '<div class="v17-fiche"><span>Ce qu’il faut savoir</span>' + (r.facts && r.facts.length ? '<ul>' + r.facts.map(f => '<li>' + fr(f[0]) + (f[1] ? '<small>' + fr(f[1]) + '</small>' : "") + '</li>').join("") + '</ul>' : '<p>' + (r.factsLoading ? "L’expert prépare la fiche…" : "Sujet libre : appuyez-vous sur des faits que vous pouvez sourcer.") + '</p>') + '</div>';
    h += '<ol class="v15-next"><li><b>1</b>30 secondes : votre thèse, deux preuves, la réponse à l’objection attendue.</li><li><b>2</b>Ouverture de 60 s, puis 3 répliques de 45 s et une conclusion de 30 s.</li><li><b>3</b>Après chaque réplique adverse, touchez « Répondre ».</li></ol>';
    return h + '<button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" data-act="v17-turn">🎙️ Ouvrir le débat · 60 s</button>';
  }
  if (r.ph === "turns") {
    h += subj(r) + '<div class="v15-dlg">' + r.turns.map(t => '<div class="v15-bub ' + (t.me ? "me" : "them") + '"><span>' + (t.me ? "Vous" : "L’adversaire") + '</span>' + fr(t.t) + '</div>').join("") + (r.thinking ? '<div class="v15-bub them"><span>L’adversaire</span><i id="v17-stream">' + (r.stream ? fr(r.stream) : '<i class="v15-dots"><b></b><b></b><b></b></i>') + '</i></div>' : "") + '</div>';
    const u = r.turns.filter(t => t.me).length;
    if (r.thinking) return h;
    if (u >= MAXU) return h + '<div class="v15-wait"><span class="pulse"></span><b>L’arbitre délibère…</b></div>';
    return h + '<button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" data-act="v17-turn">🎙️ ' + (u >= MAXU - 1 ? "Conclure" : "Répondre") + ' · ' + fmtSec(turnSec(r)) + '</button>';
  }
  // Verdict, puis le point sur le sujet
  h += subj(r);
  const V = r.verdict;
  if (!V) return h + '<div class="v15-wait"><span class="pulse"></span><b>L’arbitre délibère…</b><small>Thèse, preuves, réfutation, conclusion, sang-froid.</small></div>';
  h += '<h3 class="v15-h3">Le verdict de l’arbitre</h3><div class="v15-fb"><div class="v15-fb-top"><div class="v15-score s' + (V.score >= 7 ? "hi" : V.score >= 4 ? "mid" : "lo") + '"><b>' + V.score + '</b><small>/10</small></div><p>' + fr(V.verdict) + '</p></div>' +
    '<ul class="v15-check">' + V.criteres.map(k => '<li class="' + (k.ok ? "ok" : "ko") + '"><span>' + (k.ok ? "✓" : "✗") + '</span><b>' + fr(k.label) + '</b>' + (k.note ? '<small>' + fr(k.note) + '</small>' : "") + (k.preuve ? '<q>' + fr(k.preuve) + '</q>' : "") + '</li>').join("") + '</ul>' +
    (V.sophismes && V.sophismes.length ? '<div class="v15-row fix"><span>Sophismes repérés</span>' + V.sophismes.map(fr).join(" · ") + '</div>' : "") +
    (V.priorite ? '<div class="v15-row fix"><span>La correction prioritaire</span><b>' + fr(V.priorite) + '</b></div>' : "") +
    (V.dites ? '<div class="v15-row say"><span>Dites plutôt</span>« ' + fr(V.dites) + ' »</div>' : "") + (V.local ? '<p class="v15-note">Analyse automatique simplifiée. Dans Claude, l’arbitre analyse vraiment vos arguments.</p>' : "") + '</div>';
  const Z = r.summary;
  h += '<h3 class="v15-h3">Le point sur le sujet</h3>';
  if (!Z) h += '<div class="v15-wait"><span class="pulse"></span><b>L’expert prépare le point sur le sujet…</b><small>Faits, acteurs, enjeux, et ce que vous avez dit d’inexact.</small></div>';
  else h += pointHtml(Z);
  return h + '<button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" data-act="close">Terminer</button><button class="btn ghost wide" data-act="v17-again">Nouveau débat</button>';
};
const subj = r => '<div class="v15-subj"><span>' + fr(theme(r).t) + ' · ' + (r.side === "pour" ? "vous êtes pour" : "vous êtes contre") + '</span><b>' + fr(r.motion) + '</b>' + (r.these ? '<small class="v17-these">Thèse : ' + fr(r.these) + '</small>' : "") + '</div>';
function pointHtml(Z) {
  const L = (t, a, f) => a && a.length ? '<div class="v17-pt"><span>' + t + '</span><ul>' + a.map(f).join("") + '</ul></div>' : "";
  return '<div class="v17-point">' +
    L("À retenir", Z.retenir, x => '<li><b>' + fr(x) + '</b></li>') +
    L("Les faits", Z.faits, x => '<li>' + fr(x.texte || x) + (x.date || x.source ? '<small>' + fr([x.date, x.source].filter(Boolean).join(" · ")) + '</small>' : "") + '</li>') +
    L("Les acteurs et leurs positions", Z.acteurs, x => '<li><b>' + fr(x.nom || "") + '</b> ' + fr(x.position || x) + '</li>') +
    L("Les enjeux", Z.enjeux, x => '<li>' + fr(x) + '</li>') +
    L("Ce qui reste débattu", Z.debats, x => '<li>' + fr(x) + '</li>') +
    L("Ce que vous avez dit d’inexact", Z.erreurs, x => '<li>« ' + fr(x.dit || "") + ' » → ' + fr(x.correction || "") + (x.source ? '<small>' + fr(x.source) + '</small>' : "") + '</li>') +
    '<p class="v15-note">' + fr(Z.note || ("Faits vérifiés au " + K.VERIF + ". La situation a pu évoluer depuis : vérifiez les données récentes avant de les citer en public.")) + '</p></div>';
}
// Le tour de l'orateur : la dictée part de son geste, la transcription s'affiche en direct
let live = null;
async function userTurn(r) {
  clearInterval(live); live = setInterval(() => { const el = document.querySelector("#run .run-in"); if (!el) return; let d = el.querySelector(".v17-live"); if (!d) { d = document.createElement("p"); d.className = "v17-live"; el.appendChild(d); } const t = V9.Dict15 ? (V9.Dict15.fin.join(" ") + " " + (V9.Dict15.part || "")).trim() : ""; d.textContent = t ? "« " + t.slice(-220) + " »" : ""; }, 300);
  const res = await V9.REC15({ id: "v17d", video: false, sec: turnSec(r), lab: turnLab(r), txt: r.motion });
  clearInterval(live);
  if (res.cancelled) { render(); return; }
  r.turns.push({ me: true, t: res.text || "(silence)", m: res.m ? { hes: res.m.hes || 0, dur: res.m.dur || 0 } : null }); render();
  const u = r.turns.filter(t => t.me).length;
  if (u >= MAXU) return endDebate(r);
  advTurn(r);
}
// La réplique de l'adversaire : courte, ciblée, en 1 à 3 secondes, affichée pendant qu'elle s'écrit
async function advTurn(r) {
  r.thinking = true; r.stream = ""; render();
  const u = r.turns.filter(t => t.me).length, last = u >= MAXU - 1, T = theme(r);
  const fallback = () => { const kinds = ["preuve", "contre", "piege", "conclusion"], k = last ? "conclusion" : kinds[Math.min(u - 1, 2)]; const L = K.REPLIQUES[k]; return L[(u + (S.cur.n || 0)) % L.length]; };
  let text = "";
  if (coachIA()) {
    const prompt = "Tu es l’ADVERSAIRE dans un débat oral, en français, face à un orateur. " + V9.PROFIL15 + "\nMotion : « " + r.motion + " ». L’orateur est " + (r.side === "pour" ? "POUR" : "CONTRE") + (r.these ? " ; sa thèse : « " + r.these + " »" : "") + ". Tu défends la position opposée, avec rigueur et sans agressivité personnelle.\nFaits établis utiles : " + (r.facts || []).map(f => f[0]).join(" ; ") + "\nDébat jusqu’ici :\n" + r.turns.slice(-4).map(t => (t.me ? "ORATEUR : " : "TOI : ") + t.t).join("\n") +
      "\nConsigne : réponds en DEUX phrases au plus (35 mots maximum). Attaque le maillon le plus faible de sa dernière intervention en reprenant ses mots ; exige une preuve s’il affirme sans preuve ; n’invente aucun chiffre." + (last ? " C’est ta dernière intervention : termine en l’invitant à conclure." : "") + "\nRéponds uniquement par ta réplique, sans guillemets ni préambule.";
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 6000);
      const out = await C.sample(prompt, { modelTier: "quick", cache: false, signal: ctl.signal, onText: ({ text: t }) => { r.stream = t; const el = document.getElementById("v17-stream"); if (el) el.textContent = t; } });
      clearTimeout(to); text = String(out && out.text || "").replace(/^["«\s]+|["»\s]+$/g, "").trim();
    } catch (e) { text = String((e && e.text) || "").trim(); }
  }
  if (!text) text = fallback();
  r.thinking = false; r.stream = ""; r.turns.push({ me: false, t: text }); render();
  say([{ text }]);
}
// La fin : verdict de l'arbitre (rapide), puis le point sur le sujet (plus approfondi)
async function endDebate(r) {
  r.ph = "verdict"; r.verdict = null; r.summary = null; render();
  const mine = r.turns.filter(t => t.me).map(t => t.t).join(" / "), crit = K.REF.debat.criteres;
  let V = null;
  if (coachIA()) {
    try {
      const j = await V9.ask15("Tu es l’ARBITRE d’un débat oral. " + V9.PROFIL15 + "\nRègles de l’expert : " + K.REF.debat.regles.join(" ") + " (Sources : " + K.REF.debat.sources + ")\nMotion : « " + r.motion + " » ; l’orateur était " + (r.side === "pour" ? "POUR" : "CONTRE") + ".\nDébat complet :\n" + r.turns.map(t => (t.me ? "ORATEUR : " : "ADVERSAIRE : ") + t.t).join("\n") +
        "\nÉvalue UNIQUEMENT l’orateur, critère par critère : " + crit.map(k => k[0] + " (" + k[1] + ")").join(" ; ") + ". Pour chaque critère, une preuve = citation EXACTE et courte de l’orateur. Repère les sophismes éventuels (nommés). Barème sur 10 : 2 points par critère.\nRéponds UNIQUEMENT en JSON : {\"score\": 0-10, \"verdict\": \"une phrase\", \"criteres\": [{\"id\": \"these|preuves|refutation|conclusion|calme\", \"ok\": true|false, \"note\": \"8 mots max\", \"preuve\": \"citation exacte\"}], \"sophismes\": [\"…\"], \"priorite\": \"la correction prioritaire\", \"dites\": \"sa phrase la plus faible, réécrite\", \"dire\": \"verdict parlé, 45 mots max, exigeant et juste\"}", "quick");
      const mt = nt(mine);
      V = { score: clamp(Math.round(Number(j.score) || 0), 0, 10), verdict: String(j.verdict || ""), priorite: String(j.priorite || ""), dites: String(j.dites || ""), dire: String(j.dire || ""), sophismes: Array.isArray(j.sophismes) ? j.sophismes.map(String).slice(0, 4) : [],
        criteres: crit.map(([id, label]) => { const x = (j.criteres || []).find(k => k.id === id) || {}; const p = String(x.preuve || ""); return { id, label, ok: !!x.ok, note: String(x.note || ""), preuve: nt(p).length > 3 && mt.includes(nt(p)) ? p : "" }; }) };
    } catch (e) { V = null; }
  }
  if (!V) {
    const t = mine, eu = (t.match(/\b(euh|heu|hum)\b/gi) || []).length;
    const has = re => re.test(t);
    const cr = crit.map(([id, label]) => ({ id, label, ok: id === "these" ? has(/\b(je pense|je crois|il faut|ma position|je défends|oui|non)\b/i) : id === "preuves" ? has(/\d|par exemple|selon|en \d{4}/i) : id === "refutation" ? has(/\b(vous dites|certes|mais|pourtant|au contraire|cependant)\b/i) : id === "conclusion" ? has(/\b(c'est pourquoi|c’est pourquoi|donc|en conclusion|en définitive|voilà pourquoi)\b/i) : eu <= 2, note: "", preuve: "" }));
    const ok = cr.filter(k => k.ok).length;
    V = { score: ok * 2, verdict: ok + " critères sur 5 repérés.", criteres: cr, sophismes: [], priorite: (cr.find(k => !k.ok) || { label: "Gardez cette rigueur" }).label, dites: "", dire: "Verdict : " + ok + " critères sur cinq. Priorité : " + (cr.find(k => !k.ok) || { label: "gardez cette rigueur" }).label + ".", local: true };
  }
  r.verdict = V; render(); say([{ text: V.dire || V.verdict }]);
  const P = P15(); P.hist = (P.hist || []).concat([{ n: S.cur.n, k: "debat", s: V.score, at: Date.now(), free: true }]).slice(-300); saveProfile();
  // Le point sur le sujet
  const T = theme(r); let Z = null;
  if (coachIA()) {
    try {
      const j = await V9.ask15("Tu es un expert rigoureux (géopolitique, droit, économie, développement). Fais le POINT EXACT sur le sujet du débat, pour renforcer la culture générale d’un cadre africain francophone.\nMotion : « " + r.motion + " » (thème : " + T.t + ").\nFaits VÉRIFIÉS (au " + K.VERIF + ") à utiliser en priorité : " + (T.faits || []).map(f => f[0] + " [" + f[1] + "]").join(" ; ") +
        "\nAffirmations de l’orateur pendant le débat : « " + mine.slice(0, 3000) + " »\nRègles : n’affirme comme fait établi que ce qui est vérifié ou documenté par une source reconnue que tu nommes ; ajoute « (à vérifier) » à tout fait que tu n’es pas certain de dater exactement ; aucun chiffre inventé ; signale ce qui a pu évoluer depuis ta date de connaissance ; relève ce que l’orateur a dit de faux ou d’imprécis.\nRéponds UNIQUEMENT en JSON : {\"retenir\": [3 phrases courtes à retenir], \"faits\": [{\"texte\": \"…\", \"date\": \"…\", \"source\": \"…\"}] (5 à 7), \"acteurs\": [{\"nom\": \"…\", \"position\": \"…\"}] (3 à 5), \"enjeux\": [3 phrases], \"debats\": [2 controverses ouvertes], \"erreurs\": [{\"dit\": \"citation courte de l’orateur\", \"correction\": \"…\", \"source\": \"…\"}], \"note\": \"ce qui a pu évoluer et la date de connaissance\"}", "default");
      Z = { retenir: (j.retenir || []).map(String).slice(0, 3), faits: (j.faits || []).slice(0, 8), acteurs: (j.acteurs || []).slice(0, 6), enjeux: (j.enjeux || []).map(String).slice(0, 4), debats: (j.debats || []).map(String).slice(0, 3), erreurs: (j.erreurs || []).filter(x => x && x.dit && nt(mine).includes(nt(x.dit))).slice(0, 4), note: String(j.note || "") };
      if (!Z.retenir.length) Z = null;
    } catch (e) { Z = null; }
  }
  if (!Z) Z = { retenir: (T.faits || []).slice(0, 3).map(f => f[0]), faits: (T.faits || []).map(f => ({ texte: f[0], source: f[1] })), acteurs: [], enjeux: [], debats: [], erreurs: [], note: T.faits && T.faits.length ? "" : "Sujet libre : point détaillé disponible dans la version Claude." };
  r.summary = Z; render();
  if (Z.retenir.length) say([{ text: "À retenir. " + Z.retenir.join(" ") }]);
  // Le carnet de culture
  P.carnet = (P.carnet || []).concat([{ at: Date.now(), theme: T.t, motion: r.motion, retenir: Z.retenir, faits: (Z.faits || []).slice(0, 6), erreurs: Z.erreurs, score: V.score }]).slice(-60); saveProfile();
}
// Actions de l'arène et du menu
document.addEventListener("input", e => { const el = e.target; if (!el.dataset || !el.dataset.v17 || !S.cur || !S.cur.practice) return; const r = D(); if (el.dataset.v17 === "motion") { r.motion = el.value.trim(); } if (el.dataset.v17 === "these") r.these = el.value.trim(); });
document.addEventListener("change", e => { const el = e.target; if (el.dataset && el.dataset.v17 && S.cur && S.cur.practice) render(); });
window.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  switch (a) {
    case "v17-train": { stop(); const sel = document.getElementById("v17-sel"); const k = (sel && sel.value) || recommend(); startPractice(k); break; }
    case "v17-debate": { stop(); startPractice("debat"); break; }
    case "v17-again": { stop(); const k = S.cur && S.cur.practice ? S.cur.practice.key : "debat"; startPractice(k); break; }
    case "v17-carnet": { stop(); S.v17carnet = !S.v17carnet; render(); break; }
    case "v17-theme": { stop(); const r = D(); r.theme = b.dataset.v; const T = theme(r); r.motion = T.motions[0] || ""; render(); break; }
    case "v17-motion": { stop(); const r = D(); r.motion = theme(r).motions[Number(b.dataset.i)]; render(); break; }
    case "v17-side": { stop(); const r = D(); r.side = b.dataset.v; render(); break; }
    case "v17-fiche": {
      stop(); const r = D(); if (!r.motion) { toast("Choisissez ou écrivez un sujet."); break; }
      const T = theme(r); r.facts = (T.faits || []).slice(); r.ph = "fiche"; render();
      say([{ text: "Le sujet : " + r.motion + " Vous êtes " + (r.side === "pour" ? "pour" : "contre") + ". Lisez la fiche, préparez votre thèse et deux preuves, puis ouvrez le débat." }]);
      if (!r.facts.length && coachIA()) { r.factsLoading = true; render(); V9.ask15("Donne 5 faits établis, datés et sourcés (source reconnue nommée), utiles pour débattre de : « " + r.motion + " ». Ajoute « (à vérifier) » à tout fait incertain. N’invente aucun chiffre. JSON uniquement : {\"faits\": [[\"fait daté\", \"source\"]]}", "quick").then(j => { if (j && Array.isArray(j.faits)) r.facts = j.faits.filter(f => Array.isArray(f) && f[0]).slice(0, 6).map(f => [String(f[0]), String(f[1] || "") + " · généré par l’IA, non vérifié"]); }).catch(() => { }).finally(() => { r.factsLoading = false; render(); }); }
      break;
    }
    case "v17-turn": {
      stop(); const r = D(); if (r.busy) break; try { Voice.stop(); } catch (_) { } try { speechSynthesis.cancel(); } catch (_) { }
      r.ph = "turns"; r.busy = true; if (V9.Dict15) V9.Dict15.begin();
      userTurn(r).finally(() => { r.busy = false; }); break;
    }
  }
}, true);

// =====================================================================
// 4. L'ACCUEIL : trois entrées, le menu des compétences, le carnet
// =====================================================================
const _home17 = viewHome;
viewHome = function () {
  let h = _home17();
  const m = h.match(/data-act="start" data-n="(\d+)"/); if (m) todayN = Number(m[1]);
  const rec = recommend();
  const opt = k => { const s = stats(k); return '<option value="' + k + '">' + esc(K.NOMS[k]) + (s.lvl ? " · niveau " + s.lvl + "/4" : "") + (s.lastAt ? " · " + ago(s.lastAt) : "") + (s.weak ? " · à corriger" : "") + '</option>'; };
  const sel = '<select id="v17-sel" aria-label="Choisir une compétence"><option value="' + rec + '">★ Recommandé maintenant : ' + esc(K.NOMS[rec]) + '</option>' + K.FAMILLES.map(([f, ks]) => '<optgroup label="' + esc(f) + '">' + ks.map(opt).join("") + '</optgroup>').join("") + '</select>';
  const P = P15(), car = P.carnet || [];
  const cards = '<section class="card v17-entry"><div class="eyebrow">S’entraîner à…</div><p class="small muted">Une compétence, l’expert, un exercice neuf, sa correction : environ 5 minutes, autant de fois que vous voulez.</p>' + sel + '<button class="btn wide big-act2" data-act="v17-train">Commencer l’exercice</button></section>' +
    '<section class="card v17-entry"><div class="eyebrow">Débattre</div><p class="small muted">Face-à-face avec un contradicteur : coups d’État, Russie-Ukraine, démocratie, géopolitique, Iran, votre métier, entretiens ou sujet libre. Puis le point exact sur le sujet.</p><button class="btn wide big-act2" data-act="v17-debate">⚔️ Ouvrir l’arène</button>' +
    (car.length ? '<button class="link small" data-act="v17-carnet">' + (S.v17carnet ? "Fermer" : "Mon carnet de culture (" + car.length + ")") + '</button>' : "") +
    (S.v17carnet ? '<div class="v17-carnet">' + car.slice().reverse().map(x => '<details><summary><b>' + fr(x.motion) + '</b><small>' + esc(new Date(x.at).toLocaleDateString("fr-FR")) + ' · ' + fr(x.theme) + '</small></summary>' + pointHtml({ retenir: x.retenir, faits: x.faits, erreurs: x.erreurs, note: " " }) + '</details>').join("") + '</div>' : "") + '</section>';
  h = h.replace(/(data-act="start"[\s\S]*?<\/section>)/, "$1" + cards);
  return h.replace(/Version 1[3-6]\.0/, "Version " + APP);
};
render();
})();
