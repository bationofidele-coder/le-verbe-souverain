// ===== Le Verbe Souverain · v18 · le contrat du lendemain =====
// Formule gagnante de l'ARENA 3 (« Le contrat du lendemain », greffée de « La boucle de maîtrise ») :
// - Trois rythmes : la priorité (une correction) change quand elle est maîtrisée ; le fil (le sujet) dure
//   2 à 4 jours (découvrir, approfondir, transférer, clore) ; la méthode change selon le besoin.
// - En fin de séance : « Demain », trois choix motivés (approfondir, prolonger, mon sujet), un recommandé.
// - Le choix est préparé tout de suite ; le lendemain s'ouvre sur « Hier → Aujourd'hui » et un rappel de mémoire.
// « Le sujet peut changer, la correction voyage avec vous. »
(function () {
"use strict";
const V9 = window.V9, K15 = window.V15C, C = V9.C15 || {};
const APP = "18.0"; V9.version = APP;
const P15 = () => V9.P15();
const fr = t => esc(t).replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");
const coachIA = () => !!(C.sample && !C.sampleOff);
const say = (l, f) => V9.coachSay16 ? V9.coachSay16(l, f) : (f && f());
const ETAPES = ["Découvrir", "Approfondir", "Transférer", "Clore"];
const METHODES = ["prep", "psa", "recit", "tas"];
const MNOM = { prep: "PREP", psa: "Problème · Solution · Action", recit: "Récit en 5 temps", tas: "Thèse · Antithèse · Synthèse" };
const inPack = c => !!(c && c.info && c.info.pack && c.info.pack.track);
const nt = s => norm(String(s || "")).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const DAY = 864e5;

// =====================================================================
// 1. LES DONNÉES : le contrat et les fils
// =====================================================================
const contrat = () => P15().contrat || null;
const fils = () => { const P = P15(); P.fils = P.fils || []; return P.fils; };
function weakestMethod() {
  const H = (P15().hist || []).filter(h => /^methode:/.test(h.k));
  const avg = m => { const L = H.filter(h => h.k === "methode:" + m).slice(-4); return L.length ? L.reduce((a, h) => a + h.s, 0) / L.length : -1; };
  const notYet = METHODES.filter(m => avg(m) < 0); if (notYet.length) return notYet[0];
  return METHODES.slice().sort((a, b) => avg(a) - avg(b))[0];
}
// Ce que la séance d'aujourd'hui a produit : sujets, scores, correction
function today(c) {
  const V = c.res.v15 || {}, cont = V.content || {}, bs = [];
  for (let i = 0; i < 3; i++) { const r = c.res["b" + i]; if (r && r.fb1) bs.push({ s: r.fb2 ? r.fb2.score : r.fb1.score, corr: (r.fb2 || r.fb1).corriger, app: r.fb2 ? r.fb2.appliquee : undefined }); }
  const worst = bs.slice().sort((a, b) => a.s - b.s)[0];
  return { sujet: cont.methode ? cont.methode.sujet : (cont.entretien ? "Entretien d’embauche" : ""), m: cont.methode ? cont.methode.m : null, worst: worst ? worst.s : null, corriger: (V.sum && V.sum.corriger) || (worst && worst.corr) || "", bs };
}

// =====================================================================
// 2. L'ÉCRAN « DEMAIN » : trois choix motivés, un recommandé, choix en un geste
// =====================================================================
function localOptions(c) {
  const T = today(c), K0 = contrat(), fil = K0 && K0.fil && K0.choix === "A" ? K0.fil : { titre: T.sujet || "votre sujet du jour", etape: 1 };
  const etape = Math.min(4, (fil.etape || 1) + 1), m = weakestMethod();
  const corr = String(T.corriger || "remplacer chaque « euh » par un silence").replace(/[.\s]+$/, "");
  const vois = K15.SUBJ[m] ? K15.SUBJ[m][((c.n || 1) + 1) % K15.SUBJ[m].length].s : "Un sujet voisin de votre métier";
  const A = etape >= 3 ? { k: "A", titre: "Transférer", sujet: "En entretien : « Que feriez-vous concrètement sur " + (T.sujet || "ce sujet") + " ? »", methode: "prep", pourquoi: "Vous avez compris et débattu ce sujet : il est temps de le transformer en réponse d’entretien.", pont: "Même sujet, nouveau terrain : l’entretien." }
    : { k: "A", titre: "Approfondir", sujet: T.sujet || "Le sujet du jour", methode: "tas", pourquoi: (T.worst != null ? "Score " + T.worst + "/10 : on consolide. " : "") + "Même sujet, face à l’objection la plus forte.", pont: "Vous gardez le sujet et vous travaillez la correction : " + corr + "." };
  const B = { k: "B", titre: "Prolonger", sujet: vois, methode: m, pourquoi: "Sujet voisin, même correction : prouver qu’elle tient ailleurs.", pont: "Nouveau terrain, même muscle : " + corr + "." };
  const reco = T.worst != null && T.worst < 6 ? "A" : "B";
  return { options: [A, B], reco, critere: corr, si_alors: "Si je sens venir un « euh », alors je marque une seconde de silence.", fil: Object.assign({}, fil, { etape }) };
}
async function makeOptions(c) {
  const r = R("demain"); if (r.options || r.loading) return;
  r.loading = true;
  let out = null;
  if (coachIA()) {
    const T = today(c), K0 = contrat(), P = P15();
    try {
      const j = await V9.ask15("Tu es le coach. " + V9.PROFIL15 + "\nSéance d’aujourd’hui : sujet « " + (T.sujet || "?") + " »" + (T.m ? " (méthode " + MNOM[T.m] + ")" : "") + " ; scores des blocs : " + T.bs.map(b => b.s).join(", ") + " ; correction prioritaire : « " + T.corriger + " »." + (K0 && K0.fil ? " Fil en cours : « " + K0.fil.titre + " », étape " + (K0.fil.etape || 1) + " sur 4 (découvrir, approfondir, transférer, clore)." : "") +
        "\nDomaines de l’orateur : sécurité alimentaire et humanitaire ; géopolitique (coups d’État, Russie-Ukraine, démocratie, Iran et droits humains, géopolitique mondiale) ; entretiens d’embauche internationaux. Sujets déjà traités : " + (P.subj || []).slice(-10).join(" ; ") +
        "\nPropose DEUX options pour la séance de demain : A = approfondir le même sujet sous un nouvel angle (ou, à l’étape 3 ou plus, le transférer en question d’entretien ou en plaidoyer) ; B = un sujet voisin qui garde la même correction. Chaque option : un sujet précis, une méthode parmi prep, psa, recit, tas (privilégie " + weakestMethod() + " si pertinent), un « pourquoi » de 20 mots maximum et un « pont » de 20 mots maximum qui cite le sujet d’aujourd’hui ou la correction. Donne aussi un critère observable pour la correction et une intention « si…, alors… ».\nRéponds UNIQUEMENT en JSON : {\"options\": [{\"k\": \"A\", \"titre\": \"Approfondir|Transférer\", \"sujet\": \"…\", \"methode\": \"prep|psa|recit|tas\", \"pourquoi\": \"…\", \"pont\": \"…\"}, {\"k\": \"B\", \"titre\": \"Prolonger\", …}], \"reco\": \"A|B\", \"critere\": \"…\", \"si_alors\": \"Si …, alors …\"}", "quick");
      const ok = j && Array.isArray(j.options) && j.options.length >= 2 && j.options.every(o => o.sujet && o.pont && METHODES.includes(o.methode));
      if (ok) { const L = localOptions(c); out = { options: j.options.slice(0, 2).map((o, i) => ({ k: i ? "B" : "A", titre: String(o.titre || (i ? "Prolonger" : "Approfondir")), sujet: String(o.sujet), methode: o.methode, pourquoi: String(o.pourquoi || ""), pont: String(o.pont) })), reco: j.reco === "A" ? "A" : "B", critere: String(j.critere || L.critere), si_alors: /^si /i.test(String(j.si_alors || "")) ? String(j.si_alors) : L.si_alors, fil: L.fil }; }
    } catch (e) { out = null; }
  }
  if (!out) out = localOptions(c);
  Object.assign(r, out); r.loading = false; saveSess(); render();
}
function demainHtml(c) {
  const r = R("demain");
  let h = '<div class="v18-demain"><div class="v18-dh"><span>Demain</span><b>Choisissez votre prochain cours</b><small>Le sujet peut changer, la correction voyage avec vous.</small></div>';
  if (!r.options) return h + '<div class="v15-wait"><span class="pulse"></span><b>Le coach prépare vos options…</b></div></div>';
  h += r.options.map(o => '<button class="v18-opt' + (r.choix === o.k ? " on" : "") + '" data-act="v18-choix" data-k="' + o.k + '"><span class="v18-k">' + o.k + (r.reco === o.k ? " ★" : "") + '</span><b>' + fr(o.titre) + ' · ' + fr(o.sujet) + '</b><small>' + fr(o.pourquoi) + '</small><i>' + fr(MNOM[o.methode] || "") + ' · ' + fr(o.pont) + '</i></button>').join("");
  h += '<div class="v18-opt v18-libre' + (r.choix === "C" ? " on" : "") + '"><span class="v18-k">C</span><b>Mon sujet</b><input type="text" data-v18="libre" maxlength="160" placeholder="Ex. : la souveraineté alimentaire face aux importations de riz" value="' + esc(r.libre || "") + '"><button class="btn sm" data-act="v18-choix" data-k="C">Choisir ce sujet</button></div>';
  if (r.choix) h += '<div class="v18-ok">✓ ' + (r.prepState === "ok" ? "Contrat noté et préparé." : r.prepState === "wait" ? "Contrat noté. Le coach prépare votre cours…" : "Contrat noté.") + '<span>' + fr(r.si_alors || "") + '</span></div>';
  return h + '</div>';
}
const _fin18 = CARD.fin;
CARD.fin = function (c, info, cd) {
  let h = _fin18(c, info, cd); if (!inPack(c) || c.practice) return h;
  if (R("fin").sum) { makeOptions(c); h = h.replace(/<div class="v15-row say"><span>Demain<\/span>[\s\S]*?<\/div>/, "").replace(/(<button class="btn wide big-act2 v14-prim"[^>]*data-act="close")/, demainHtml(c) + "$1"); }
  return h;
};
// Le choix, en un geste ; la préparation part tout de suite
async function choose(c, k) {
  const r = R("demain"); let o = r.options.find(x => x.k === k);
  if (k === "C") { const t = (r.libre || "").trim(); if (t.length < 4) { toast("Écrivez d’abord votre sujet."); return; } o = { k: "C", titre: "Mon sujet", sujet: t, methode: weakestMethod(), pourquoi: "Vous l’avez choisi.", pont: "" }; }
  if (!o) return;
  r.choix = k; r.prepState = "wait"; saveSess(); render();
  const T = today(c), prev = contrat(), sameFil = k === "A" && prev && prev.fil;
  const fil = k === "A" ? (r.fil || { titre: T.sujet, etape: 2 }) : { titre: o.sujet, etape: 1 };
  if (k !== "A" && prev && prev.fil) { const F = fils(); F.push({ titre: prev.fil.titre, fin: Date.now(), etape: prev.fil.etape }); P15().fils = F.slice(-30); }
  const K0 = { n: c.n, at: Date.now(), statut: "choisi", fil: { titre: fil.titre || o.sujet, etape: fil.etape || 1 }, corriger: T.corriger, critere: r.critere || T.corriger, si_alors: r.si_alors || "", choix: k, option: o, reco: r.reco, auto: false, hier: { sujet: T.sujet, these: "" }, prepare: null };
  P15().contrat = K0; saveProfile();
  say([{ text: "Contrat noté. Demain : " + o.sujet + ". " + (r.si_alors || "") }]);
  await prepareContrat(K0, o, T);
  r.prepState = K0.prepare ? "ok" : "fail"; saveSess(); render();
}
// Préparation immédiate du cours de demain
async function prepareContrat(K0, o, T) {
  const m = METHODES.includes(o.methode) ? o.methode : weakestMethod(), M = K15.M[m];
  let p = null;
  if (coachIA()) {
    try {
      const j = await V9.ask15("Tu prépares le cours de DEMAIN d’un orateur. " + V9.PROFIL15 + "\nAujourd’hui : « " + (T.sujet || "?") + " » ; correction prioritaire : « " + K0.corriger + " ». Il a choisi pour demain : " + o.titre + " — « " + o.sujet + " »." + (o.k === "C" ? " C’est son sujet libre : écris le pont avec aujourd’hui." : " Pont proposé : « " + o.pont + " ».") +
        "\nMéthode de demain : " + M.t + " (" + M.long + "). Rédige une réponse modèle sur ce sujet, une phrase par partie (" + M.parts.map(x => x[0]).join(", ") + "), avec uniquement des faits vérifiables ou formulés prudemment, sans chiffre inventé.\nRéponds UNIQUEMENT en JSON : {\"objectif\": \"l’objectif de demain, une phrase\", \"pourquoi\": \"pourquoi ce cours suit celui d’aujourd’hui, une phrase\", \"lien\": \"Hier …, aujourd’hui …, parce que …\", \"rappel_q\": \"une question de rappel actif sur la séance d’aujourd’hui\", \"methode\": {\"sujet\": \"" + o.sujet.replace(/"/g, "'") + "\", \"guide\": [" + M.parts.length + " phrases]}}", "default");
      if (j && j.methode && Array.isArray(j.methode.guide) && j.methode.guide.length === M.parts.length) p = { objectif: String(j.objectif || ""), pourquoi: String(j.pourquoi || ""), lien: String(j.lien || ""), rappel_q: String(j.rappel_q || ""), methode: { m, sujet: String(j.methode.sujet || o.sujet), guide: j.methode.guide.map(String) } };
    } catch (e) { p = null; }
  }
  if (!p) {
    const bank = K15.SUBJ[m] || [], same = bank.find(s => nt(s.s) === nt(o.sujet));
    p = { objectif: "Appliquer la correction « " + K0.corriger + " » sur un nouveau discours.", pourquoi: o.pourquoi, lien: "Hier : « " + (T.sujet || "votre sujet") + " ». Aujourd’hui : « " + o.sujet + " ». " + (o.pont || "Même correction, nouveau terrain."), rappel_q: "De mémoire : que deviez-vous corriger, et quelle était votre idée principale hier ?", methode: { m, sujet: o.sujet, guide: same ? same.g : M.parts.map(x => x[1] + " " + x[2]) } };
  }
  K0.prepare = p; K0.statut = "prepare"; P15().contrat = K0; saveProfile();
}
// Terminer sans choisir : l'option recommandée s'applique, et le coach le dit
const _close18 = closeSession;
closeSession = async function () {
  const c = S.cur;
  if (c && inPack(c) && !c.practice) {
    const r = c.res.demain;
    if (r && r.options && !r.choix) { const o = r.options.find(x => x.k === r.reco) || r.options[0]; try { await choose(c, o.k); } catch (e) { } const K0 = contrat(); if (K0) { K0.auto = true; saveProfile(); } toast("Vous n’aviez pas choisi : j’ai retenu l’option recommandée (" + o.titre + "). Vous pourrez la changer."); }
  }
  return _close18.apply(this, arguments);
};

// =====================================================================
// 3. LE LENDEMAIN : « Hier → Aujourd'hui », rappel de mémoire, objectif
// =====================================================================
const active = c => { const K0 = V9.contratDu15 ? V9.contratDu15(c) : null; return K0 && !c.express && !c.practice ? K0 : null; };
const _bc18 = buildCards;
buildCards = function (c) {
  const C0 = _bc18(c); if (!inPack(c) || c.practice) return C0;
  const K0 = active(c); if (!K0) return C0;
  const iM = C0.findIndex(x => x.k === "meteo");
  C0.splice(iM >= 0 ? iM + 1 : 0, 0, { k: "lien", B: "A", act: 1, sec: 70, t: "Hier → Aujourd’hui" });
  const v = C0.find(x => x.k === "video"); if (v) v.sec = 120;
  const blks = C0.filter(x => x.k === "blk"), rest = C0.filter(x => x.k !== "blk").reduce((a, x) => a + x.sec, 0);
  if (blks.length) { const each = Math.max(290, Math.min(360, Math.floor((1795 - rest) / blks.length))); blks.forEach(x => { x.sec = each; }); }
  return C0;
};
CARD.lien = function (c) {
  const K0 = active(c) || contrat(), r = R("lien"), p = (K0 && K0.prepare) || {};
  const days = K0 ? Math.floor((Date.now() - K0.at) / DAY) : 0;
  let h = '<div class="v15-head"><div class="v15-ic">🔗</div><div class="v15-k">HIER → AUJOURD’HUI</div><h2 class="v15-t">' + fr(p.methode ? p.methode.sujet : "") + '</h2><p class="v15-l">' + fr(p.objectif || "") + '</p></div>';
  h += '<div class="v18-fil"><div><span>Hier' + (days > 1 ? " (il y a " + days + " jours)" : "") + '</span><b>' + fr((K0 && K0.hier && K0.hier.sujet) || "—") + '</b></div><div><span>Aujourd’hui · ' + fr(ETAPES[Math.min(3, ((K0 && K0.fil && K0.fil.etape) || 1) - 1)]) + '</span><b>' + fr(p.methode ? p.methode.sujet : "") + '</b></div></div>';
  h += '<div class="v15-row v18-why"><span>Pourquoi ce cours</span>' + fr(p.lien || p.pourquoi || "") + '</div>';
  h += '<div class="v15-row fix"><span>La correction qui voyage</span><b>' + fr((K0 && K0.corriger) || "") + '</b>' + (K0 && K0.si_alors ? '<small class="v18-si">' + fr(K0.si_alors) + '</small>' : "") + '</div>';
  if (r.fb) return h + '<div class="v12-done">✓ ' + fr(r.fb) + '<span>Rappel : ' + r.score + ' sur 2.</span></div>';
  return h + '<div class="v15-now-box"><b>De mémoire</b><p>' + fr(p.rappel_q || "Que deviez-vous corriger, et quelle était votre idée principale hier ?") + '</p></div><button class="btn wide big-act2 v14-prim" data-keep="1" data-noskip="1" data-act="v18-rappel">🎙️ Je me rappelle · ' + (days >= 2 ? "60" : "30") + ' s</button>';
};
async function rappel(c) {
  const K0 = active(c) || contrat(), r = R("lien"), p = (K0 && K0.prepare) || {}, days = K0 ? Math.floor((Date.now() - K0.at) / DAY) : 0;
  const res = await V9.REC15({ id: "v18r", video: false, sec: days >= 2 ? 60 : 30, lab: "De mémoire", txt: p.rappel_q || "" });
  if (res.cancelled) return render();
  const t = res.text || "";
  let score = 0, fb = "";
  if (coachIA() && t.split(/\s+/).length > 3) {
    try { const j = await V9.ask15("Rappel actif d’un orateur. Ce qu’il devait retenir : correction « " + K0.corriger + " » ; sujet d’hier « " + ((K0.hier && K0.hier.sujet) || "") + " ». Ce qu’il a dit de mémoire : « " + t.slice(0, 1200) + " ». Note de 0 à 2 (2 = correction et idée retrouvées) et confirme en une phrase, sans complaisance. JSON : {\"score\": 0, \"fb\": \"…\"}", "quick"); score = clamp(Math.round(Number(j.score) || 0), 0, 2); fb = String(j.fb || ""); } catch (e) { }
  }
  if (!fb) { const words = nt(K0.corriger).split(" ").filter(w => w.length > 4), hit = words.filter(w => nt(t).includes(w)).length; score = !t ? 0 : hit >= Math.max(1, Math.ceil(words.length / 3)) ? 2 : hit ? 1 : 0; fb = score === 2 ? "Correction retrouvée : vous la portez avec vous aujourd’hui." : "La correction d’hier était : « " + K0.corriger + " ». Gardez-la en tête."; }
  r.score = score; r.fb = fb; r.text = t;
  const F = P15(); F.rappels = (F.rappels || []).concat([{ at: Date.now(), s: score }]).slice(-60);
  K0.used = c.n; K0.statut = "honore"; saveProfile(); saveSess(); render();
  say([{ text: fb + " Objectif du jour : " + (p.objectif || "") }], () => setTimeout(() => { const s = S.cur; if (s && buildCards(s)[s.card || 0].k === "lien") V9.Flow.after(2500); }, 800));
}
// À l'arrivée sur « Hier → Aujourd'hui » : le coach fait le lien, puis pose la question
const _cg18 = cardGo;
cardGo = function (i, auto = true) {
  _cg18(i, auto);
  const c = S.cur; if (!c || !auto || !inPack(c)) return;
  const cd = buildCards(c)[c.card || 0]; if (!cd || cd.k !== "lien" || R("lien").fb) return;
  const K0 = active(c) || contrat(), p = (K0 && K0.prepare) || {};
  setTimeout(() => say([{ text: (p.lien || "") + " " + (p.objectif ? "Objectif : " + p.objectif : "") }, { text: "D’abord, de mémoire. " + (p.rappel_q || "") + " Touchez « Je me rappelle »." }]), 450);
};
// Garder le contrat actif pendant toute la séance où il est honoré
const _ss18 = startSession;
startSession = async function () { const r = await _ss18.apply(this, arguments); const c = S.cur, K0 = contrat(); if (c && K0 && K0.statut === "prepare" && K0.n !== c.n && !c.express) { K0.used = c.n; saveProfile(); } return r; };

// =====================================================================
// 4. ACTIONS ET ACCUEIL
// =====================================================================
document.addEventListener("input", e => { const el = e.target; if (el.dataset && el.dataset.v18 === "libre" && S.cur) R("demain").libre = el.value; });
window.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (a === "v18-choix") { stop(); if (S.cur) choose(S.cur, b.dataset.k); }
  if (a === "v18-rappel") { stop(); if (!S.cur) return; try { Voice.stop(); } catch (_) { } if (V9.Dict15) V9.Dict15.begin(); rappel(S.cur); }
}, true);
const _home18 = viewHome;
viewHome = function () {
  let h = _home18();
  const K0 = contrat(), P = P15();
  if (K0 && K0.prepare && Date.now() - K0.at < 7 * DAY && K0.statut !== "honore") {
    h = h.replace(/(<section class="card[^"]*">)/, '<section class="card v18-home"><div class="eyebrow">Votre cours du jour · contrat d’hier</div><h3>' + fr(K0.prepare.methode.sujet) + '</h3><p class="small">' + fr(K0.prepare.lien || K0.prepare.pourquoi || "") + '</p><p class="small muted">Méthode : ' + fr(MNOM[K0.prepare.methode.m] || "") + ' · Correction : ' + fr(K0.corriger || "") + '</p></section>$1');
  }
  // Les 3 indicateurs de continuité
  const R0 = (P.rappels || []).slice(-10), rap = R0.length ? Math.round(R0.filter(x => x.s === 2).length / R0.length * 100) : null;
  const fl = fils().length;
  if (R0.length || fl) h = h.replace(/(<p class="v13-ver)/, '<section class="card v18-ind"><div class="eyebrow">Continuité</div><div class="v18-kpi"><div><b>' + (rap == null ? "—" : rap + " %") + '</b><span>rappels réussis</span></div><div><b>' + fl + '</b><span>sujets menés</span></div><div><b>' + (K0 && K0.fil ? fr(ETAPES[Math.min(3, (K0.fil.etape || 1) - 1)]) : "—") + '</b><span>étape du fil</span></div></div></section>$1');
  return h.replace(/Version 1[3-7]\.0/, "Version " + APP);
};
render();
})();
