/* Quiz de Cápsulas · minigame dentro do portfólio (sem marca).
   Três ritmos: rápido (7), médio (13) e completo (20). A cena 3D acompanha cada resposta. */
(function () {
  "use strict";
  var W = window, D = document, V = (D.querySelector('script[src*="quiz.js"]') || {}).src || "";
  var VER = (V.match(/\?v=([^&]+)/) || [])[1] || "1";
  var BASE = V ? V.replace(/quiz\.js.*$/, "") : "assets/js/";
  function $(s, c) { return (c || D).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lang() { var l = (W.__lang || D.documentElement.lang || "pt").slice(0, 2); return ["pt", "en", "es", "it", "fr"].indexOf(l) > -1 ? l : "pt"; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var reduce = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- sabores (sem marca) ---------- */
  var F = [
    { id: "espresso", c: "#1E1E22", base: "coffee", int: 9, sweet: 1, milk: 0, notes: ["roast"] },
    { id: "classico", c: "#7A4A26", base: "coffee", int: 6, sweet: 2, milk: 1, notes: ["roast", "caramel"] },
    { id: "descafeinado", c: "#5E7FA3", base: "coffee", int: 5, sweet: 2, milk: 1, notes: [], decaf: true },
    { id: "cappuccino", c: "#C9A27A", base: "coffee", int: 5, sweet: 4, milk: 7, notes: ["foam"] },
    { id: "latte", c: "#E3D3BA", base: "coffee", int: 3, sweet: 4, milk: 9, notes: [], iced: true },
    { id: "mocha", c: "#4A2A1A", base: "mix", int: 4, sweet: 7, milk: 6, notes: ["chocolate"], iced: true },
    { id: "chocolate", c: "#5A2E1C", base: "choc", int: 1, sweet: 8, milk: 8, notes: ["chocolate"], nocaf: true },
    { id: "docedeleite", c: "#C68A3E", base: "mix", int: 3, sweet: 9, milk: 8, notes: ["caramel"] },
    { id: "caramelo", c: "#D9792B", base: "coffee", int: 4, sweet: 8, milk: 6, notes: ["caramel"], iced: true },
    { id: "avela", c: "#8A5A33", base: "coffee", int: 5, sweet: 6, milk: 5, notes: ["nutty"] },
    { id: "pistache", c: "#8DB463", base: "mix", int: 3, sweet: 7, milk: 7, notes: ["nutty"] },
    { id: "baunilha", c: "#EDD27E", base: "coffee", int: 4, sweet: 7, milk: 6, notes: ["vanilla"], iced: true }
  ];
  var FLAVORED = ["caramelo", "baunilha", "avela", "pistache", "docedeleite", "mocha"];

  /* ---------- efeito de cada resposta no perfil ---------- */
  function add(P, k, v) { P[k] = clamp(P[k] + v, 0, 10); }
  function note(P, n, v) { P.notes[n] = (P.notes[n] || 0) + (v === undefined ? 1 : v); }
  function bonus(P, id, v) { P.bonus[id] = (P.bonus[id] || 0) + v; }
  var E = [
    [function (P) { P.base = "coffee"; P.milk = 0; }, function (P) { P.base = "coffee"; P.milk = 7; }, function (P) { P.base = "choc"; P.milk = 7; P.sweet = Math.max(P.sweet, 6); }, function (P) { P.base = "mix"; P.milk = 5; }],
    [2, 5, 7, 9].map(function (v) { return function (P) { P.int = v; }; }),
    [0, 3, 6, 9].map(function (v) { return function (P) { P.sweet = v; }; }),
    ["morning", "afternoon", "night", "all"].map(function (v) { return function (P) { P.moment = v; }; }),
    ["chocolate", "caramel", "nutty", "vanilla"].map(function (v) { return function (P) { note(P, v, 2); }; }),
    ["short", "medium", "long"].map(function (v) { return function (P) { P.size = v; }; }),
    ["energy", "any", "decaf"].map(function (v) { return function (P) { P.caf = v; }; }),
    [function (P) { add(P, "int", 1); add(P, "milk", -1); }, function (P) { add(P, "milk", 1.5); }, function (P) { add(P, "int", -1); add(P, "milk", -1); }, function (P) { add(P, "milk", 2); bonus(P, "cappuccino", 6); }],
    [function (P) { add(P, "milk", -3); }, function (P) { add(P, "milk", 2); bonus(P, "latte", 5); }, function (P) { add(P, "milk", 1); bonus(P, "cappuccino", 8); }, function (P) { add(P, "sweet", 2.5); }],
    [function (P) { add(P, "int", 1); P.size = "short"; bonus(P, "espresso", 4); }, function (P) { add(P, "milk", 1.5); }, function (P) { add(P, "sweet", 2); }],
    [2, 4, 7, 9].map(function (v) { return function (P) { P.int = (P.int + v) / 2; }; }),
    ["hot", "iced", "any"].map(function (v) { return function (P) { P.temp = v; }; }),
    ["classic", "explore", "mood"].map(function (v) { return function (P) { P.explore = v; }; }),
    [function (P) { add(P, "int", 0.5); note(P, "chocolate"); }, function (P) { add(P, "sweet", 1); note(P, "chocolate"); }, function (P) { add(P, "sweet", 1.5); note(P, "vanilla"); }, function (P) { note(P, "nutty"); bonus(P, "avela", 6); }],
    [function (P) { note(P, "nutty"); }, function (P) { note(P, "nutty"); bonus(P, "pistache", 10); }, function (P) { note(P, "nutty"); bonus(P, "avela", 10); }, function (P) { note(P, "nutty", -2); }],
    [function (P) { P.milk = (P.milk + 5) / 2; P.int = (P.int + 4) / 2; bonus(P, "classico", 4); bonus(P, "latte", 3); }, function (P) { P.int = (P.int + 8) / 2; bonus(P, "espresso", 8); }, function (P) { bonus(P, "cappuccino", 8); }, function (P) { if (P.base === "coffee") P.base = "mix"; bonus(P, "chocolate", 8); bonus(P, "mocha", 4); }],
    [function (P) { add(P, "int", 0.5); note(P, "roast"); }, function (P) { note(P, "vanilla"); }, function (P) { note(P, "caramel"); }, function (P) { note(P, "chocolate"); }],
    [function (P) { add(P, "int", 0.5); bonus(P, "espresso", 5); }, function (P) { add(P, "sweet", 1.5); }, function (P) { bonus(P, "descafeinado", 8); bonus(P, "chocolate", 3); }],
    [function (P) { add(P, "milk", 1.5); }, function (P) { add(P, "int", 1.5); }, function (P) { add(P, "sweet", 1.5); bonus(P, "docedeleite", 8); }],
    [function (P) { add(P, "int", 1.5); }, function (P) { add(P, "sweet", 1.5); }, function (P) { add(P, "milk", 1); bonus(P, "cappuccino", 3); bonus(P, "latte", 3); }, function (P) { add(P, "int", -1); bonus(P, "descafeinado", 3); bonus(P, "latte", 3); }]
  ];
  function score(P) {
    var res = F.map(function (f) {
      var s = 100 - 3.2 * Math.abs(f.int - P.int) - 2.9 * Math.abs(f.sweet - P.sweet) - 2.7 * Math.abs(f.milk - P.milk);
      if (P.base === "choc") { if (f.id === "chocolate") s += 24; else if (f.id === "mocha" || f.id === "docedeleite") s += 10; else if (f.base === "coffee" && f.milk <= 2) s -= 24; }
      if (P.base === "coffee" && P.milk <= 1) { if (f.id === "chocolate") s -= 24; else if (f.base !== "coffee") s -= 8; }
      if (P.base === "mix" && f.base === "mix") s += 8;
      f.notes.forEach(function (n) { var c = P.notes[n] || 0; s += 6 * clamp(c, -2, 3); });
      if (P.moment === "night") { if (!f.decaf && !f.nocaf && f.int >= 6) s -= 14; if (f.decaf) s += 10; if (f.nocaf) s += 6; }
      if (P.moment === "morning" && f.int >= 6) s += 4;
      if (P.caf === "decaf") { s += f.decaf ? 22 : f.nocaf ? 8 : -8; }
      if (P.caf === "energy") { if (f.decaf) s -= 15; if (f.nocaf) s -= 10; }
      if (P.size === "short") s += f.id === "espresso" ? 6 : f.milk >= 8 ? -3 : 0;
      if (P.size === "long" && (f.id === "classico" || f.id === "latte" || f.id === "descafeinado")) s += 5;
      if (P.temp === "iced" && f.iced) s += 5;
      if (P.explore === "classic" && ["classico", "espresso", "cappuccino", "latte"].indexOf(f.id) > -1) s += 6;
      if (P.explore === "explore" && FLAVORED.indexOf(f.id) > -1) s += 6;
      s += P.bonus[f.id] || 0;
      return { f: f, s: s };
    }).sort(function (a, b) { return b.s - a.s; });
    var prev = 99;
    return res.slice(0, 3).map(function (r, i) { var p = clamp(Math.round(r.s), 62, i ? prev - 1 : 98); prev = p; return { f: r.f, pct: p }; });
  }

  /* ---------- jornadas (uma cena por pergunta) ---------- */
  var MODES = [
    { n: 7, beats: ["choose", "insert", "heat", "extract", "crema", "milk", "serve"] },
    { n: 13, beats: ["shelf", "pick", "checkout", "carry", "home", "open", "choose", "insert", "heat", "extract", "crema", "milk", "serve"] },
    { n: 20, beats: ["seed", "grow", "flower", "ripe", "harvest", "dry", "sacks", "truck", "roast", "grind", "fill", "seal", "pack", "shelf", "home", "open", "insert", "extract", "milk", "serve"] }
  ];
  var REC = 1; /* modo recomendado: médio */

  /* ---------- estado ---------- */
  var root, stage = null, stageP = null, data = null, dataP = null, S = { screen: "intro", mode: REC, i: 0, answers: [], res: null }, lastFocus = null, busy = false;
  function TX() { return data ? data[lang()] : null; }

  function loadData() {
    if (data) return Promise.resolve(data);
    if (dataP) return dataP;
    dataP = new Promise(function (ok, no) {
      var s = D.createElement("script"); s.src = BASE + "quiz-data.js?v=" + VER; s.onload = function () { data = W.QZD; ok(data); }; s.onerror = no; D.head.appendChild(s);
    });
    return dataP;
  }
  function loadStage() {
    if (stageP) return stageP;
    var cv = $("#cqCanvas", root);
    stageP = import(BASE + "quiz3d.js?v=" + VER).then(function (m) {
      try { stage = m.createStage(cv, { first: "choose" }); stage.start(); root.classList.add("has3d"); } catch (e) { root.classList.add("no3d"); }
      return stage;
    }).catch(function () { root.classList.add("no3d"); return null; });
    return stageP;
  }
  function beat(key) {
    var t = TX(); var lbl = $(".cq-beat", root);
    if (t && lbl) { lbl.classList.remove("in"); void lbl.offsetWidth; lbl.textContent = t.beats[key] || ""; lbl.classList.add("in"); }
    root.setAttribute("data-beat", key);
    if (stage) stage.setBeat(key, S.res ? (S.res[0].f.milk > 4 ? 1 : 0) : undefined);
  }

  function build() {
    root = D.createElement("div"); root.className = "cq"; root.id = "cq"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "cqTitle"); root.hidden = true;
    root.innerHTML = '<div class="cq-bg" aria-hidden="true"></div><div class="cq-shell">' +
      '<header class="cq-top"><p class="cq-brand"><i>✦</i><span id="cqTitle"></span></p><p class="cq-step mono" aria-live="polite"></p><button type="button" class="cq-x" aria-label="×"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>' +
      '<div class="cq-prog" aria-hidden="true"></div>' +
      '<div class="cq-body"><div class="cq-scene"><canvas id="cqCanvas"></canvas><span class="cq-beat"></span><div class="cq-fallback" aria-hidden="true"><i></i><i></i><i></i></div></div><div class="cq-panel" id="cqPanel"></div></div>' +
      "</div>";
    D.body.appendChild(root);
    $(".cq-x", root).addEventListener("click", close);
    $(".cq-bg", root).addEventListener("click", close);
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (S.screen === "q" && /^[1-4]$/.test(e.key)) { var b = root.querySelectorAll(".cq-opt")[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
      if (e.key === "Tab") { /* mantém o foco dentro do jogo */
        var f = root.querySelectorAll("button:not([disabled]),[href]"), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && D.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && D.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    D.addEventListener("vg:lang", function () { if (root && !root.hidden) render(true); });
  }

  function progress() {
    var pr = $(".cq-prog", root), n = S.screen === "intro" ? 0 : MODES[S.mode].n;
    if (pr.children.length !== n) pr.innerHTML = new Array(n + 1).join("<i></i>");
    var done = S.screen === "result" || S.screen === "think" ? n : S.i;
    Array.prototype.forEach.call(pr.children, function (c, k) { c.className = k < done ? "on" : k === done ? "cur" : ""; });
  }

  function render(keep) {
    var t = TX(), P = $("#cqPanel", root); if (!t) return;
    $("#cqTitle", root).textContent = t.ui.title;
    $(".cq-x", root).setAttribute("aria-label", t.ui.close);
    var step = $(".cq-step", root), html = "";
    if (S.screen === "intro") {
      step.textContent = t.ui.kicker;
      html = '<div class="cq-screen cq-intro"><h2 class="cq-h">' + esc(t.ui.title) + '</h2><p class="cq-lede">' + esc(t.ui.lede) + '</p><p class="cq-lbl mono">' + esc(t.ui.choose) + '</p><div class="cq-modes">' +
        t.modes.map(function (m, k) {
          return '<button type="button" class="cq-mode' + (k === S.mode ? " sel" : "") + '" data-m="' + k + '"><span class="cq-mn">' + esc(m[0]) + (k === REC ? ' <em>' + esc(t.ui.rec) + "</em>" : "") + '</span><span class="cq-mq mono">' + esc(m[1]) + '</span><span class="cq-md">' + esc(m[2]) + '</span><span class="cq-dots">' + new Array(Math.min(MODES[k].n, 20) + 1).join("<i></i>") + "</span></button>";
        }).join("") + '</div><button type="button" class="cq-go">' + esc(t.ui.start) + ' <span aria-hidden="true">→</span></button><p class="cq-note mono">' + esc(t.ui.note) + "</p></div>";
    } else if (S.screen === "q") {
      var M = MODES[S.mode], q = t.questions[S.i];
      step.textContent = (S.i + 1) + " " + t.ui.of + " " + M.n;
      html = '<div class="cq-screen cq-q" data-k="' + S.i + '"><p class="cq-qn mono">' + String(S.i + 1).padStart(2, "0") + " / " + String(M.n).padStart(2, "0") + '</p><h2 class="cq-qt">' + esc(q[0]) + '</h2><div class="cq-opts n' + q[1].length + '">' +
        q[1].map(function (o, k) { return '<button type="button" class="cq-opt' + (S.answers[S.i] === k ? " sel" : "") + '" data-o="' + k + '" style="--d:' + k * 60 + 'ms"><span class="cq-key mono">' + (k + 1) + '</span><span>' + esc(o) + "</span></button>"; }).join("") +
        '</div><div class="cq-nav">' + (S.i ? '<button type="button" class="cq-back"><span aria-hidden="true">←</span> ' + esc(t.ui.back) + "</button>" : "<span></span>") + "</div></div>";
    } else if (S.screen === "think") {
      step.textContent = "";
      html = '<div class="cq-screen cq-think"><div class="cq-spin" aria-hidden="true"><i></i><i></i><i></i></div><p>' + esc(t.ui.thinking) + "</p></div>";
    } else if (S.screen === "result") {
      var r = S.res, f0 = r[0].f, fl = t.flavors[f0.id];
      step.textContent = t.beats.result;
      html = '<div class="cq-screen cq-res"><p class="cq-lbl mono">' + esc(t.ui.yours) + '</p><h2 class="cq-rn" style="--fc:' + f0.c + '">' + esc(fl[0]) + '</h2><p class="cq-pct"><b>' + r[0].pct + '%</b> ' + esc(t.ui.match) + '</p><p class="cq-rd">' + esc(fl[1]) + "</p>" +
        '<p class="cq-lbl mono">' + esc(t.ui.why) + '</p><ul class="cq-why">' + why(f0, t).map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>" +
        '<p class="cq-lbl mono">' + esc(t.ui.also) + '</p><div class="cq-also">' + r.slice(1).map(function (x) { return '<div class="cq-alt"><i style="--fc:' + x.f.c + '"></i><span>' + esc(t.flavors[x.f.id][0]) + '</span><b class="mono">' + x.pct + "%</b></div>"; }).join("") + "</div>" +
        '<div class="cq-acts"><button type="button" class="cq-go cq-again">' + esc(t.ui.again) + "</button>" + (S.mode < 2 ? '<button type="button" class="cq-ghost cq-full">' + esc(t.ui.full) + "</button>" : "") + "</div></div>";
    }
    P.innerHTML = html;
    if (!keep) { var sc = $(".cq-screen", P); if (sc) { sc.classList.add("enter"); requestAnimationFrame(function () { requestAnimationFrame(function () { sc.classList.remove("enter"); }); }); } }
    bind(P); progress();
  }
  function why(f, t) {
    var P = S.prof, out = [];
    out.push(t.ui.r_int[f.int <= 3 ? 0 : f.int <= 6 ? 1 : 2]);
    out.push(t.ui.r_sweet[f.sweet <= 2 ? 0 : f.sweet <= 6 ? 1 : 2]);
    out.push(t.ui.r_milk[f.milk <= 1 ? 0 : f.milk <= 5 ? 1 : 2]);
    var ns = f.notes.filter(function (n) { return (P.notes[n] || 0) > 0 || n === "roast" || n === "foam"; }).map(function (n) { return t.notes[n]; });
    if (ns.length) out.push(t.ui.r_notes + " " + ns.join(", "));
    if (P.moment === "night" && (f.decaf || f.nocaf)) out.push(t.ui.r_night);
    return out;
  }
  function bind(P) {
    Array.prototype.forEach.call(P.querySelectorAll(".cq-mode"), function (b) { b.addEventListener("click", function () { S.mode = +b.getAttribute("data-m"); Array.prototype.forEach.call(P.querySelectorAll(".cq-mode"), function (x) { x.classList.toggle("sel", x === b); }); }); });
    var go = $(".cq-go:not(.cq-again)", P); if (go) go.addEventListener("click", startGame);
    Array.prototype.forEach.call(P.querySelectorAll(".cq-opt"), function (b) { b.addEventListener("click", function () { answer(+b.getAttribute("data-o"), b); }); });
    var bk = $(".cq-back", P); if (bk) bk.addEventListener("click", function () { if (busy) return; S.i = Math.max(0, S.i - 1); beat(MODES[S.mode].beats[S.i]); render(); focusFirst(); });
    var ag = $(".cq-again", P); if (ag) ag.addEventListener("click", function () { S.screen = "intro"; S.res = null; if (stage) stage.setHeroColor(null); beat("choose"); render(); focusFirst(); });
    var fu = $(".cq-full", P); if (fu) fu.addEventListener("click", function () { S.mode = 2; startGame(); });
  }
  function focusFirst() { var b = root.querySelector(".cq-panel button"); if (b) try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
  function startGame() {
    S.screen = "q"; S.i = 0; S.answers = []; S.res = null; if (stage) stage.setHeroColor(null);
    beat(MODES[S.mode].beats[0]); render(); focusFirst();
    var pn = $("#cqPanel", root); if (pn) pn.scrollTop = 0;
  }
  function answer(k, btn) {
    if (busy) return; busy = true;
    S.answers[S.i] = k;
    Array.prototype.forEach.call(root.querySelectorAll(".cq-opt"), function (b) { b.classList.toggle("sel", b === btn); });
    var M = MODES[S.mode];
    setTimeout(function () {
      busy = false;
      if (S.i < M.n - 1) { S.i++; beat(M.beats[S.i]); render(); focusFirst(); return; }
      finish();
    }, reduce ? 120 : 420);
  }
  function finish() {
    var P = { int: 5, sweet: 3, milk: 3, base: "coffee", moment: "all", caf: "any", size: "medium", temp: "hot", explore: "mood", notes: {}, bonus: {} };
    S.answers.forEach(function (o, q) { var fx = E[q] && E[q][o]; if (fx) fx(P); });
    S.prof = P; S.res = score(P);
    S.screen = "think"; render();
    setTimeout(function () {
      S.screen = "result";
      if (stage) stage.setHeroColor(S.res[0].f.c);
      beat("result"); render(); focusFirst();
    }, reduce ? 300 : 1400);
  }

  function open(mode) {
    if (!root) build();
    lastFocus = D.activeElement;
    root.hidden = false; D.documentElement.classList.add("cq-open");
    requestAnimationFrame(function () { root.classList.add("on"); });
    if (typeof mode === "number") S.mode = mode;
    S.screen = "intro";
    loadData().then(function () { render(); focusFirst(); beat("choose"); loadStage().then(function () { if (stage) { stage.start(); stage.resize(); beat(root.getAttribute("data-beat") || "choose"); } }); })
      .catch(function () { $("#cqPanel", root).innerHTML = '<p class="cq-lede">:(</p>'; });
  }
  function close() {
    if (!root || root.hidden) return;
    root.classList.remove("on"); D.documentElement.classList.remove("cq-open");
    if (stage) stage.stop();
    setTimeout(function () { root.hidden = true; }, 380);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  W.__openQuiz = open;
  D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-quiz]"); if (b) { e.preventDefault(); open(b.getAttribute("data-quiz") ? +b.getAttribute("data-quiz") : undefined); } });
})();
