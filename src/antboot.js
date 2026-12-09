/* ANT · carrega a plataforma só quando alguém clica em [data-ant] */
(function () {
  "use strict";
  var W = window, D = document, me = D.querySelector('script[src*="antboot.js"]'), src = me ? me.src : "";
  var V = (src.match(/\?v=([^&]+)/) || [])[1] || "1", B = src ? src.replace(/antboot\.js.*$/, "") : "assets/js/", P = null;
  function js(u) { return new Promise(function (ok, no) { var e = D.createElement("script"); e.src = u; e.onload = ok; e.onerror = no; D.head.appendChild(e); }); }
  function css(u) { return new Promise(function (ok) { var l = D.createElement("link"); l.rel = "stylesheet"; l.href = u; l.onload = ok; l.onerror = ok; D.head.appendChild(l); }); }
  function load() {
    if (!P) P = Promise.all([css(B.replace(/js\/$/, "css/") + "ant.css?v=" + V), js(B + "ant-data.js?v=" + V)]).then(function () { return js(B + "ant.js?v=" + V); }).catch(function (e) { P = null; throw e; });
    return P;
  }
  function go(btn) { if (btn) btn.classList.add("busy"); return load().then(function () { if (btn) btn.classList.remove("busy"); W.__ANT.open(); }, function () { if (btn) btn.classList.remove("busy"); }); }
  D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-ant]"); if (!b) return; e.preventDefault(); go(b); });
  W.__openANT = function () { return go(null); };
  /* link direto: ...?ant ou ...#ant abre a plataforma */
  function deep() { return /^#ant$/i.test(W.location.hash) || /[?&]ant(=|&|$)/i.test(W.location.search); }
  function auto() { if (deep()) go(null); }
  if (D.readyState === "complete") auto(); else W.addEventListener("load", auto);
  W.addEventListener("hashchange", function () { if (/^#ant$/i.test(W.location.hash)) go(null); });
})();
