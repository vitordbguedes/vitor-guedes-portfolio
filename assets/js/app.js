/* ============================================================
   VITOR · PORTFOLIO · interações (JavaScript puro)
   ============================================================ */
(function () {
  "use strict";
  var D = document, W = window, html = D.documentElement;
  var mq = function (q) { return W.matchMedia ? W.matchMedia(q).matches : false; };
  var reduce = mq("(prefers-reduced-motion: reduce)");
  var fine = mq("(hover: hover) and (pointer: fine)");
  var NS = "http://www.w3.org/2000/svg";
  var $ = function (s, c) { return (c || D).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || D).querySelectorAll(s)); };
  function svg(tag, a, parent) { var n = D.createElementNS(NS, tag); if (a) for (var k in a) if (a[k] !== null && a[k] !== undefined) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function txt(parent, x, y, s, a) { var t = svg("text", Object.assign({ x: x, y: y }, a || {}), parent); t.textContent = s; return t; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function strip(s) { return String(s).replace(/<[^>]+>/g, ""); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function raf2(f) { requestAnimationFrame(function () { requestAnimationFrame(f); }); }

  /* ---------------------------------------------------------- idioma */
  var LANGS = ["pt", "en", "es", "it", "fr"];
  var lang = (function () {
    var q = (location.search.match(/[?&]lang=(pt|en|es|it|fr)\b/) || [])[1];
    if (q) { store("vg-lang", q); return q; }
    var s = store("vg-lang"); return LANGS.indexOf(s) > -1 ? s : "pt";
  })();
  function T(k) { var d = W.I18N[lang] || W.I18N.pt; return d[k] !== undefined ? d[k] : W.I18N.pt[k]; }
  W.__T = T;
  function get(path) { var p = path.split("|"), v = T(p[0]); for (var i = 1; i < p.length; i++) { if (v == null) return ""; v = v[+p[i]]; } return v == null ? "" : v; }
  function setHTML(n, v) { v = String(v); if (/<[a-z][\s\S]*>/i.test(v)) n.innerHTML = v; else n.textContent = v; }
  function fmt(n, dec) {
    var neg = n < 0; n = Math.abs(n);
    var s = dec ? n.toFixed(dec) : String(Math.round(n)), parts = s.split(".");
    var int = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, lang === "en" ? "," : lang === "fr" ? "\u202f" : ".");
    return (neg ? "−" : "") + (parts[1] ? int + (lang === "en" ? "." : ",") + parts[1] : int);
  }
  function compact(n) { if (n < 1000) return fmt(n); var v = fmt(n / 1000, 1); return lang === "en" ? v + "K" : lang === "fr" ? v + "\u202fk" : lang === "it" ? v + " mila" : v + " mil"; }

  /* ---------------------------------------------------------- visibilidade */
  var seen = new WeakSet();
  function countUp(n, animate) {
    var to = parseFloat(n.getAttribute("data-count"));
    if (!animate || reduce) { n.textContent = fmt(to); return; }
    var t0 = null;
    requestAnimationFrame(function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 1500), e = 1 - Math.pow(1 - p, 3); n.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); });
  }
  var io = ("IntersectionObserver" in W) ? new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      var n = en.target; n.classList.add("in");
      $$("[data-count]", n).forEach(function (c) { if (!seen.has(c)) { seen.add(c); countUp(c, true); } });
      if (n.__onIn) n.__onIn();
      io.unobserve(n);
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }) : null;
  function watch(n) { if (!n) return; if (io) io.observe(n); else n.classList.add("in"); }

  /* ---------------------------------------------------------- aplicar idioma */
  function applyLang() {
    html.setAttribute("lang", T("html.lang"));
    D.title = strip(T("meta.title"));
    $$("[data-i18n]").forEach(function (n) { setHTML(n, T(n.getAttribute("data-i18n"))); });
    $$("[data-i18n-attr]").forEach(function (n) { var p = n.getAttribute("data-i18n-attr").split("|"); n.setAttribute(p[0], strip(T(p[1]))); });
    $$("[data-ix]").forEach(function (n) { setHTML(n, get(n.getAttribute("data-ix"))); });
    $$("[data-list]").forEach(function (n) { n.innerHTML = (T(n.getAttribute("data-list")) || []).map(function (x) { return "<li>" + x + "</li>"; }).join(""); });
    $$("[data-chips]").forEach(function (n) { n.innerHTML = (T(n.getAttribute("data-chips")) || []).map(function (x) { return '<span class="chip">' + x + "</span>"; }).join(""); });
    $$(".lang button").forEach(function (b) { var on = b.getAttribute("data-lang") === lang; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    renderAll();
    if (pipe && pipe.__drawn) drawPipe(false);
    if (W.__layoutHero) W.__layoutHero();
    if (modalOpen) openCase(modalOpen, true);
    W.__lang = lang;
    try { D.dispatchEvent(new CustomEvent("vg:lang", { detail: lang })); } catch (e) {}
  }
  $$(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { var l = b.getAttribute("data-lang"); if (l === lang) return; lang = l; store("vg-lang", lang); applyLang(); if (W.__selRefresh) W.__selRefresh(); });
  });

  /* ---------------------------------------------------------- blocos */
  var TOOLS = [["Cc", "Claude Code", "#D97757"], ["Py", "Python", "#3B77A8"], ["SQL", "SQL", "#5A6B7A"], ["Re", "React", "#149ECA"], ["GA", "Google Analytics", "#E37400"], ["Me", "Meta Business Suite", "#0866FF"], ["BI", "Power BI", "#C9A300"], ["n8n", "n8n", "#EA4B71"], ["GH", "GitHub Actions", "#24292F"]];
  var ICONS = {
    exp: '<svg viewBox="0 0 64 64"><rect x="8" y="18" width="48" height="36" rx="8" fill="#BADBF5" stroke="#0F0F0F" stroke-width="2.5"/><path d="M24 18v-4a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4" fill="none" stroke="#0F0F0F" stroke-width="2.5"/><path d="M8 32h48" stroke="#0F0F0F" stroke-width="2.5"/><rect x="28" y="28" width="8" height="8" rx="2" fill="#0F0F0F"/></svg>',
    cases: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#DDF25B" stroke="#0F0F0F" stroke-width="2.5"/><circle cx="32" cy="32" r="13" fill="#fff" stroke="#0F0F0F" stroke-width="2.5"/><circle cx="32" cy="32" r="5" fill="#0F0F0F"/><path d="M44 20l10-10M46 12l8-2-2 8" fill="none" stroke="#0F0F0F" stroke-width="2.5" stroke-linecap="round"/></svg>',
    projects: '<svg viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="44" rx="12" fill="#F6B5D1" stroke="#0F0F0F" stroke-width="2.5"/><path d="M32 18c1 7 6 12 13 14-7 1-12 6-13 14-1-8-6-13-13-14 7-2 12-7 13-14z" fill="#fff" stroke="#0F0F0F" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    how: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="#F2C94C" stroke="#0F0F0F" stroke-width="2.5"/><path d="M40 24l-5 13-11 3 5-13z" fill="#fff" stroke="#0F0F0F" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    skills: '<svg viewBox="0 0 64 64"><path d="M32 10l22 11-22 11-22-11z" fill="#D2C6FA" stroke="#0F0F0F" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 32l22 11 22-11M10 43l22 11 22-11" fill="none" stroke="#0F0F0F" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    edu: '<svg viewBox="0 0 64 64"><path d="M6 26l26-12 26 12-26 12z" fill="#FF8A4C" stroke="#0F0F0F" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 31v12c0 4 7 8 16 8s16-4 16-8V31" fill="#fff" stroke="#0F0F0F" stroke-width="2.5"/><path d="M54 28v14" stroke="#0F0F0F" stroke-width="2.5" stroke-linecap="round"/></svg>'
  };
  var ICON_ORDER = ["exp", "cases", "projects", "how", "skills", "edu"];
  var CASES = ["case-sf", "case-mc", "case-feed", "case-prisma"];
  var CASE_KEY = { "case-sf": "c1", "case-mc": "c3", "case-feed": "c2", "case-prisma": "c5" };

  function renderAll() {
    /* marcas */
    var bb = $("#bbTrack"); if (bb) { var one = (T("brands") || []).map(function (b) { return "<span>" + b + "</span>"; }).join(""); bb.innerHTML = one + one; }
    /* toolbar */
    var tb = $("#toolbar");
    if (tb && !tb.children.length) {
      tb.innerHTML = TOOLS.map(function (t) { return '<span class="tl-i" tabindex="0" data-name="' + t[1] + '" aria-label="' + t[1] + '" style="background:' + t[2] + '">' + t[0] + "</span>"; }).join("");
      bindMagnify(tb, ".tl-i");
    }
    /* idiomas */
    var bu = $("#bubbles");
    if (bu) bu.innerHTML = (T("about.langs") || []).map(function (l, i) { return '<span class="bub' + (i % 2 ? "" : " alt") + '"><b>' + l[0] + "</b> · <small>" + l[1] + "</small></span>"; }).join("");
    /* table of content */
    var tc = $("#toc");
    if (tc) {
      var d = T("toc.desc") || [];
      tc.innerHTML = (T("toc") || []).map(function (t, i) {
        return '<a class="toc-it rv" href="' + t[1] + '" data-c="' + t[2] + '" style="transition-delay:' + i * 70 + 'ms"><span class="toc-n">(0' + (i + 1) + ')</span><span class="toc-card" data-tilt>' + ICONS[ICON_ORDER[i]] + '</span><span class="toc-l">' + t[0] + '</span><span class="toc-d">' + (d[i] || "") + "</span></a>";
      }).join("");
      $$(".toc-it", tc).forEach(function (n) { if (tc.__seen) n.classList.add("in"); else watch(n); });
      tc.__seen = true; bindTilt($$(".toc-card", tc));
    }
    /* KPIs */
    var k = $("#kpis");
    if (k) {
      var kSeen = !!k.querySelector(".kpi.in"), NUM = T("num") || [], ACT = T("num.acts") || [];
      /* 3 atos: escala, reputação, crescimento. O primeiro número de cada ato é o destaque, na cor do ato. */
      var GROUPS = [[0, 4, 3, "lime"], [1, 2, "blue"], [6, 5, 7, "pink"]], html = "", n = 0;
      GROUPS.forEach(function (g, gi) {
        var col = g[g.length - 1], ids = g.slice(0, -1), a = ACT[gi] || ["", ""];
        html += '<div class="kact rv' + (ids.length === 2 ? " wide" : "") + '" data-c="' + col + '"><p class="ka-n mono">0' + (gi + 1) + ' / 03</p><h3 class="ka-t">' + a[0] + '</h3><p class="ka-l">' + a[1] + "</p></div>";
        ids.forEach(function (id, j) {
          var r = NUM[id]; if (!r) return;
          html += '<div class="kpi rv' + (j === 0 ? " kh" : "") + (ids.length % 2 && j === ids.length - 1 ? " odd" : "") + '" data-c="' + col + '" data-tilt style="transition-delay:' + ((++n) % 4) * 70 + 'ms"><div class="kv">' + (r[1] ? "<small>" + r[1] + "</small>" : "") + '<span data-count="' + r[0] + '">' + (kSeen ? fmt(+r[0]) : "0") + "</span>" + (r[2] ? "<small>" + r[2] + "</small>" : "") + '</div><p class="kl">' + r[3] + '</p><p class="ks">' + r[4] + '</p><i class="glare"></i></div>';
        });
      });
      k.innerHTML = html;
      $$(".kact", k).forEach(function (n2) { if (kSeen) n2.classList.add("in"); else watch(n2); });
      $$(".kpi", k).forEach(function (n) { if (kSeen) n.classList.add("in"); else watch(n); });
      bindTilt($$(".kpi", k));
    }
    renderStack();
    renderCaseCards();
    /* princípios */
    var fl = $("#flips"), FC = ["lime", "sky", "pink", "yellow", "lilac", "orange"];
    if (fl) {
      fl.innerHTML = (T("how") || []).map(function (r, i) {
        return '<div class="flip rv" role="button" tabindex="0" aria-pressed="false" data-c="' + FC[i] + '" style="transition-delay:' + (i % 3) * 80 + 'ms"><div class="flip-in"><div class="face face-f"><p class="fx-n"><span>0' + (i + 1) + '</span><i>↻</i></p><h3 class="fx-t">' + r[0] + '</h3><p class="fx-d">' + r[1] + '</p></div><div class="face face-b"><p class="lbl">' + T("how.proof") + '</p><p class="pf">' + r[2] + "</p></div></div></div>";
      }).join("");
      $$(".flip", fl).forEach(function (n) {
        if (fl.__seen) n.classList.add("in"); else watch(n);
        function tog() { var on = !n.classList.contains("on"); n.classList.toggle("on", on); n.setAttribute("aria-pressed", on ? "true" : "false"); }
        n.addEventListener("click", tog);
        n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } });
      });
      fl.__seen = true;
    }
    /* skills */
    var sk = $("#skillsBox"), SC = ["lime", "pink", "sky", "yellow"];
    if (sk) {
      sk.innerHTML = (T("sk.groups") || []).map(function (g, i) {
        return '<div class="skg rv" data-c="' + SC[i] + '"><h3><i></i>' + g[0] + '</h3><div class="chips">' + g[1].map(function (c) { return '<span class="chip">' + c + "</span>"; }).join("") + "</div></div>";
      }).join("");
      $$(".skg", sk).forEach(function (n) { if (sk.__seen) n.classList.add("in"); else watch(n); }); sk.__seen = true;
    }
    /* liderança */
    var ld = $("#leads");
    if (ld) {
      var lSeen = !!ld.querySelector(".lead.in");
      ld.innerHTML = (T("lead") || []).map(function (r, i) {
        return '<article class="lead rv" data-tilt style="transition-delay:' + i * 90 + 'ms"><p class="lv"><span data-count="' + r[3] + '">' + (lSeen ? r[3] : 0) + '</span></p><p class="lu">' + r[4] + "</p><h3>" + r[0] + '</h3><p class="lr">' + r[1] + '</p><p class="ld">' + r[2] + "</p></article>";
      }).join("");
      $$(".lead", ld).forEach(function (n) { if (lSeen) n.classList.add("in"); else watch(n); });
      bindTilt($$(".lead", ld));
    }
    /* educação */
    var sc = $("#schools"); if (sc) sc.innerHTML = (T("edu.adm.s") || []).map(function (r) { return "<li>" + r[0] + "<span>" + r[1] + "</span></li>"; }).join("");
    var ce = $("#certs"); if (ce) ce.innerHTML = (T("edu.certs") || []).map(function (r) { return "<li><b>" + r[0] + "</b><span>" + r[1] + "</span></li>"; }).join("");
    /* quiz */
    var qs = $("#qzStats"); if (qs) qs.innerHTML = (T("qz.stats") || []).map(function (r) { return '<div class="mini"><b>' + r[0] + "</b><span>" + r[1] + "</span></div>"; }).join("");
    antLabels();
    if (qzState) qzState.label.textContent = T("qz.you");
  }

  /* ---------------------------------------------------------- Experience (pilha) */
  var stackEl = $("#stack");
  function renderStack() {
    if (!stackEl) return;
    var jobs = T("jobs") || [], ms = T("exp.metrics") || [], cases = ["case-feed", "case-sf", ""];
    var bars = [[31, 52, 97], [80, 50, 19], [40, 70, 100]];
    stackEl.innerHTML = jobs.map(function (j, i) {
      var when = j.when + (i === 0 ? ' <span class="now">' + T("exp.now") + "</span>" : "");
      return '<article class="xp" style="--i:' + i + '"><div class="xp-tab"><span>✦</span> ' + T("exp.tab") + " 0" + (i + 1) + "</div>" +
        '<div class="xp-body"><div class="xp-txt"><p class="xp-when">' + when + '</p><h3 class="xp-org">' + j.org + '</h3><p class="xp-role">' + j.role + '</p><p class="xp-seg">' + j.seg + "</p>" +
        "<ul>" + j.list.slice(0, 3).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
        (j.note ? '<p class="xp-note">' + j.note + "</p>" : "") +
        '<div class="xp-cr"><div><p class="lbl">' + T("lab.chal") + "</p>" + j.chal + '</div><div><p class="lbl">' + T("lab.res") + "</p>" + j.res + "</div></div>" +
        (cases[i] ? '<button class="xp-link" type="button" data-case="' + cases[i] + '"><span>' + T("cases.open") + '</span><svg class="ic"><use href="#i-arrow"/></svg></button>' : "") +
        '</div><div class="poster" data-tilt><i class="tape"></i><p class="poster-v">' + ms[i][0] + '</p><div class="poster-bars">' + bars[i].map(function (h) { return '<i style="height:' + h + '%"></i>'; }).join("") + '</div><p class="poster-l">' + ms[i][1] + "</p></div></div></article>";
    }).join("");
    $$(".poster", stackEl).forEach(function (p) { watch(p); });
    $$("[data-case]", stackEl).forEach(function (b) { b.addEventListener("click", function () { openCase(b.getAttribute("data-case")); }); });
    bindTilt($$(".poster", stackEl));
    setupStack();
  }
  var stackOn = false;
  function setupStack() {
    if (!stackEl) return;
    var cards = $$(".xp", stackEl);
    stackEl.classList.remove("sticky");
    cards.forEach(function (c) { c.style.top = ""; var bd = $(".xp-body", c); bd.style.transform = ""; bd.style.filter = ""; });
    stackOn = !reduce;
    stackEl.classList.toggle("sticky", stackOn);
    if (stackOn) {
      var topH = (top && top.offsetHeight) || 64;
      cards.forEach(function (c, i) {
        var small = W.innerWidth < 701, want = topH + (small ? 40 : 48) + i * (small ? 30 : 46), fit = W.innerHeight - c.offsetHeight - 18;
        c.style.top = Math.min(want, fit) + "px";
      });
    }
    onStack();
  }
  function onStack() {
    if (!stackOn) return;
    var cards = $$(".xp", stackEl);
    cards.forEach(function (c, i) {
      var next = cards[i + 1], body = $(".xp-body", c);
      if (!next) { body.style.transform = ""; return; }
      var r = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
      var p = clamp(1 - (nr.top - r.top) / r.height, 0, 1);
      body.style.transform = "perspective(1400px) translateZ(" + (-p * 60).toFixed(1) + "px) rotateX(" + (p * 3).toFixed(2) + "deg)";
      body.style.filter = "brightness(" + (1 - p * 0.18).toFixed(3) + ")";
    });
  }

  /* ---------------------------------------------------------- Cases (cards + modal) */
  function thumb(id) {
    function full(src) { return '<img class="tb-bg" src="' + src + '" alt="" loading="lazy"><img class="tb-fg" src="' + src + '" alt="" loading="lazy">'; }
    if (id === "case-sf") return full("assets/img/smartfit-1.jpg");
    if (id === "case-prisma") return full("assets/img/prisma-3.jpg");
    if (id === "case-mc") { var q = T("c3.q") || []; return '<div class="th-bubbles"><span>' + q[0] + "</span><span>" + q[1] + "</span><span>" + q[2] + "</span></div>"; }
    var m = T("c2.m") || [];
    return '<div class="th-bars">' + m.map(function (x, i) { var h = [44, 100, 30][i]; return '<div><b>' + x[4] + '</b><i style="height:' + h + '%"></i><span>' + x[0] + "</span></div>"; }).join("") + "</div>";
  }
  function renderCaseCards() {
    var box = $("#caseCards"); if (!box) return;
    box.innerHTML = (T("cases.cards") || []).map(function (c, i) {
      return '<button class="ccard rv" type="button" data-case="' + c[0] + '" data-c="' + c[4] + '" style="transition-delay:' + i * 80 + 'ms"><div class="cthumb">' + thumb(c[0]) + '</div><p class="cnum">' + T("case.tab") + " 0" + (i + 1) + '</p><h3 class="ctitle">' + c[1] + '</h3><p class="cdesc">' + c[2] + '</p><span class="cmetric">' + c[3] + '</span><span class="copen">' + T("cases.open") + '<svg class="ic"><use href="#i-arrow"/></svg></span></button>';
    }).join("");
    $$(".ccard", box).forEach(function (b) {
      if (box.__seen) b.classList.add("in"); else watch(b);
      b.addEventListener("click", function () { openCase(b.getAttribute("data-case")); });
    });
    box.__seen = true;
    bindTilt($$(".ccard", box));
  }
  var modal = $("#modal"), modalBox = $("#modalBox"), modalIn = $("#modalIn"), modalOpen = null, lastFocus = null;
  function list(arr, cls) { return '<ul class="ticks' + (cls ? " " + cls : "") + '">' + (arr || []).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
  function openCase(id, refresh) {
    var k = CASE_KEY[id]; if (!k || !modal) return;
    var card = (T("cases.cards") || []).filter(function (c) { return c[0] === id; })[0] || [];
    var vis = "";
    if (id === "case-sf") vis = '<div class="chart-card" id="m-ch"></div><div class="m-pics"><figure class="pola" style="--r:-2deg"><i class="tape"></i><img src="assets/img/smartfit-1.jpg" alt="' + strip(T("c1.ph1")) + '"><figcaption>' + T("c1.ph1") + '</figcaption></figure><figure class="pola" style="--r:2deg"><i class="tape"></i><img src="assets/img/smartfit-2.jpg" alt="' + strip(T("c1.ph2")) + '"><figcaption>' + T("c1.ph2") + '</figcaption></figure></div><p class="mono tiny faces">' + T("lab.faces") + "</p>";
    if (id === "case-feed") vis = '<div class="chart-card" id="m-ch"></div>';
    if (id === "case-mc") { var q = T("c3.q") || []; vis = '<ol class="flow">' + (T("c3.flow") || []).map(function (r) { return "<li><b>" + r[0] + "</b><span>" + r[1] + "</span></li>"; }).join("") + '</ol><div class="quotes"><p class="mono tiny">' + T("c3.qh") + '</p><blockquote class="bubble">' + q[0] + '</blockquote><blockquote class="bubble b2">' + q[1] + '</blockquote><blockquote class="bubble b3">' + q[2] + '</blockquote></div><p class="ctx-note">' + T("c3.ctx") + "</p>"; }
    if (id === "case-prisma") vis = '<div class="m-pics m1"><figure class="pola" style="--r:-1.5deg"><i class="tape"></i><img src="assets/img/prisma-3.jpg" alt="' + strip(T("c5.ph1")) + '"><figcaption>' + T("c5.ph1") + "</figcaption></figure></div>";
    var more = T(k + ".more");
    modalIn.innerHTML =
      '<span class="m-tab" data-c="' + (card[4] || "sky") + '">' + T("case.tab") + " 0" + (CASES.indexOf(id) + 1) + " · " + String(T(k + ".tab")).split(" · ").slice(1).join(" · ") + "</span>" +
      (id === "case-mc" ? '<br><span class="m-stamp">' + T("c3.stick") + "</span>" : "") +
      '<h2 class="m-title" id="mTitle">' + T(k + ".title") + '</h2><p class="m-kicker">' + T(k + ".kicker") + "</p>" +
      (id === "case-prisma" ? '<div class="prism-card"><svg id="prism" viewBox="0 0 760 340" role="img" aria-label="Prisma"></svg></div>' : "") +
      '<div class="m-grid"><div><div class="blk"><p class="lbl">' + T("lab.sit") + "</p><p>" + T(k + ".sit") + '</p></div><div class="blk"><p class="lbl">' + T("lab.act") + "</p>" + list(T(k + ".act")) + '</div><div class="blk"><p class="lbl">' + T("lab.res") + "</p>" + list(T(k + ".res"), "ticks-res") + "</div></div><div>" + vis + "</div></div>" +
      '<div class="chal"><p class="lbl">' + T("lab.chal") + "</p><p>" + T(k + ".chal") + "</p></div>" +
      '<dl class="sheetrow"><div><dt>' + T("lab.per") + "</dt><dd>" + T(k + ".per") + "</dd></div><div><dt>" + T(k === "c5" ? "lab.ctx" : "lab.org") + "</dt><dd>" + T(k + ".org") + "</dd></div><div><dt>" + T("lab.role") + "</dt><dd>" + T(k + ".role") + "</dd></div><div><dt>" + T("lab.base") + "</dt><dd>" + T(k + ".base") + "</dd></div></dl>" +
      '<div class="chips">' + (T(k + ".tools") || []).map(function (x) { return '<span class="chip">' + x + "</span>"; }).join("") + "</div>" +
      (more ? '<div class="more">' + more + "</div>" : "");
    if (!refresh) {
      lastFocus = D.activeElement;
      modal.hidden = false; D.body.classList.add("locked");
      modalBox.scrollTop = 0;
      raf2(function () { modal.classList.add("on"); modalBox.focus({ preventScroll: true }); });
    }
    modalOpen = id;
    var anim = !refresh;
    if (id === "case-sf") drawC1($("#m-ch"), anim);
    if (id === "case-feed") drawC2($("#m-ch"), anim);
    if (id === "case-prisma") drawPrism($("#prism"));
  }
  function closeCase() {
    if (!modalOpen) return;
    modal.classList.remove("on"); modalOpen = null;
    setTimeout(function () { if (!modalOpen) { modal.hidden = true; D.body.classList.remove("locked"); modalIn.innerHTML = ""; if (lastFocus) lastFocus.focus({ preventScroll: true }); } }, 420);
  }
  if (modal) {
    $("#modalX").addEventListener("click", closeCase);
    $("#modalBg").addEventListener("click", closeCase);
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && modalOpen) closeCase(); });
  }

  /* ---------------------------------------------------------- efeitos */
  function bindTilt(list) {
    if (!fine || reduce) return;
    list.forEach(function (n) {
      if (n.__tilt) return; n.__tilt = true;
      n.addEventListener("pointermove", function (e) {
        var r = n.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        n.style.transition = "transform .12s linear";
        n.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 10).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 12).toFixed(2) + "deg) translateY(-4px)";
        n.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); n.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      });
      n.addEventListener("pointerleave", function () { n.style.transition = ""; n.style.transform = ""; });
    });
  }
  function bindMagnify(box, sel) {
    if (!fine || reduce) return;
    var items = $$(sel, box);
    box.addEventListener("mousemove", function (e) {
      items.forEach(function (it) { var r = it.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)); var s = 1 + 0.55 * Math.max(0, 1 - d / 90); it.style.transform = "translateY(" + (-(s - 1) * 22).toFixed(1) + "px) scale(" + s.toFixed(3) + ")"; });
    });
    box.addEventListener("mouseleave", function () { items.forEach(function (it) { it.style.transform = ""; }); });
  }
  function bindDrag(list) {
    if (!fine) return;
    list.forEach(function (f) {
      var sx = 0, sy = 0, ox = 0, oy = 0, down = false, moved = false;
      f.addEventListener("pointerdown", function (e) { down = true; moved = false; sx = e.clientX; sy = e.clientY; var m = (f.style.translate || "0px 0px").match(/-?[\d.]+/g) || [0, 0]; ox = +m[0] || 0; oy = +m[1] || 0; if (f.setPointerCapture) f.setPointerCapture(e.pointerId); });
      f.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) > 5) { moved = true; f.classList.add("dragging"); } if (moved) f.style.translate = (ox + dx) + "px " + (oy + dy) + "px"; });
      f.addEventListener("pointerup", function () { down = false; f.classList.remove("dragging"); });
      f.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } });
      f.addEventListener("dragstart", function (e) { e.preventDefault(); });
    });
  }
  bindDrag($$(".desk .folder"));
  bindTilt($$(".win, .beta"));

  /* ---------------------------------------------------------- HERO (estável: só o anel gira) */
  var stage = $("#stage"), me = $("#me"), rcs = $$(".rc"), nm = $(".nm"), frameSel = $("#frameSel"), dims = $("#dims"), links = $("#links");
  var geo = { cx: 0, cy: 0, rx: 200, ry: 40, flat: false }, ang = 0.2, heroOn = true, lastTs = 0, SPEED = 0.22; /* radianos por segundo */
  function layoutHero() {
    if (!stage || !me) return;
    var sr = stage.getBoundingClientRect(), mr = me.getBoundingClientRect();
    var sw = sr.width, mw = mr.width || stage.clientHeight * 0.6, mh = mr.height || stage.clientHeight * 0.8;
    var cw = 0; rcs.forEach(function (c) { cw = Math.max(cw, c.offsetWidth); });
    var rxMax = sw / 2 - cw / 2 - 4, hc = $("#heroCopy");
    if (W.innerWidth >= 1025 && hc) rxMax = Math.min(rxMax, Math.max(mw * 0.5, sr.left + sw / 2 - hc.getBoundingClientRect().right - cw * 0.3));
    geo.flat = false;
    geo.cx = sw / 2; geo.cy = (mr.top - sr.top || stage.clientHeight - mh) + mh * 0.42;
    if (W.innerWidth < 701) {
      /* celular: mesma órbita 3D do desktop, os cards de trás passam por trás da foto */
      var vw = D.documentElement.clientWidth || W.innerWidth, cxv = sr.left + sw / 2;
      rxMax = Math.min(cxv, vw - cxv) - cw * 0.5 - 4;
      geo.rx = Math.max(90, rxMax);
      geo.ry = geo.rx * 0.3;
      geo.cy = (mr.top - sr.top || stage.clientHeight - mh) + mh * 0.5;
    } else {
      geo.rx = clamp(mw * 0.86, 100, rxMax);
      geo.ry = geo.rx * 0.3;
    }
    placeRing();
    if (dims && frameSel) dims.textContent = Math.round(frameSel.offsetWidth) + " × " + Math.round(frameSel.offsetHeight);
    drawLinks();
  }
  W.__layoutHero = layoutHero;
  function placeRing() {
    var N = rcs.length;
    rcs.forEach(function (c, i) {
      var a = ang + (i / N) * Math.PI * 2;
      var z = Math.cos(a), x = geo.cx + geo.rx * Math.sin(a), y = geo.cy + geo.ry * z;
      var s = 0.8 + 0.22 * (z + 1) / 2, tx = (x - c.offsetWidth / 2).toFixed(1), ty = (y - c.offsetHeight / 2).toFixed(1);
      c.style.transform = geo.flat
        ? "translate3d(" + tx + "px," + ty + "px,0) scale(" + s.toFixed(3) + ")"
        : "translate3d(" + tx + "px," + ty + "px,0) perspective(1000px) rotateY(" + ((a * 180 / Math.PI) % 360).toFixed(1) + "deg) scale(" + s.toFixed(3) + ")";
      c.classList.toggle("flat", geo.flat);
      c.style.setProperty("--o", (geo.flat ? (z > 0 ? 1 : 0.92 + 0.08 * z) : (z > 0 ? 0.7 + 0.3 * z : 0.7 + 0.45 * z)).toFixed(3));
      c.style.zIndex = geo.flat ? 6 + Math.round(z * 2) : (z > 0 ? 6 : 1);
      if (!c.__ready) { c.__ready = true; c.classList.add("ready"); }
    });
  }
  function drawLinks() {
    if (!links || !stage || !me) return;
    var sr = stage.getBoundingClientRect(), mr = me.getBoundingClientRect();
    links.innerHTML = "";
    [["#sideL", 0.3], ["#sideR", 0.5]].forEach(function (d) {
      var c = $(d[0]); if (!c || !c.offsetParent) return;
      var r = c.getBoundingClientRect(), right = r.left + r.width / 2 > mr.left + mr.width / 2;
      var x1 = (right ? r.left : r.right) - sr.left, y1 = r.top - sr.top + r.height * 0.55;
      var x2 = mr.left - sr.left + mr.width * (right ? 0.8 : 0.2), y2 = mr.top - sr.top + mr.height * d[1];
      var k = right ? -1 : 1;
      svg("path", { d: "M" + x1 + " " + y1 + " C" + (x1 + k * 90) + " " + (y1 + 10) + " " + (x2 - k * 110) + " " + (y2 + 40) + " " + x2 + " " + y2 }, links);
      svg("circle", { cx: x2, cy: y2, r: 4, fill: "#0F0F0F", stroke: "#fff", "stroke-width": 2 }, links);
    });
  }
  function loop(ts) {
    if (heroOn) { var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0; ang += SPEED * dt; placeRing(); }
    lastTs = ts; requestAnimationFrame(loop);
  }
  var lastW = W.innerWidth;
  if (stage) {
    var meImg = $("img", me);
    if (meImg.complete) layoutHero(); else meImg.addEventListener("load", layoutHero);
    /* no celular a barra de endereço muda a altura ao rolar: só recalcula quando a largura muda */
    W.addEventListener("resize", function () {
      if (W.innerWidth === lastW) return; lastW = W.innerWidth;
      clearTimeout(W.__rs); W.__rs = setTimeout(function () { layoutHero(); setupStack(); if (pipe && pipe.__drawn) drawPipe(false); }, 120);
    });
    if ("IntersectionObserver" in W) new IntersectionObserver(function (es) { heroOn = es[0].isIntersecting; }).observe(stage);
    if (!reduce) requestAnimationFrame(loop); else placeRing();
    stage.addEventListener("click", function (e) { if (!fine && !(e.target.closest && e.target.closest("a,button"))) stage.classList.toggle("color"); });
  }
  if (nm) setTimeout(function () { nm.classList.add("in"); setTimeout(function () { $$(".nm i").forEach(function (l) { l.style.transitionDelay = "0s"; }); }, 1400); }, 150);

  /* ---------------------------------------------------------- topo, menu, progresso */
  var top = $("#top"), prog = $("#progress"), ticking = false;
  function onScroll() {
    var y = W.pageYOffset, h = D.documentElement.scrollHeight - W.innerHeight;
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? y / h : 0).toFixed(4) + ")";
    if (top) top.classList.toggle("scrolled", y > 10);
    onStack(); ticking = false;
  }
  W.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  var navLinks = $$(".pill-nav a");
  if ("IntersectionObserver" in W) {
    var map = { impact: "about", how: "projects", leadership: "skills", contact: "", home: "" };
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (!en.isIntersecting) return; var id = en.target.id, key = map[id] !== undefined ? map[id] : id; navLinks.forEach(function (a) { a.classList.toggle("on", !!key && a.getAttribute("href") === "#" + key); }); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section[id]").forEach(function (s) { sio.observe(s); });
  }
  var burger = $("#burger"), sheet = $("#sheet"), scrim = $("#scrim");
  function setSheet(open) {
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    sheet.setAttribute("aria-hidden", open ? "false" : "true");
    D.body.classList.toggle("locked", open);
    if (open) { scrim.hidden = false; raf2(function () { scrim.classList.add("on"); sheet.classList.add("on"); }); setTimeout(function () { var a = $(".sheet-links a", sheet); if (a) a.focus({ preventScroll: true }); }, 400); }
    else { scrim.classList.remove("on"); sheet.classList.remove("on"); setTimeout(function () { if (!sheet.classList.contains("on")) scrim.hidden = true; }, 400); }
  }
  if (burger) {
    burger.addEventListener("click", function () { setSheet(burger.getAttribute("aria-expanded") !== "true"); });
    scrim.addEventListener("click", function () { setSheet(false); });
    $("#sheetX").addEventListener("click", function () { setSheet(false); burger.focus(); });
    $$("a", sheet).forEach(function (a) {
      a.addEventListener("click", function (e) {
        var href = a.getAttribute("href");
        if (href && href.charAt(0) === "#") { e.preventDefault(); setSheet(false); var t = $(href); setTimeout(function () { if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }, 60); }
        else setSheet(false);
      });
    });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setSheet(false); burger.focus(); } });
  }
  /* formulário de e-mail (FormSubmit) */
  var MAIL = "vitordbguedes@gmail.com", mf = $("#mf"), mfBox = $("#mfBox"), mfForm = $("#mfForm"), mfStatus = $("#mfStatus"), mfSend = $("#mfSend"), mfLast = null;
  function mfSet(msg, cls) { mfStatus.className = "mf-status" + (cls ? " " + cls : ""); mfStatus.innerHTML = msg || ""; }
  function openMail() {
    mfLast = D.activeElement;
    if (burger && burger.getAttribute("aria-expanded") === "true") setSheet(false);
    mf.hidden = false; D.body.classList.add("locked"); mfBox.scrollTop = 0;
    raf2(function () { mf.classList.add("on"); if (fine) $("#mfFrom").focus({ preventScroll: true }); else mfBox.focus({ preventScroll: true }); });
  }
  function closeMail() {
    mf.classList.remove("on");
    setTimeout(function () { if (!mf.classList.contains("on")) { mf.hidden = true; if (!modalOpen) D.body.classList.remove("locked"); if (mfLast && mfLast.focus) mfLast.focus({ preventScroll: true }); } }, 420);
  }
  if (mf) {
    $$("[data-mailform]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openMail(); }); });
    $$("[data-mfclose]", mf).forEach(function (b) { b.addEventListener("click", closeMail); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mf.hidden) closeMail(); });
    $$("input,textarea", mfForm).forEach(function (f) { f.addEventListener("input", function () { f.parentNode.classList.remove("bad"); }); });
    mfForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var from = $("#mfFrom"), sub = $("#mfSubject"), msg = $("#mfMsg"), bad = T("mf.bad") || [], errs = [];
      [from, sub, msg].forEach(function (x) { x.parentNode.classList.remove("bad"); });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(from.value.trim())) errs.push([from, bad[0]]);
      if (!sub.value.trim()) errs.push([sub, bad[1]]);
      if (msg.value.trim().length < 2) errs.push([msg, bad[2]]);
      if (errs.length) { errs.forEach(function (x) { x[0].parentNode.classList.add("bad"); }); mfSet(errs[0][1], "err"); errs[0][0].focus(); return; }
      if ($("#mfHoney").value) { mfSet(T("mf.ok"), "ok"); mfForm.reset(); return; }
      var lbl = $("span", mfSend), vFrom = from.value.trim(), vSub = sub.value.trim(), vMsg = msg.value.trim();
      function fail() {
        var href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(vSub) + "&body=" + encodeURIComponent(vMsg + "\n\n" + vFrom);
        mfSet(T("mf.err") + ' <a href="' + href + '">' + T("mf.alt") + "</a>", "err");
      }
      function done() { mfSend.disabled = false; lbl.textContent = strip(T("mf.send")); }
      mfSend.disabled = true; lbl.textContent = strip(T("mf.sending")); mfSet("", "");
      var payload = { email: vFrom, _replyto: vFrom, _subject: "Portfólio · " + vSub, message: vMsg, _template: "table", _captcha: "false" };
      if (!W.fetch) { fail(); done(); return; }
      fetch("https://formsubmit.co/ajax/" + MAIL, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) { if (res.ok && (res.j.success === true || res.j.success === "true")) { mfSet(T("mf.ok"), "ok"); mfForm.reset(); } else fail(); })
        .catch(fail)
        .then(done);
    });
    var cp = $("#copyMail");
    cp.addEventListener("click", function () {
      function ok() { cp.textContent = strip(T("ct.copied")) + " ✓"; setTimeout(function () { cp.textContent = strip(T("mf.copy")); }, 1800); }
      function fallback() { var ta = D.createElement("textarea"); ta.value = MAIL; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px"; D.body.appendChild(ta); ta.select(); try { D.execCommand("copy"); ok(); } catch (er) {} D.body.removeChild(ta); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(MAIL).then(ok, fallback); else fallback();
    });
  }

  /* ---------------------------------------------------------- gráficos */
  var INK = "#0F0F0F", MUTE = "#6E6C67", RULE = "#DAD6CC", LIME = "#DDF25B", BLUE = "#2E6BFF", ORANGE = "#FF8A4C", PAPER = "#F3F1EC";
  var SANS = "Geist, system-ui, sans-serif", MONO = "Geist Mono, ui-monospace, monospace", SERIF = "Instrument Serif, Georgia, serif";
  function grow(node, delay, animate, axis) {
    if (!animate || reduce) return;
    node.style.transformBox = "fill-box"; node.style.transformOrigin = axis === "x" ? "0 50%" : "50% 100%";
    node.style.transform = axis === "x" ? "scaleX(0)" : "scaleY(0)"; node.style.transition = "transform 1s " + (delay || 0) + "ms cubic-bezier(.2,.75,.15,1)";
    raf2(function () { node.style.transform = "none"; });
  }
  function fadeIn(node, delay, animate) { if (!animate || reduce) return; node.style.opacity = 0; node.style.transition = "opacity .6s " + (delay || 0) + "ms"; raf2(function () { node.style.opacity = 1; }); }
  function drawLine(node, delay, animate, dur) {
    if (!animate || reduce) return;
    var L = node.getTotalLength ? node.getTotalLength() : 400;
    node.style.strokeDasharray = L; node.style.strokeDashoffset = L; node.style.transition = "stroke-dashoffset " + (dur || 1100) + "ms " + (delay || 0) + "ms cubic-bezier(.2,.75,.15,1)";
    raf2(function () { node.style.strokeDashoffset = 0; });
  }
  function drawC1(box, animate) {
    if (!box) return;
    box.innerHTML = '<p class="chart-t">' + T("c1.ch1") + '</p><div class="ch-row"><svg class="c1a" viewBox="0 0 300 200"></svg><svg class="c1b" viewBox="0 0 160 170"></svg></div><div class="ch-sub"><p class="chart-t">' + T("c1.ch3") + '</p><svg class="c1c" viewBox="0 0 320 84"></svg></div>';
    var a = $(".c1a", box), b0 = 170, tp = 18, H = b0 - tp, sc = function (v) { return H * v / 100; };
    [0, 50, 100].forEach(function (g) { svg("line", { x1: 30, x2: 290, y1: b0 - sc(g), y2: b0 - sc(g), stroke: RULE, "stroke-dasharray": g ? "3 4" : null }, a); txt(a, 24, b0 - sc(g) + 4, g + "%", { "font-family": MONO, "font-size": 10, fill: MUTE, "text-anchor": "end" }); });
    var b1 = svg("rect", { x: 62, y: b0 - sc(80), width: 64, height: sc(80), rx: 8, fill: ORANGE }, a); grow(b1, 0, animate);
    var b2 = svg("rect", { x: 186, y: b0 - sc(20), width: 64, height: sc(20), rx: 8, fill: BLUE }, a); grow(b2, 350, animate);
    fadeIn(txt(a, 94, b0 - sc(80) - 8, "80%", { "font-family": SERIF, "font-size": 26, "text-anchor": "middle", fill: INK }), 700, animate);
    fadeIn(txt(a, 218, b0 - sc(20) - 8, "<20%", { "font-family": SERIF, "font-size": 26, "text-anchor": "middle", fill: INK }), 1000, animate);
    txt(a, 94, b0 + 18, T("ch.start"), { "font-family": MONO, "font-size": 11, "text-anchor": "middle", fill: MUTE });
    txt(a, 218, b0 + 18, T("ch.end"), { "font-family": MONO, "font-size": 11, "text-anchor": "middle", fill: MUTE });
    fadeIn(svg("path", { d: "M134 " + (b0 - sc(80)) + " H160 V" + (b0 - sc(20) - 34) + " H180", fill: "none", stroke: INK, "stroke-width": 1.3, "stroke-dasharray": "4 4" }, a), 1100, animate);
    var lab = txt(a, 160, b0 - sc(50) - 6, T("c1.drop"), { "font-family": MONO, "font-size": 10.5, "text-anchor": "middle", fill: INK, "paint-order": "stroke", stroke: "#fff", "stroke-width": 6 }); fadeIn(lab, 1200, animate);
    var b = $(".c1b", box), R = 54, C = 2 * Math.PI * R;
    svg("circle", { cx: 80, cy: 74, r: R, fill: "none", stroke: RULE, "stroke-width": 14 }, b);
    var arc = svg("circle", { cx: 80, cy: 74, r: R, fill: "none", stroke: BLUE, "stroke-width": 14, "stroke-dasharray": C, "stroke-dashoffset": C * 0.1, transform: "rotate(-90 80 74)", "stroke-linecap": "round" }, b);
    if (animate && !reduce) { arc.setAttribute("stroke-dashoffset", C); arc.style.transition = "stroke-dashoffset 1.4s .3s cubic-bezier(.2,.75,.15,1)"; raf2(function () { arc.setAttribute("stroke-dashoffset", C * 0.1); }); }
    txt(b, 80, 86, "~90%", { "font-family": SERIF, "font-size": 34, "text-anchor": "middle", fill: INK });
    txt(b, 80, 162, T("c1.ch2"), { "font-family": MONO, "font-size": 10.5, "text-anchor": "middle", fill: MUTE });
    var c = $(".c1c", box);
    [[T("ch.before"), 60, RULE], [T("ch.after"), 120, BLUE]].forEach(function (r, i) {
      var y = 10 + i * 36, w = 230 * r[1] / 120;
      txt(c, 0, y + 17, r[0], { "font-family": MONO, "font-size": 11, fill: MUTE });
      grow(svg("rect", { x: 66, y: y, width: w, height: 24, rx: 7, fill: r[2] }, c), i * 300, animate, "x");
      fadeIn(txt(c, 66 + w + 8, y + 19, String(r[1]), { "font-family": SERIF, "font-size": 22, fill: INK }), 600 + i * 300, animate);
    });
  }
  function drawC2(box, animate) {
    if (!box) return;
    box.innerHTML = '<p class="chart-t">' + T("c2.ch") + '</p><svg class="c2a" viewBox="0 0 360 300"></svg>';
    var s = $(".c2a", box);
    (T("c2.m") || []).forEach(function (m, i) {
      var y0 = 14 + i * 96, max = m[3] * 1.08, X = function (v) { return 18 + 300 * v / max; }, g = svg("g", {}, s);
      txt(g, 18, y0 + 12, m[0], { "font-family": SANS, "font-size": 15, "font-weight": 600, fill: INK });
      var pill = svg("g", {}, g); svg("rect", { x: 270, y: y0 - 6, width: 76, height: 26, rx: 13, fill: LIME }, pill); txt(pill, 308, y0 + 12, m[4], { "font-family": MONO, "font-size": 12, "font-weight": 500, "text-anchor": "middle", fill: INK }); fadeIn(pill, 900 + i * 200, animate);
      var ly = y0 + 52;
      svg("line", { x1: 18, x2: 318, y1: ly, y2: ly, stroke: RULE, "stroke-width": 6, "stroke-linecap": "round" }, g);
      drawLine(svg("line", { x1: X(m[2]), x2: X(m[3]), y1: ly, y2: ly, stroke: BLUE, "stroke-width": 6, "stroke-linecap": "round" }, g), 200 + i * 200, animate, 1000);
      svg("circle", { cx: X(m[2]), cy: ly, r: 7, fill: "#fff", stroke: INK, "stroke-width": 2 }, g);
      fadeIn(svg("circle", { cx: X(m[3]), cy: ly, r: 9, fill: BLUE, stroke: INK, "stroke-width": 2 }, g), 900 + i * 200, animate);
      txt(g, X(m[2]), ly + 26, T("ch.jul") + " " + compact(m[2]), { "font-family": MONO, "font-size": 10.5, fill: MUTE, "text-anchor": X(m[2]) < 60 ? "start" : "middle" });
      fadeIn(txt(g, X(m[3]), ly + 26, T("ch.sep") + " " + compact(m[3]), { "font-family": MONO, "font-size": 10.5, fill: INK, "font-weight": 500, "text-anchor": "end" }), 1000 + i * 200, animate);
    });
  }

  /* FlightS · aeroporto: portões, pista, aviões decolando, cruzando entre os cards e pousando */
  var pipe = $("#pipe");
  var PLANE = "M15 0c0-1.3-1.2-2-2.6-2H4.5L-3.5-12.5h-3.2L-2.6-2h-7.2l-3-3.6h-2.4l1.6 5.6-1.6 5.6h2.4l3-3.6h7.2l-4.1 10.5h3.2L4.5 2h7.9C13.8 2 15 1.3 15 0z";
  function esc(x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function drawPipe(animate) {
    if (!pipe) return; pipe.__drawn = true;
    var narrow = pipe.clientWidth < 640, nodes = T("fs.nodes") || [], S = T("fs.sign") || [];
    var Wd = narrow ? 340 : 1000, Hd = narrow ? 970 : 400, cw = narrow ? 232 : 136, ch = narrow ? 94 : 108;
    pipe.innerHTML = "";
    var s = svg("svg", { viewBox: "0 0 " + Wd + " " + Hd, role: "img", "aria-label": "FlightS pipeline" }, pipe);
    var defs = svg("defs", {}, s); var pl = svg("path", { id: "fsPlane", d: PLANE }, defs);
    /* nuvens */
    var clouds = svg("g", { class: "fs-clouds" }, s);
    (narrow ? [[40, 40, 1], [250, 330, .8], [60, 620, .9]] : [[120, 36, 1], [520, 22, .8], [820, 54, 1.1]]).forEach(function (c, i) {
      var g = svg("g", { class: "fs-cloud", style: "animation-delay:" + (-i * 7) + "s", transform: "translate(" + c[0] + " " + c[1] + ") scale(" + c[2] + ")" }, clouds);
      svg("path", { d: "M0 22c0-8 7-14 15-13 3-7 10-11 18-9 6 2 10 7 11 12 7 0 12 5 12 10H0z", fill: "#fff", opacity: ".95" }, g);
    });
    /* painel de voos */
    var bw = narrow ? 300 : 420, bx = (Wd - bw) / 2, by = narrow ? 14 : 12;
    var board = svg("g", {}, s);
    svg("rect", { x: bx, y: by, width: bw, height: 30, rx: 7, fill: "#0F0F0F" }, board);
    txt(board, bx + 14, by + 20, "✈  " + S[3] + (narrow ? "" : " · FS-01"), { "font-family": MONO, "font-size": narrow ? 11 : 12, fill: "#FFD400", "letter-spacing": ".08em" });
    txt(board, bx + bw - 14, by + 20, (S[5] || "").toUpperCase(), { "font-family": MONO, "font-size": 11, fill: "#7CFF9B", "text-anchor": "end", "letter-spacing": ".1em", class: "fs-blink" });
    /* portões (cards) */
    var pts = [];
    nodes.forEach(function (n, i) {
      var x = narrow ? (Wd - cw) / 2 : 22 + i * (cw + 30), y = narrow ? 80 + i * (ch + 40) : 92;
      pts.push([x, y]);
      var g = svg("g", { class: "fs-gate" }, s);
      svg("rect", { x: x, y: y, width: cw, height: ch, rx: 14, fill: "#fff", stroke: i === 3 ? "#0F0F0F" : "rgba(15,15,15,.12)", "stroke-width": i === 3 ? 2 : 1 }, g);
      svg("rect", { x: x + 10, y: y + 10, width: narrow ? 92 : 84, height: 20, rx: 4, fill: "#FFD400" }, g);
      txt(g, x + 16, y + 24, (S[2] || "Gate").toUpperCase() + " 0" + (i + 1), { "font-family": MONO, "font-size": 10.5, "font-weight": 500, fill: "#0F0F0F", "letter-spacing": ".06em" });
      txt(g, x + 12, y + (narrow ? 52 : 54), n[0], { "font-family": SANS, "font-size": 15, "font-weight": 600, fill: "#0F0F0F" });
      var words = String(n[1]).split(" "), lines = [""], max = narrow ? 34 : 19;
      words.forEach(function (w) { var L = lines[lines.length - 1]; if ((L + " " + w).trim().length > max && L) lines.push(w); else lines[lines.length - 1] = (L + " " + w).trim(); });
      lines.slice(0, 2).forEach(function (ln, k) { txt(g, x + 12, y + (narrow ? 72 : 74) + k * 14, ln, { "font-family": MONO, "font-size": 10, fill: "#55606E" }); });
      if (i === 3) { svg("circle", { cx: x + cw - 16, cy: y + 20, r: 6, fill: "#16C25B", class: "fs-blink" }, g); }
      fadeIn(g, 90 * i, animate);
    });
    /* pista */
    var ry = narrow ? Hd - 70 : Hd - 70, rx0 = 16, rx1 = Wd - 16, rH = narrow ? 44 : 50;
    var rw = svg("g", {}, s);
    svg("rect", { x: rx0, y: ry, width: rx1 - rx0, height: rH, rx: 10, fill: "#3B414B" }, rw);
    svg("line", { x1: rx0 + 60, x2: rx1 - 60, y1: ry + rH / 2, y2: ry + rH / 2, stroke: "#fff", "stroke-width": 3, "stroke-dasharray": "18 14" }, rw);
    for (var k = 0; k < 6; k++) { svg("rect", { x: rx0 + 10, y: ry + 5 + k * (rH - 10) / 6, width: 26, height: (rH - 10) / 6 - 2, fill: "#fff" }, rw); svg("rect", { x: rx1 - 36, y: ry + 5 + k * (rH - 10) / 6, width: 26, height: (rH - 10) / 6 - 2, fill: "#fff" }, rw); }
    txt(rw, rx0 + 50, ry + rH / 2 + 5, "06", { "font-family": MONO, "font-size": 13, "font-weight": 500, fill: "#fff", transform: "rotate(90 " + (rx0 + 50) + " " + (ry + rH / 2) + ")", "text-anchor": "middle" });
    txt(rw, rx1 - 50, ry + rH / 2 + 5, "24", { "font-family": MONO, "font-size": 13, "font-weight": 500, fill: "#fff", transform: "rotate(-90 " + (rx1 - 50) + " " + (ry + rH / 2) + ")", "text-anchor": "middle" });
    for (var l = 0; l < (narrow ? 8 : 16); l++) { var lx = rx0 + 40 + l * ((rx1 - rx0 - 80) / ((narrow ? 8 : 16) - 1)); svg("circle", { cx: lx, cy: ry - 4, r: 2.6, fill: "#FFD400", class: "fs-light", style: "animation-delay:" + (l * 0.12).toFixed(2) + "s" }, rw); svg("circle", { cx: lx, cy: ry + rH + 4, r: 2.6, fill: "#FFD400", class: "fs-light", style: "animation-delay:" + (l * 0.12).toFixed(2) + "s" }, rw); }
    /* decisão e fallback */
    var d4 = pts[3];
    if (!narrow) {
      txt(s, d4[0] + cw / 2, d4[1] + ch + 20, "✓ " + T("fs.dec"), { "font-family": MONO, "font-size": 10.5, fill: "#0F0F0F", "text-anchor": "middle", "paint-order": "stroke", stroke: "#E6F3FD", "stroke-width": 5 });
      txt(s, d4[0] + cw / 2, d4[1] + ch + 36, "↺ " + T("fs.fb"), { "font-family": MONO, "font-size": 10, fill: "#55606E", "text-anchor": "middle", "paint-order": "stroke", stroke: "#E6F3FD", "stroke-width": 5 });
    }
    /* rotas */
    var gy = ry + rH / 2, top = narrow ? 64 : 64, below = narrow ? 0 : pts[0][1] + ch + 54, route, route2;
    if (!narrow) {
      var gaps = pts.slice(0, 5).map(function (p) { return p[0] + cw + 15; });
      /* decola, sobe acima dos cards, passa por entre eles (por baixo e por cima) e pousa */
      route = "M" + (rx0 + 70) + " " + gy + " L" + (rx0 + 150) + " " + gy + " C" + (rx0 + 220) + " " + gy + " " + (gaps[0] - 40) + " " + top + " " + gaps[0] + " " + top +
        " C" + (gaps[0] + 12) + " " + top + " " + (gaps[0] - 6) + " " + below + " " + (gaps[1] - 60) + " " + below +
        " C" + (gaps[1] - 20) + " " + below + " " + (gaps[1] + 6) + " " + below + " " + gaps[1] + " " + (pts[0][1] + ch / 2) +
        " C" + (gaps[1] - 4) + " " + top + " " + (gaps[2] - 60) + " " + top + " " + gaps[2] + " " + (pts[0][1] + ch / 2) +
        " C" + (gaps[2] + 4) + " " + below + " " + (gaps[3] - 60) + " " + below + " " + gaps[3] + " " + (pts[0][1] + ch / 2) +
        " C" + (gaps[3] - 4) + " " + top + " " + (gaps[4] + 40) + " " + top + " " + (rx1 - 220) + " " + (top + 20) +
        " C" + (rx1 - 140) + " " + (top + 40) + " " + (rx1 - 170) + " " + gy + " " + (rx1 - 110) + " " + gy + " L" + (rx1 - 64) + " " + gy;
      route2 = "M" + (Wd + 40) + " 40 C" + (Wd * 0.7) + " 30 " + (Wd * 0.35) + " 54 -40 44";
    } else {
      /* celular: decola, sobe pela esquerda e desce em zigue-zague entre os portões até pousar */
      var lx0 = 26, lx1 = Wd - 26, segs = ["M" + (rx0 + 60) + " " + gy, "L" + (rx0 + 120) + " " + gy, "C" + lx0 + " " + gy + " " + lx0 + " " + (gy - 40) + " " + lx0 + " " + (gy - 120), "L" + lx0 + " 70"];
      var side = 0;
      pts.forEach(function (p, i) { if (i === pts.length - 1) return; var gyy = p[1] + ch + 20; var x0 = side ? lx1 : lx0, x1 = side ? lx0 : lx1; segs.push("C" + x0 + " " + (gyy - 18) + " " + x0 + " " + gyy + " " + (x0 + (x1 - x0) * 0.2) + " " + gyy); segs.push("L" + (x0 + (x1 - x0) * 0.8) + " " + gyy); side = 1 - side; });
      var xe = side ? lx1 : lx0; segs.push("C" + xe + " " + (gy - 110) + " " + (rx1 - 40) + " " + gy + " " + (rx1 - 110) + " " + gy); segs.push("L" + (rx0 + 80) + " " + gy);
      route = segs.join(" ");
      route2 = "M" + (Wd + 30) + " 560 C" + (Wd * 0.6) + " 545 " + (Wd * 0.3) + " 585 -30 566";
    }
    /* a rota é invisível: os aviões voam livres, sem linha guia na tela */
    function plane(path, dur, begin, scale, color) {
      var g = svg("g", {}, s), u = svg("use", { href: "#fsPlane", fill: color || "#0F0F0F", stroke: "#fff", "stroke-width": 1.2, transform: "scale(" + scale + ")" }, g);
      if (reduce) { g.setAttribute("transform", "translate(" + (narrow ? 60 : 300) + " " + top + ")"); return; }
      svg("animateMotion", { dur: dur + "s", begin: begin + "s", repeatCount: "indefinite", path: path, rotate: "auto", keyPoints: "0;0.06;1", keyTimes: "0;0.14;1", calcMode: "linear" }, g);
    }
    plane(route, narrow ? 16 : 13, 0, narrow ? 1.05 : 1.25, "#0F0F0F");
    plane(route, narrow ? 16 : 13, narrow ? -8 : -6.5, narrow ? 1.05 : 1.25, "#2747F5");
    plane(route2, narrow ? 14 : 18, 0, 0.8, "#55606E");
  }

  /* Quiz */
  var qz = $("#qzChart"), qzState = null;
  function quizInit() {
    if (!qz || qzState) return;
    var seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var P = []; for (var i = 0; i < 16; i++) P.push([24 + rnd() * 312, 18 + rnd() * 150]);
    svg("rect", { x: 1, y: 1, width: 358, height: 178, rx: 12, fill: "none", stroke: RULE, "stroke-dasharray": "3 4" }, qz);
    var lines = svg("g", {}, qz), dots = P.map(function (p) { return svg("circle", { cx: p[0], cy: p[1], r: 6, fill: "#fff", stroke: INK, "stroke-width": 1.5 }, qz); });
    var you = svg("g", {}, qz); svg("circle", { r: 10, fill: BLUE, stroke: INK, "stroke-width": 1.8 }, you);
    var yl = txt(you, 14, -12, T("qz.you"), { "font-family": MONO, "font-size": 10.5, fill: INK, "font-weight": 500 });
    var pos = [180, 95], target = [180, 95], hover = false;
    function update() {
      var dd = P.map(function (p, i) { return [Math.hypot((p[0] - pos[0]) * 1.2, (p[1] - pos[1]) * 0.85), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 3);
      lines.innerHTML = ""; dots.forEach(function (c) { c.setAttribute("fill", "#fff"); c.setAttribute("r", 6); });
      dd.forEach(function (x, k) { var p = P[x[1]]; svg("line", { x1: pos[0], y1: pos[1], x2: p[0], y2: p[1], stroke: k ? MUTE : INK, "stroke-width": k ? 1.2 : 2, "stroke-dasharray": k ? "3 3" : null }, lines); dots[x[1]].setAttribute("fill", k ? LIME : "#B7D12A"); dots[x[1]].setAttribute("r", k ? 7 : 9); });
      you.setAttribute("transform", "translate(" + pos[0].toFixed(1) + " " + pos[1].toFixed(1) + ")"); yl.setAttribute("x", pos[0] > 290 ? -66 : 14);
    }
    update(); qzState = { label: yl };
    (function tick() { if (!hover && !reduce) { if (Math.hypot(target[0] - pos[0], target[1] - pos[1]) < 2) target = [40 + Math.random() * 280, 26 + Math.random() * 130]; pos[0] += (target[0] - pos[0]) * 0.025; pos[1] += (target[1] - pos[1]) * 0.025; update(); } requestAnimationFrame(tick); })();
    function setFrom(e) { var r = qz.getBoundingClientRect(); pos = [clamp((e.clientX - r.left) / r.width * 360, 10, 350), clamp((e.clientY - r.top) / r.height * 200, 10, 170)]; target = pos.slice(); update(); }
    qz.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { hover = true; setFrom(e); } });
    qz.addEventListener("pointerleave", function () { hover = false; });
    qz.addEventListener("pointerdown", function (e) { hover = true; setFrom(e); setTimeout(function () { hover = false; }, 2500); });
  }

  /* abas de projetos */
  $$(".ptab").forEach(function (t) {
    t.addEventListener("click", function () {
      $$(".ptab").forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-selected", "false"); });
      t.classList.add("on"); t.setAttribute("aria-selected", "true");
      $$(".pp").forEach(function (p) { p.classList.remove("on"); });
      var p = $("#pp-" + t.getAttribute("data-p")); if (p) p.classList.add("on");
      var k = t.getAttribute("data-p");
      if (k === "fs") drawPipe(true);
      if (k === "ant") nestDraw();
      if (k === "qz") quizInit();
    });
  });
  var projects = $("#projects"); if (projects) { projects.__onIn = function () { drawPipe(true); }; watch(projects); }

  /* ANT */
  $$(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      $$(".tab").forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-selected", "false"); });
      tab.classList.add("on"); tab.setAttribute("aria-selected", "true");
      $$(".pane").forEach(function (p) { p.classList.remove("on"); });
      var p = $("#pane-" + tab.getAttribute("data-tab")); if (p) p.classList.add("on");
      if (tab.getAttribute("data-tab") === "ne") nestDraw();
    });
  });
  var alVals = [4, 60, 45], alMax = [15, 100, 100];
  function alColor(s) { return s < 35 ? "#2DB36B" : s < 55 ? "#E3A21A" : s < 75 ? ORANGE : "#E0362B"; }
  function alLevel(s) { var lv = T("al.lv") || []; return s < 35 ? lv[0] : s < 55 ? lv[1] : s < 75 ? lv[2] : lv[3]; }
  function alRender() {
    var g = $("#gauge"); if (!g) return;
    var nd = Math.min(100, alVals[0] / 15 * 100), score = Math.round(nd * 0.4 + alVals[1] * 0.35 + alVals[2] * 0.25), c = alColor(score);
    $("#alScore").textContent = score; $("#alScore").style.color = c; $("#alLevel").textContent = alLevel(score); $("#alLevel").style.color = c;
    g.innerHTML = "";
    svg("path", { d: "M20 112 A90 90 0 0 1 200 112", fill: "none", stroke: "#DAD6CC", "stroke-width": 14, "stroke-linecap": "round" }, g);
    var a = Math.PI * (1 - score / 100), ex = 110 + 90 * Math.cos(a), ey = 112 - 90 * Math.sin(a);
    if (score > 0) svg("path", { d: "M20 112 A90 90 0 0 1 " + ex.toFixed(1) + " " + ey.toFixed(1), fill: "none", stroke: c, "stroke-width": 14, "stroke-linecap": "round" }, g);
    svg("circle", { cx: ex, cy: ey, r: 9, fill: "#fff", stroke: INK, "stroke-width": 2 }, g);
    var ch = $$("#alChain li"), d = alVals[0]; ch.forEach(function (n) { n.classList.remove("hit", "warn"); });
    if (ch.length) { if (d > 0 && d < 5) ch[2].classList.add("warn"); else if (d >= 5 && d < 10) { ch[2].classList.add("hit"); ch[3].classList.add("warn"); } else if (d >= 10) { ch[2].classList.add("hit"); ch[3].classList.add("hit"); ch[4].classList.add(score >= 75 ? "hit" : "warn"); } }
  }
  function alBuild() {
    var box = $("#alSliders"); if (!box) return;
    var F = T("al.f") || [], U = T("al.u") || [];
    box.innerHTML = F.map(function (f, i) { return '<div class="sl"><label for="al' + i + '">' + f + '<span><b id="alv' + i + '">' + alVals[i] + "</b> " + U[i] + '</span></label><input id="al' + i + '" type="range" min="0" max="' + alMax[i] + '" step="1" value="' + alVals[i] + '" style="--p:' + (alVals[i] / alMax[i] * 100) + '%"></div>'; }).join("");
    $$("input", box).forEach(function (inp, i) { inp.addEventListener("input", function () { alVals[i] = +inp.value; $("#alv" + i).textContent = inp.value; inp.style.setProperty("--p", (inp.value / alMax[i] * 100) + "%"); alRender(); }); });
    $("#alChain").innerHTML = (T("al.chain") || []).map(function (c) { return "<li>" + c + "</li>"; }).join("");
    alRender();
  }
  var neSeries = [22, 25, 31, 29, 44, 38, 62, 54, 41, 33, 28, 24], neCamps = [[3, 5], [8, 9]], neWeek = 6;
  var neRoots = [[52, 21, 16, 11], [44, 26, 18, 12], [38, 30, 20, 12], [41, 25, 22, 12], [61, 18, 13, 8], [55, 22, 14, 9], [68, 15, 11, 6], [59, 20, 13, 8], [46, 24, 19, 11], [40, 27, 21, 12], [36, 29, 23, 12], [33, 31, 24, 12]];
  function nestRoots() {
    var box = $("#neRoots"); if (!box) return;
    var v = neRoots[neWeek], C = T("ne.c") || [], order = v.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return b[0] - a[0]; });
    box.innerHTML = order.map(function (o) { return '<div class="rrow"><div class="rtop"><span>' + C[o[1]] + '</span><b class="mono">' + o[0] + '%</b></div><div class="rbar"><i></i></div></div>'; }).join("");
    raf2(function () { $$(".rbar i", box).forEach(function (b, k) { b.style.width = order[k][0] + "%"; }); });
    $("#neWeek").textContent = strip(T("ne.wk")) + " " + (neWeek + 1);
  }
  function nestDraw() {
    var s = $("#nestChart"); if (!s) return; s.innerHTML = "";
    var L = 36, R = 548, Tt = 14, B = 196, n = neSeries.length, X = function (i) { return L + i * (R - L) / (n - 1); }, Y = function (v) { return B - (B - Tt) * v / 80; };
    neCamps.forEach(function (c) { svg("rect", { x: X(c[0]) - 10, y: Tt, width: X(c[1]) - X(c[0]) + 20, height: B - Tt, fill: "rgba(46,107,255,.1)", rx: 6 }, s); });
    [0, 40, 80].forEach(function (g) { svg("line", { x1: L, x2: R, y1: Y(g), y2: Y(g), stroke: "#DAD6CC", "stroke-dasharray": g ? "3 4" : null }, s); txt(s, L - 8, Y(g) + 4, String(g), { "font-family": MONO, "font-size": 10, fill: MUTE, "text-anchor": "end" }); });
    var d = neSeries.map(function (v, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1); }).join(" ");
    svg("path", { d: d + " L" + X(n - 1) + " " + B + " L" + X(0) + " " + B + "Z", fill: "rgba(255,138,76,.14)" }, s);
    drawLine(svg("path", { d: d, fill: "none", stroke: INK, "stroke-width": 2.4, "stroke-linejoin": "round" }, s), 0, !s.__seen, 1200); s.__seen = true;
    neSeries.forEach(function (v, i) {
      var on = i === neWeek;
      svg("circle", { cx: X(i), cy: Y(v), r: on ? 8 : 4.5, fill: on ? BLUE : "#fff", stroke: INK, "stroke-width": 1.8 }, s);
      txt(s, X(i), B + 18, strip(T("ne.wk")).charAt(0) + (i + 1), { "font-family": MONO, "font-size": 9.5, fill: on ? INK : MUTE, "text-anchor": "middle" });
      var hit = svg("rect", { x: X(i) - (R - L) / (n - 1) / 2, y: Tt, width: (R - L) / (n - 1), height: B - Tt + 22, fill: "transparent", tabindex: 0, role: "button", "aria-label": strip(T("ne.wk")) + " " + (i + 1) }, s);
      var pick = function () { neWeek = i; nestDraw(); nestRoots(); };
      hit.addEventListener("click", pick); hit.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    var lg = svg("g", {}, s);
    svg("rect", { x: L + 6, y: Tt + 4, width: 12, height: 12, rx: 3, fill: "rgba(46,107,255,.3)" }, lg); txt(lg, L + 24, Tt + 14, T("ne.camp"), { "font-family": MONO, "font-size": 10.5, fill: INK });
    svg("line", { x1: L + 128, x2: L + 146, y1: Tt + 10, y2: Tt + 10, stroke: INK, "stroke-width": 2.4 }, lg); txt(lg, L + 152, Tt + 14, T("ne.idx"), { "font-family": MONO, "font-size": 10.5, fill: INK });
  }
  var trBase = { imp: 6, hit: 4, src: [[2, 3], [1, 2], [1, 1]] }, trState = null, trDone = {};
  function trReset() { trState = JSON.parse(JSON.stringify(trBase)); trDone = {}; trRender(); }
  function trRender() {
    var box = $("#trRecs"); if (!box) return;
    box.innerHTML = (T("tr.recs") || []).map(function (r, i) {
      var done = trDone[i];
      return '<div class="rec' + (done ? " done" : "") + '"><h5>' + r[0] + "</h5><p>" + r[1] + '</p><div class="acts">' + (done ? '<span class="res-tag">' + (done === "hit" ? T("tr.hit") : T("tr.miss")) + "</span>" : '<button class="btn btn-ink btn-sm" type="button" data-r="' + i + '" data-v="hit">' + T("tr.hit") + '</button><button class="btn btn-line btn-sm" type="button" data-r="' + i + '" data-v="miss">' + T("tr.miss") + "</button>") + "</div></div>";
    }).join("");
    $$("button[data-r]", box).forEach(function (b) { b.addEventListener("click", function () { var i = +b.getAttribute("data-r"), v = b.getAttribute("data-v"); trDone[i] = v; trState.imp++; trState.src[i][1]++; if (v === "hit") { trState.hit++; trState.src[i][0]++; } trRender(); }); });
    $("#trAcc").textContent = fmt(trState.hit / trState.imp * 100, 1);
    var S = T("tr.srcs") || [];
    $("#trSrc").innerHTML = trState.src.map(function (x, i) { return '<div class="srow"><span>' + S[i] + '</span><b class="mono">' + x[0] + "/" + x[1] + " · " + fmt(x[0] / x[1] * 100, 0) + "%</b></div>"; }).join("");
  }
  var trResetBtn = $("#trReset"); if (trResetBtn) trResetBtn.addEventListener("click", trReset);
  function antLabels() { alBuild(); nestDraw(); nestRoots(); if (!trState) trReset(); else trRender(); }

  /* Prisma */
  function drawPrism(el) {
    if (!el) return;
    var SPEC = ["#FF2D6F", "#FF5C3A", "#FF9A1F", "#F2C230", "#D8E24A", "#5FD66B", "#33D2B4", "#35A8F0", "#4C6BF5", "#9B57F0"], CY = 4.2, TH = 0.24, TO = 0.82;
    function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function pulse(node, from, to, len, width) {
      var P = width * 9; node.setAttribute("stroke-dasharray", P + " " + (len + P * 2 + 40));
      if (reduce) { node.setAttribute("stroke-dasharray", "none"); node.setAttribute("opacity", ".75"); return; }
      node.setAttribute("stroke-dashoffset", P);
      svg("animate", { attributeName: "stroke-dashoffset", values: (from > 0 ? P + ";" : "") + P + ";" + (-len) + ";" + (-len), keyTimes: (from > 0 ? "0;" : "") + from + ";" + to + ";1", dur: CY + "s", repeatCount: "indefinite" }, node);
    }
    function flash(node, at, attr, vals) { if (reduce) return; svg("animate", { attributeName: attr, values: vals, keyTimes: "0;" + at + ";" + Math.min(1, at + .12) + ";1", dur: CY + "s", repeatCount: "indefinite" }, node); }
    el.innerHTML = "";
    var defs = svg("defs", {}, el), f = svg("filter", { id: "pz-glow", x: "-70%", y: "-70%", width: "240%", height: "240%" }, defs);
    svg("feGaussianBlur", { stdDeviation: "3.2", result: "b" }, f); var mg = svg("feMerge", {}, f); svg("feMergeNode", { in: "b" }, mg); svg("feMergeNode", { in: "SourceGraphic" }, mg);
    var gF = svg("linearGradient", { id: "pz-face", x1: "0", y1: "0", x2: "1", y2: "1" }, defs);
    [["0%", "#FFFFFF", ".14"], ["48%", "#E9319C", ".24"], ["100%", "#3352E1", ".20"]].forEach(function (s) { svg("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] }, gF); });
    var gS = svg("linearGradient", { id: "pz-side", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
    [["0%", "#1B0E28", "1"], ["100%", "#4A2166", ".92"]].forEach(function (s) { svg("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] }, gS); });
    var px = 246, py = 172, s = 82, dx = 28, dy = -18, A = [px, py - s], B = [px + s * .87, py + s * .5], C = [px - s * .87, py + s * .5];
    var clip = svg("clipPath", { id: "pz-clip" }, defs); svg("polygon", { points: A + " " + B + " " + C }, clip);
    var E = lerp(A, C, .58), inX = 24;
    svg("polygon", { points: A[0] + "," + A[1] + " " + (A[0] + dx) + "," + (A[1] + dy) + " " + (B[0] + dx) + "," + (B[1] + dy) + " " + B[0] + "," + B[1], fill: "url(#pz-side)", stroke: "#6B3486" }, el);
    svg("polygon", { points: A[0] + "," + A[1] + " " + (A[0] + dx) + "," + (A[1] + dy) + " " + (C[0] + dx) + "," + (C[1] + dy) + " " + C[0] + "," + C[1], fill: "#2A1240", stroke: "#6B3486", opacity: ".92" }, el);
    svg("polygon", { points: A + " " + B + " " + C, fill: "url(#pz-face)", stroke: "#F8F0F8", "stroke-width": 1.8, "stroke-linejoin": "round" }, el);
    var beamG = svg("g", { filter: "url(#pz-glow)" }, el);
    svg("line", { x1: inX, y1: E[1], x2: E[0], y2: E[1], stroke: "#fff", "stroke-width": 1.6, opacity: ".2" }, beamG);
    pulse(svg("path", { d: "M" + inX + "," + E[1] + " L" + E[0] + "," + E[1], fill: "none", stroke: "#fff", "stroke-width": 3.4, "stroke-linecap": "round" }, beamG), 0, TH, Math.abs(E[0] - inX), 3.4);
    txt(el, inX, E[1] - 16, T("pz.in"), { "font-family": MONO, "font-size": 11, fill: "#C9B8D2" });
    var tx0 = 578, outer = svg("g", {}, el), inner = svg("g", { "clip-path": "url(#pz-clip)" }, el);
    for (var i = 0; i < 10; i++) {
      var ty = 44 + i * 26, col = SPEC[i], X = lerp(A, B, .42 + i * .026);
      var d = "M" + E[0].toFixed(1) + "," + E[1].toFixed(1) + " L" + X[0].toFixed(1) + "," + X[1].toFixed(1) + " Q" + (tx0 - 200) + "," + ((X[1] + ty) / 2 + (ty - X[1]) * .2) + " " + (tx0 - 28) + "," + ty;
      svg("path", { d: d, fill: "none", stroke: col, "stroke-width": 1.3, opacity: ".2" }, outer);
      var ray = svg("path", { d: d, fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round", filter: "url(#pz-glow)" }, outer);
      var inr = svg("path", { d: d, fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round", opacity: ".85", filter: "url(#pz-glow)" }, inner);
      var Ln = ray.getTotalLength ? ray.getTotalLength() : 620; pulse(ray, TH, TO, Ln, 3); pulse(inr, TH, TO, Ln, 4);
      var dot = svg("circle", { cx: tx0 - 18, cy: ty, r: 7, fill: "#1B0E28", stroke: col, "stroke-width": 2 }, outer);
      var halo = svg("circle", { cx: tx0 - 18, cy: ty, r: 7, fill: "none", stroke: col, "stroke-width": 1.5, opacity: "0", filter: "url(#pz-glow)" }, outer);
      var at = TO - .06 + i * .004; flash(halo, at, "r", "7;7;18;18"); flash(halo, at, "opacity", "0;.9;0;0"); flash(dot, at, "r", "7;7;9.5;7");
      txt(outer, tx0 - 2, ty + 4, strip(T("pz.guest")) + " " + (i + 1 < 10 ? "0" : "") + (i + 1), { "font-family": MONO, "font-size": 10.5, fill: "#D8CBDC" });
    }
    var hot = svg("circle", { cx: E[0], cy: E[1], r: 3, fill: "#fff", opacity: ".2", filter: "url(#pz-glow)" }, el); flash(hot, TH, "r", "3;3;9;3"); flash(hot, TH, "opacity", ".2;.2;1;.2");
    txt(el, px, py + s + 46, T("pz.cap1"), { "font-family": SANS, "font-size": 12, fill: "#F8F0F8", "text-anchor": "middle", "font-weight": 600 });
    txt(el, px, py + s + 63, T("pz.cap2"), { "font-family": MONO, "font-size": 10.5, fill: "#A794B0", "text-anchor": "middle" });
  }

  /* ---------------------------------------------------------- chuva de código binário (About) */
  var rain = $("#rain");
  if (rain && rain.getContext) {
    var rx = rain.getContext("2d"), rcols = [], RF = 15, rw = 0, rh = 0, rOn = false, rLast = 0, rDpr = Math.min(2, W.devicePixelRatio || 1);
    var rSize = function () {
      var r = rain.getBoundingClientRect(); if (!r.width) return;
      rw = r.width; rh = r.height; rain.width = Math.round(rw * rDpr); rain.height = Math.round(rh * rDpr); rx.setTransform(rDpr, 0, 0, rDpr, 0, 0);
      RF = rw < 380 ? 13 : 15; rcols = [];
      for (var i = 0, n = Math.ceil(rw / RF); i < n; i++) {
        var len = 12 + Math.floor(Math.random() * 20), ch = []; for (var k = 0; k < len; k++) ch.push(Math.random() < 0.5 ? "0" : "1");
        rcols.push({ y: Math.random() * (rh + len * RF), sp: 46 + Math.random() * 90, len: len, ch: ch, t: 0 });
      }
    };
    var rDraw = function (dt) {
      rx.clearRect(0, 0, rw, rh); rx.font = "500 " + (RF - 1) + "px 'Geist Mono', ui-monospace, monospace"; rx.textAlign = "center";
      rcols.forEach(function (c, i) {
        c.y += c.sp * dt; c.t += dt;
        if (c.t > 0.09) { c.t = 0; c.ch.unshift(Math.random() < 0.5 ? "0" : "1"); c.ch.pop(); }
        if (c.y - c.len * RF > rh) { c.y = -Math.random() * rh * 0.15; c.sp = 46 + Math.random() * 90; }
        var x = i * RF + RF / 2;
        for (var k = 0; k < c.len; k++) {
          var y = c.y - k * RF; if (y < -RF || y > rh + RF) continue;
          var a = 1 - k / c.len;
          rx.fillStyle = k === 0 ? "rgba(22,194,91," + Math.min(1, a + 0.1) + ")" : k < 3 ? "rgba(31,138,76," + (a * 0.9).toFixed(3) + ")" : "rgba(15,15,15," + (a * 0.42).toFixed(3) + ")";
          rx.fillText(c.ch[k], x, y);
        }
      });
    };
    var rFrame = function (ts) { if (!rOn) { rLast = 0; return; } var dt = rLast ? Math.min(0.05, (ts - rLast) / 1000) : 0.016; rLast = ts; rDraw(dt); requestAnimationFrame(rFrame); };
    rSize(); rDraw(0);
    var rLastW = W.innerWidth;
    W.addEventListener("resize", function () { if (W.innerWidth === rLastW) return; rLastW = W.innerWidth; rSize(); rDraw(0); });
    if ("IntersectionObserver" in W && !reduce) new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !rOn) { rOn = true; requestAnimationFrame(rFrame); } else if (!on) rOn = false; }).observe(rain);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { rSize(); rDraw(0); });
  }

  /* ---------------------------------------------------------- cursor Y2K com brilhos (só mouse) */
  if (fine && !reduce) {
    var spLast = 0, spCount = 0, SPC = ["#FF3DA8", "#B88BFF", "#B8E2FF", "#FFF36B", "#FFFFFF"];
    D.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var now = performance.now(); if (now - spLast < 45 || spCount > 18) return; spLast = now;
      var sp = D.createElement("i"); sp.className = "spark"; sp.setAttribute("aria-hidden", "true");
      var c = SPC[Math.floor(Math.random() * SPC.length)], sz = 7 + Math.random() * 8;
      sp.style.cssText = "left:" + (e.clientX + 10 + Math.random() * 10) + "px;top:" + (e.clientY + 12 + Math.random() * 10) + "px;width:" + sz + "px;height:" + sz + "px;--c:" + c + ";--dx:" + (Math.random() * 30 - 15).toFixed(0) + "px";
      D.body.appendChild(sp); spCount++;
      setTimeout(function () { sp.remove(); spCount--; }, 800);
    }, { passive: true });
  }

  /* ---------------------------------------------------------- celular e tablet: o mesmo 3D do desktop, guiado pela rolagem */
  /* No mouse, os cards inclinam com o cursor. No toque, eles inclinam com a rolagem; as pastas sobem quando a mesa entra na tela;
     os cases viram um carrossel em 3D (coverflow) enquanto você desliza. */
  function touchFX() {
    if (fine || reduce) return;
    html.classList.add("touch");
    var vis = new Set(), sel = ".kpi, .flip, .lead, .toc-card, .poster, .edu-card, .pp-grid, .how-g article";
    var tio = "IntersectionObserver" in W ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else { vis.delete(e.target); e.target.style.removeProperty("--sp"); } }); }, { rootMargin: "80px 0px" }) : null;
    function track() { $$(sel).forEach(function (n) { if (n.__sp) return; n.__sp = 1; if (tio) tio.observe(n); }); }
    track(); setTimeout(track, 1500); W.addEventListener("vg:lang", function () { setTimeout(track, 60); });
    var desk = $(".desk"), folders = $$(".desk .folder"), busy = false;
    function frame() {
      busy = false; var vh = W.innerHeight;
      vis.forEach(function (n) { var r = n.getBoundingClientRect(), c = r.top + r.height / 2, p = clamp((c - vh * 0.5) / (vh * 0.62), -1, 1); n.style.setProperty("--sp", p.toFixed(3)); });
      if (desk) { var dr = desk.getBoundingClientRect(), dp = clamp((vh * 0.95 - dr.top) / (vh * 0.55), 0, 1); folders.forEach(function (f, i) { var q = clamp(dp * 1.6 - i * 0.18, 0, 1); f.style.setProperty("--rise", (1 - q * q * (3 - 2 * q)).toFixed(3)); }); }
    }
    function req() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
    W.addEventListener("scroll", req, { passive: true }); W.addEventListener("resize", req); frame();
    /* carrossel dos cases em 3D */
    var cards = $("#caseCards");
    if (cards) {
      var cf = function () { var cr = cards.getBoundingClientRect(), mid = cr.left + cr.width / 2; $$(".ccard", cards).forEach(function (c) { var r = c.getBoundingClientRect(), p = clamp((r.left + r.width / 2 - mid) / (cr.width * 0.7), -1, 1); c.style.setProperty("--cx", p.toFixed(3)); c.style.setProperty("--cxa", Math.abs(p).toFixed(3)); }); };
      var cb = false; cards.addEventListener("scroll", function () { if (!cb) { cb = true; requestAnimationFrame(function () { cb = false; cf(); }); } }, { passive: true });
      W.addEventListener("resize", cf); setTimeout(cf, 300); W.addEventListener("vg:lang", function () { setTimeout(cf, 80); });
    }
  }

  /* ---------------------------------------------------------- seleção dos títulos acompanha a rolagem */
  /* Como arrastar o cursor no Docs: a cada rolagem a seleção avança ou recua letra por letra. */
  function selScroll() {
    var sels = $$(".ttl .sel"); if (!sels.length) return;
    sels.forEach(function (s) {
      if (s.querySelector(".sel-hl")) return;
      var h = D.createElement("i"); h.className = "sel-hl"; h.setAttribute("aria-hidden", "true");
      s.insertBefore(h, s.firstChild); s.classList.add("live");
    });
    function nodesOf(el) { var w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), a = [], n; while ((n = w.nextNode())) if (n.nodeValue.length) a.push(n); return a; }
    function upd(s, vh) {
      var r = s.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) return;
      var span = s.querySelector("[data-i18n]") || s, nodes = nodesOf(span), total = 0, i;
      for (i = 0; i < nodes.length; i++) total += nodes[i].nodeValue.length;
      var p = clamp((vh * 0.92 - r.top) / (vh * 0.4), 0, 1), k = Math.round(p * total), txt = span.textContent;
      if (s.__k === k && s.__w === Math.round(r.width) && s.__t === txt) return;
      s.__k = k; s.__w = Math.round(r.width); s.__t = txt;
      var hl = s.firstChild;
      if (!k || !nodes.length) { hl.innerHTML = ""; s.classList.remove("on"); return; }
      var left = k, eN = nodes[nodes.length - 1], eO = eN.nodeValue.length;
      for (i = 0; i < nodes.length; i++) { if (left <= nodes[i].nodeValue.length) { eN = nodes[i]; eO = left; break; } left -= nodes[i].nodeValue.length; }
      var rg = D.createRange(); rg.setStart(nodes[0], 0); rg.setEnd(eN, eO);
      var rs = rg.getClientRects(), lines = [];
      for (i = 0; i < rs.length; i++) {
        var q = rs[i]; if (q.width < 0.5) continue;
        var t = q.top - r.top, ln = null;
        for (var j = 0; j < lines.length; j++) if (Math.abs(lines[j].t - t) < 4) { ln = lines[j]; break; }
        if (!ln) lines.push({ t: t, l: q.left - r.left, r: q.right - r.left, h: q.height });
        else { ln.l = Math.min(ln.l, q.left - r.left); ln.r = Math.max(ln.r, q.right - r.left); ln.h = Math.max(ln.h, q.height); }
      }
      hl.innerHTML = lines.map(function (L) { return '<b style="left:' + L.l.toFixed(1) + "px;top:" + L.t.toFixed(1) + "px;width:" + (L.r - L.l).toFixed(1) + "px;height:" + L.h.toFixed(1) + 'px"></b>'; }).join("");
      var e = lines[lines.length - 1];
      if (e) { s.style.setProperty("--ex", e.r.toFixed(1) + "px"); s.style.setProperty("--ey", e.t.toFixed(1) + "px"); s.style.setProperty("--eh", e.h.toFixed(1) + "px"); s.style.setProperty("--sy", lines[0].t.toFixed(1) + "px"); s.style.setProperty("--sh", lines[0].h.toFixed(1) + "px"); s.style.setProperty("--sx", lines[0].l.toFixed(1) + "px"); }
      s.classList.add("on");
    }
    var tick = false;
    function run() { tick = false; var vh = W.innerHeight || D.documentElement.clientHeight; sels.forEach(function (s) { upd(s, vh); }); }
    function req() { if (!tick) { tick = true; requestAnimationFrame(run); } }
    W.addEventListener("scroll", req, { passive: true });
    W.addEventListener("resize", function () { sels.forEach(function (s) { s.__w = -1; }); req(); });
    W.__selRefresh = function () { sels.forEach(function (s) { s.__t = null; }); req(); };
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(W.__selRefresh);
    req();
  }

  /* ---------------------------------------------------------- iniciar */
  W.I18N = W.I18N || { pt: {} };
  applyLang();
  selScroll();
  touchFX();
  drawPipe(false);
  $$(".rv").forEach(watch);
  $$(".edu-card").forEach(watch);
  W.addEventListener("load", function () { layoutHero(); setupStack(); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { layoutHero(); setupStack(); });
})();
