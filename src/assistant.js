/* Bit · assistente do portfólio. Só fala sobre o Vitor.
   Perguntas prontas respondem na hora (banco em assistant-data.js). Perguntas livres vão para a IA
   (Gemini, via vitor-api /chat) quando o servidor está no ar; sem servidor, o banco local responde. */
(function () {
  "use strict";
  var W = window, D = document;
  var me = D.querySelector('script[src*="assistant.js"]'), src = me ? me.src : "";
  var VER = (src.match(/\?v=([^&]+)/) || [])[1] || "1", BASE = src ? src.replace(/assistant\.js.*$/, "") : "assets/js/";
  var API = (W.VG_API || "").replace(/\/$/, ""), apiOn = null;
  var reduce = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var touch = W.matchMedia && W.matchMedia("(hover: none)").matches;
  function $(s, c) { return (c || D).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lang() { var l = (W.__lang || D.documentElement.lang || "pt").slice(0, 2); return ["pt", "en", "es", "it", "fr"].indexOf(l) > -1 ? l : "pt"; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------------------------------------------------------------- dados */
  var data = null, dataP = null;
  function load() {
    if (dataP) return dataP;
    dataP = new Promise(function (ok, no) {
      var s = D.createElement("script"); s.src = BASE + "assistant-data.js?v=" + VER;
      s.onload = function () { data = W.ASD; ok(data); }; s.onerror = function () { dataP = null; no(); }; D.head.appendChild(s);
    });
    return dataP;
  }
  function L() { return data[lang()]; }
  function item(id) { var a = L().items; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }

  /* ---------------------------------------------------------------- personagem */
  var DEFS = '<svg class="bt-defs" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="btHead" cx="36%" cy="26%" r="85%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F0F2F7"/><stop offset=".85" stop-color="#D3D9E6"/><stop offset="1" stop-color="#BCC5D6"/></radialGradient>' +
    '<linearGradient id="btVisor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232A4D"/><stop offset="1" stop-color="#0B0E1C"/></linearGradient>' +
    '<radialGradient id="btEar" cx="32%" cy="28%" r="80%"><stop offset="0" stop-color="#8FB2FF"/><stop offset=".6" stop-color="#2E6BFF"/><stop offset="1" stop-color="#1B3FB0"/></radialGradient>' +
    '<radialGradient id="btBulb" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#9DBBFF"/><stop offset="1" stop-color="#2E6BFF"/></radialGradient>' +
    '<radialGradient id="btBody" cx="40%" cy="20%" r="90%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9D1E0"/></radialGradient>' +
    '<filter id="btGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    "</defs></svg>";
  function robot() {
    return '<svg class="bt-bot" viewBox="0 0 120 128" aria-hidden="true" focusable="false">' +
      '<ellipse class="b-shadow" cx="60" cy="121" rx="25" ry="4" fill="rgba(15,30,60,.2)"/>' +
      '<g class="b-float"><g class="b-head">' +
      '<rect x="45" y="96" width="30" height="16" rx="8" fill="url(#btBody)"/><circle cx="60" cy="104" r="2.6" fill="#2E6BFF"/>' +
      '<path d="M60 23V12" stroke="#A9B3C7" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="60" cy="10" r="9" fill="#2E6BFF" opacity=".25" filter="url(#btGlow)"/><circle class="b-bulb" cx="60" cy="10" r="5.6" fill="url(#btBulb)"/>' +
      '<ellipse cx="17" cy="60" rx="7.5" ry="12.5" fill="url(#btEar)"/><ellipse cx="103" cy="60" rx="7.5" ry="12.5" fill="url(#btEar)"/>' +
      '<rect x="19" y="21" width="82" height="78" rx="31" fill="url(#btHead)"/>' +
      '<rect x="19.5" y="21.5" width="81" height="77" rx="30.5" fill="none" stroke="rgba(20,40,90,.10)"/>' +
      '<ellipse cx="43" cy="32" rx="15" ry="5.5" fill="#fff" opacity=".9" transform="rotate(-16 43 32)"/>' +
      '<rect x="28" y="39" width="64" height="44" rx="20" fill="url(#btVisor)"/>' +
      '<path d="M35 47c7-5 16-6 25-5" stroke="rgba(255,255,255,.16)" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="36" cy="75" rx="4.2" ry="2.2" fill="#F6B5D1" opacity=".55"/><ellipse cx="84" cy="75" rx="4.2" ry="2.2" fill="#F6B5D1" opacity=".55"/>' +
      '<g class="b-eyes"><g class="b-blink"><g opacity=".55" filter="url(#btGlow)"><rect x="40" y="52" width="11" height="16" rx="5.5" fill="#DDF25B"/><rect x="69" y="52" width="11" height="16" rx="5.5" fill="#DDF25B"/></g>' +
      '<rect class="b-eye l" x="40" y="52" width="11" height="16" rx="5.5" fill="#E9FA7A"/><rect class="b-eye r" x="69" y="52" width="11" height="16" rx="5.5" fill="#E9FA7A"/>' +
      '<circle cx="43.6" cy="56" r="1.8" fill="#fff" opacity=".85"/><circle cx="72.6" cy="56" r="1.8" fill="#fff" opacity=".85"/></g></g>' +
      '<g class="b-happy" fill="none" stroke="#E9FA7A" stroke-width="3.6" stroke-linecap="round"><path d="M40 63q5.5-8 11 0"/><path d="M69 63q5.5-8 11 0"/></g>' +
      '<g class="b-dots" fill="#E9FA7A"><circle cx="48" cy="61" r="3.6"/><circle cx="60" cy="61" r="3.6"/><circle cx="72" cy="61" r="3.6"/></g>' +
      '<path class="b-mouth" d="M55 74q5 3.5 10 0" stroke="#E9FA7A" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
      '<g class="b-talk" fill="#E9FA7A"><rect x="52" y="72" width="3" height="5" rx="1.5"/><rect x="58.5" y="71" width="3" height="7" rx="1.5"/><rect x="65" y="72" width="3" height="5" rx="1.5"/></g>' +
      "</g></g></svg>";
  }
  var IC = {
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    rs: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------------------------------------------------------------- montagem */
  var root = D.createElement("div"); root.className = "bt"; root.setAttribute("data-s", "idle");
  root.innerHTML = DEFS +
    '<button type="button" class="bt-launch" aria-haspopup="dialog" aria-expanded="false" aria-label="Bit">' + robot() + "</button>" +
    '<div class="bt-nudge" aria-hidden="true"></div>' +
    '<section class="bt-panel" role="dialog" aria-modal="false" aria-labelledby="btName">' +
    '<header class="bt-h"><div class="bt-av">' + robot() + '</div><div class="bt-ht"><b id="btName">Bit</b><span class="bt-role"><i class="bt-live"></i><span class="bt-rl"></span></span></div>' +
    '<button type="button" class="bt-rs">' + IC.rs + '</button><button type="button" class="bt-x">' + IC.x + "</button></header>" +
    '<div class="bt-log" role="log" aria-live="polite"></div>' +
    '<div class="bt-sug"><div class="bt-cats" role="tablist"></div><div class="bt-chips"></div></div>' +
    '<form class="bt-f" autocomplete="off"><input type="text" maxlength="400" enterkeyhint="send"><button type="submit" class="bt-send">' + IC.send + "</button></form>" +
    '<p class="bt-note"></p></section>';
  D.body.appendChild(root);
  var launch = $(".bt-launch", root), nudge = $(".bt-nudge", root), panel = $(".bt-panel", root), log = $(".bt-log", root),
    cats = $(".bt-cats", root), chips = $(".bt-chips", root), form = $(".bt-f", root), input = $("input", form), send = $(".bt-send", root);

  var state = { open: false, cat: "_", asked: {}, hist: [], busy: false, funI: -1, last: null };
  var sT = 0;
  function mood(s, ms) { clearTimeout(sT); root.setAttribute("data-s", s); if (ms) sT = setTimeout(function () { root.setAttribute("data-s", "idle"); }, ms); }

  function texts() {
    if (!data) return;
    var u = L().ui;
    launch.setAttribute("aria-label", u.open); $("#btName").textContent = u.name; $(".bt-rl", root).textContent = u.role;
    $(".bt-x", root).setAttribute("aria-label", u.close); $(".bt-rs", root).setAttribute("aria-label", u.reset); $(".bt-rs", root).title = u.reset;
    input.placeholder = u.ph; send.setAttribute("aria-label", u.send); $(".bt-note", root).textContent = u.note;
    nudge.innerHTML = "<b>" + esc(u.name) + "</b> · " + esc(u.nudge);
    drawCats(); drawChips();
  }

  /* ---------------------------------------------------------------- texto das mensagens */
  function md(s) {
    var h = esc(s);
    h = h.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, u) {
      if (u === "#quiz") return '<a href="#projects" data-act="quiz">' + t + "</a>";
      if (u === "#ant") return '<a href="#projects" data-act="ant">' + t + "</a>";
      if (u.charAt(0) === "#") return '<a href="' + u + '" data-act="go">' + t + "</a>";
      var ext = /^(https?:|mailto:)/.test(u) || /^(flights|refs)\//.test(u);
      return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + t + "</a>";
    });
    h = h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, function (m, p, u) { return p + '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 38) + "</a>"; });
    return h.replace(/\n/g, "<br>");
  }
  function stream(el) { /* cada palavra entra em sequência, como se estivesse sendo digitada */
    if (reduce) return 0;
    var n = 0, walk = D.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], t;
    while ((t = walk.nextNode())) nodes.push(t);
    nodes.forEach(function (node) {
      var parts = node.nodeValue.split(/(\s+)/), f = D.createDocumentFragment();
      parts.forEach(function (p) { if (!p) return; if (/^\s+$/.test(p)) { f.appendChild(D.createTextNode(p)); return; } var s = D.createElement("span"); s.className = "w"; s.style.setProperty("--i", Math.min(n++, 140)); s.textContent = p; f.appendChild(s); });
      node.parentNode.replaceChild(f, node);
    });
    return Math.min(n, 140) * 16 + 320;
  }
  function bottom() { log.scrollTop = log.scrollHeight; }
  function msg(who, text, end) {
    var el = D.createElement("div"); el.className = "bt-m " + who;
    if (who === "u") el.textContent = text; else el.innerHTML = md(text);
    log.appendChild(el);
    var dur = who === "b" ? stream(el) : 0;
    requestAnimationFrame(bottom);
    if (who === "b") { mood("talk"); setTimeout(function () { mood(end || "happy", end === "no" ? 1000 : 1400); }, Math.max(500, dur)); }
    return el;
  }
  function typing() { var el = D.createElement("div"); el.className = "bt-m b typing"; el.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(el); requestAnimationFrame(bottom); mood("think"); return el; }

  /* ---------------------------------------------------------------- sugestões */
  function drawCats() {
    if (!data) return;
    var d = L(), h = '<button type="button" class="bt-cat' + (state.cat === "_" ? " on" : "") + '" data-c="_">✦</button>';
    d.cats.forEach(function (c) { h += '<button type="button" class="bt-cat' + (state.cat === c[0] ? " on" : "") + '" data-c="' + c[0] + '">' + esc(c[1]) + "</button>"; });
    cats.innerHTML = h;
  }
  function picks() {
    var d = L(), out = [];
    if (state.cat !== "_") return d.items.filter(function (i) { return i.c === state.cat; });
    if (!state.last) return d.start.map(item);
    var cur = item(state.last), pool = d.items.filter(function (i) { return !state.asked[i.id] && i.id !== state.last; });
    pool.filter(function (i) { return cur && i.c === cur.c; }).slice(0, 2).forEach(function (i) { out.push(i); });
    pool.forEach(function (i) { if (out.length < 4 && out.indexOf(i) < 0 && (!cur || i.c !== cur.c)) out.push(i); });
    if (!out.length) out = d.start.map(item);
    if (state.last === "fun" && out.indexOf(item("fun")) < 0) out.unshift(item("fun"));
    return out;
  }
  function drawChips() {
    if (!data) return;
    chips.innerHTML = picks().map(function (i, n) { return '<button type="button" class="bt-chip' + (state.asked[i.id] && i.id !== "fun" ? " done" : "") + '" data-q="' + i.id + '" style="--i:' + n + '">' + esc(i.q) + "</button>"; }).join("");
    chips.scrollLeft = 0;
  }
  cats.addEventListener("click", function (e) { var b = e.target.closest(".bt-cat"); if (!b) return; state.cat = b.getAttribute("data-c"); drawCats(); drawChips(); });
  chips.addEventListener("click", function (e) { var b = e.target.closest(".bt-chip"); if (b) ask(b.getAttribute("data-q")); });

  /* ---------------------------------------------------------------- respostas */
  function answerOf(it) {
    if (it.id !== "fun") return it.a;
    var f = L().fun; state.funI = (state.funI + 1 + (state.funI < 0 ? Math.floor(Math.random() * f.length) : 0)) % f.length; return f[state.funI];
  }
  function remember(role, text) { state.hist.push({ role: role, text: String(text).slice(0, 900) }); if (state.hist.length > 12) state.hist = state.hist.slice(-12); }
  function ask(id) {
    if (state.busy) return;
    var it = item(id); if (!it) return;
    state.busy = true; msg("u", it.q); remember("user", it.q);
    var t = typing(), a = answerOf(it);
    setTimeout(function () {
      t.remove(); msg("b", a); remember("model", a);
      state.asked[id] = 1; state.last = id; state.cat = "_"; state.busy = false; drawCats(); drawChips();
    }, 520 + Math.min(700, a.length * 2));
  }

  /* busca local: palavras-chave do banco, com fronteira de palavra */
  function norm(s) { return " " + String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9@.+#\- ]+/g, " ").replace(/\s+/g, " ") + " "; }
  function local(text) {
    var t = norm(text), best = null, bs = 0;
    L().items.forEach(function (i) {
      var s = 0;
      i.k.concat([i.q]).forEach(function (k) {
        var nk = norm(k).trim(); if (!nk) return;
        var hit = nk.length < 4 ? t.indexOf(" " + nk + " ") > -1 : t.indexOf(" " + nk) > -1;
        if (hit) s += nk === norm(i.q).trim() ? 10 : 1 + Math.min(nk.length, 14) / 7;
      });
      if (s > bs) { bs = s; best = i; }
    });
    return bs >= 1.5 ? best : null;
  }
  var ABOUT = /\b(vitor|guedes|ele|dele|nele|he|him|his|el|él|lui|il|suo|sua|son|sa|ses|portf[oó]lio|portfolio|voc[eê]|you|bit)\b/i;
  function offline(text) {
    var it = local(text), u = L().ui;
    if (it) { state.asked[it.id] = 1; state.last = it.id; return answerOf(it); }
    if (ABOUT.test(text)) return u.unknown;
    return u.no;
  }
  function chat(text) {
    return fetch(API + "/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: lang(), messages: state.hist.slice(-10) }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (r.status === 429) return { limit: true }; if (!r.ok || !j.ok || !j.text) throw new Error("chat"); return j; }); });
  }
  function free(text) {
    text = text.trim().slice(0, 400); if (!text || state.busy) return;
    state.busy = true; send.disabled = true; msg("u", text); remember("user", text);
    var t = typing(), t0 = Date.now();
    function done(a, keepMood) {
      setTimeout(function () {
        t.remove(); msg("b", a, keepMood); remember("model", a); state.busy = false; send.disabled = false; state.cat = "_"; drawCats(); drawChips();
      }, Math.max(0, 650 - (Date.now() - t0)));
    }
    var hit = local(text);
    if (!(API && apiOn)) { var a = offline(text); done(a, a === L().ui.no ? "no" : null); return; }
    chat(text).then(function (j) {
      if (j.limit) { done(L().ui.limit); return; }
      if (j.off) { if (hit) { state.asked[hit.id] = 1; state.last = hit.id; } done(j.text, "no"); return; }
      if (hit) { state.asked[hit.id] = 1; state.last = hit.id; }
      done(j.text);
    }).catch(function () { var a = offline(text); done(a, a === L().ui.no ? "no" : null); });
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); var v = input.value; input.value = ""; free(v); if (touch) input.blur(); });

  /* ---------------------------------------------------------------- abrir e fechar */
  function greet() { if (log.children.length) return; msg("b", L().ui.hi); }
  function open() {
    hideNudge(); ss("bt-seen", "1");
    load().then(function () {
      texts(); state.open = true; root.classList.add("open"); launch.setAttribute("aria-expanded", "true");
      greet(); if (!touch) setTimeout(function () { input.focus({ preventScroll: true }); }, 350);
      if (apiOn === null && API) fetch(API + "/health").then(function (r) { return r.json(); }).then(function (h) { apiOn = !!h.chat; }).catch(function () { apiOn = false; });
    });
  }
  function close() { state.open = false; root.classList.remove("open"); launch.setAttribute("aria-expanded", "false"); launch.focus({ preventScroll: true }); }
  launch.addEventListener("click", open);
  nudge.addEventListener("click", open);
  $(".bt-x", root).addEventListener("click", close);
  $(".bt-rs", root).addEventListener("click", function () { log.innerHTML = ""; state.asked = {}; state.hist = []; state.last = null; state.cat = "_"; drawCats(); drawChips(); greet(); });
  D.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.open) close(); });
  log.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-act]"); if (!a) return;
    e.preventDefault();
    var act = a.getAttribute("data-act"), href = a.getAttribute("href");
    if (W.innerWidth < 700) close();
    if (act === "quiz" && W.__openQuiz) { W.__openQuiz(1); return; }
    if (act === "ant" && W.__openANT) { W.__openANT(); return; }
    var t = D.querySelector(href); if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
  W.addEventListener("vg:lang", function () { if (data) texts(); });

  /* ---------------------------------------------------------------- olhar acompanha o cursor */
  var px = 0, py = 0, raf = 0;
  function gaze() {
    raf = 0;
    var el = state.open ? $(".bt-av", root) : launch, r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .45;
    var dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
    root.style.setProperty("--bt-gx", (dx / d * 3.6 * k).toFixed(2) + "px"); root.style.setProperty("--bt-gy", (dy / d * 2.6 * k).toFixed(2) + "px");
  }
  if (!touch && !reduce) D.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(gaze); }, { passive: true });
  if (touch && !reduce) setInterval(function () { if (root.getAttribute("data-s") !== "idle") return; var a = Math.random() * Math.PI * 2; root.style.setProperty("--bt-gx", (Math.cos(a) * 3).toFixed(2) + "px"); root.style.setProperty("--bt-gy", (Math.sin(a) * 2).toFixed(2) + "px"); }, 2600);
  setInterval(function () { if (!state.open && root.getAttribute("data-s") === "idle" && !D.hidden) mood("wave", 1150); }, 14000);

  /* teclado do celular: mantém o painel acima dele */
  if (W.visualViewport) {
    var vv = W.visualViewport;
    var fit = function () { var kb = Math.max(0, W.innerHeight - vv.height - vv.offsetTop); root.style.setProperty("--bt-kb", kb + "px"); root.style.setProperty("--bt-vh", (vv.height + (kb ? 0 : 0)) + "px"); if (state.open) requestAnimationFrame(bottom); };
    vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit);
  }

  /* ---------------------------------------------------------------- convite discreto */
  var nT = 0;
  function hideNudge() { clearTimeout(nT); nudge.classList.remove("on"); }
  function idle(fn) { (W.requestIdleCallback || function (f) { return setTimeout(f, 1200); })(fn, { timeout: 4000 }); }
  W.addEventListener("load", function () {
    idle(function () {
      load().then(function () {
        texts();
        if (!ss("bt-seen")) setTimeout(function () { if (state.open) return; nudge.classList.add("on"); mood("wave", 1150); nT = setTimeout(hideNudge, 7000); ss("bt-seen", "1"); }, 5200);
      }).catch(function () {});
    });
  });
})();
