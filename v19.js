/* v19 · Accueil désencombré : les réglages et le programme passent dans un seul volet repliable.
   La logique ne change pas ; seule la présentation est regroupée. */
(function () {
  const APP = "19.0";
  if (window.V9) V9.version = APP;
  let ouvert = false;
  try { ouvert = localStorage.getItem("v19-more") === "1"; } catch (e) {}
  const PIECES = [
    /<section class="card v11-prep">[\s\S]*?<\/section>/,
    /<details class="card v11-rdv"[^>]*>[\s\S]*?<\/details>/,
    /<section class="card v15-week">[\s\S]*?<\/section>/,
    /<section class="card v15-voice">[\s\S]*?<\/section>/
  ];
  const _home19 = viewHome;
  viewHome = function () {
    let h = _home19.apply(this, arguments);
    const pris = [];
    for (const re of PIECES) {
      const m = h.match(re);
      if (m) { pris.push(m[0].replace(/class="card /, 'class="v19-sub ')); h = h.replace(m[0], ""); }
    }
    if (pris.length) {
      const volet = '<details class="card v19-more"' + (ouvert ? " open" : "") + '><summary><div><span>Réglages et programme</span><small>Studio, voix du coach, semaine, rendez-vous</small></div></summary>' + pris.join("") + '</details>';
      h = /<p class="v13-ver/.test(h) ? h.replace(/(<p class="v13-ver)/, volet + "$1") : h + volet;
    }
    return h.replace(/Version 1\d\.0/, "Version " + APP);
  };
  document.addEventListener("toggle", e => {
    const d = e.target;
    if (d && d.classList && d.classList.contains("v19-more")) { ouvert = d.open; try { localStorage.setItem("v19-more", ouvert ? "1" : "0"); } catch (x) {} }
  }, true);
  try { if (typeof S !== "undefined" && S.route === "home" && typeof render === "function") render(); } catch (e) {}
})();
