/* VESPER · a pantera do site. Fica no canto, observa o cursor, brinca, come, canta e ronrona. */
(function () {
  "use strict";
  var W = window, D = document;
  var root = D.getElementById("vp"); if (!root) return;
  var cat = D.getElementById("vpCat"), say = D.getElementById("vpSay"), ui = D.getElementById("vpUi");
  var head = D.getElementById("vpHead"), irisL = D.getElementById("vpIrisL"), irisR = D.getElementById("vpIrisR");
  var tail = D.getElementById("vpTail"), tailHl = D.getElementById("vpTailHl");
  var mq = function (q) { return W.matchMedia && W.matchMedia(q).matches; };
  var reduce = mq("(prefers-reduced-motion: reduce)"), fine = mq("(hover: hover) and (pointer: fine)");
  var T = function (k) { try { return (W.__T && W.__T(k)) || ""; } catch (e) { return ""; } };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  function store(k, v) { try { if (v === undefined) return W.localStorage.getItem(k); if (v === null) W.localStorage.removeItem(k); else W.localStorage.setItem(k, v); } catch (e) { return null; } }

  var MODES = ["sit", "lie", "belly", "hunt", "eat", "sing", "purr", "yawn", "groom"];
  var st = {
    mode: "sit", act: null, actUntil: 0, x: 0, y: 0, run: false,
    px: -1, py: -1, pAt: -1e9, pv: 0, pTouch: false, lastInteract: 0, nextIdle: 0,
    petAcc: 0, petFx: 0, prrFx: 0, nextBlink: 0, nextTw: 0, nextSwat: 0, nextLook: 0, look: [0, 0],
    eye: [0, 0, 0, 0], hd: [0, 0, 0], tailPh: 0, lie: 0, ball: null, bowl: null, treat: null, hits: 0, greeted: false, zzFx: 0, noteFx: 0, singSide: 1
  };
  var zoneW = 0, catW = 0, catH = 0, home = 0, now = performance.now() / 1000;

  function measure() {
    zoneW = root.clientWidth; catW = cat.offsetWidth; catH = cat.offsetHeight || catW * 220 / 240;
    home = Math.max(0, zoneW - catW);
    if (!st.init) { st.x = home; st.init = true; }
    st.x = clamp(st.x, 0, home);
  }
  function mode(m) {
    if (st.mode === m) return;
    MODES.forEach(function (k) { cat.classList.toggle("is-" + k, k === m); });
    if (m !== "lie") cat.classList.remove("sleep");
    st.mode = m; st.since = now;
  }
  function flag(c, on) { cat.classList.toggle(c, !!on); }
  function pulse(c, ms) { cat.classList.add(c); setTimeout(function () { cat.classList.remove(c); }, ms); }
  function interact() { st.lastInteract = now; st.nextIdle = now + rnd(5, 9); }
  function startAct(name, dur) { st.act = name; st.actUntil = now + dur; interact(); }
  function endAct() {
    var a = st.act; st.act = null;
    if (a === "sing") root.classList.remove("singing");
    if (a === "belly") flag("bpurr", false);
    if (a === "play" && st.ball) { var b = st.ball.el; b.style.transition = "opacity .5s"; b.style.opacity = "0"; setTimeout(function () { b.remove(); }, 520); st.ball = null; fx("heart", "♥"); }
    if (a === "eat") { if (st.bowl) { var bw = st.bowl; bw.style.opacity = "0"; bw.style.transform = "scale(.6)"; setTimeout(function () { bw.remove(); }, 450); st.bowl = null; } mode("purr"); startAct("purr", 1.4); fx("heart", "♥"); return; }
    mode("sit"); interact();
  }

  /* fala e partículas */
  var sayTo = 0;
  function speak(txt, ms) { if (!txt) return; say.textContent = txt; say.classList.add("on"); clearTimeout(sayTo); sayTo = setTimeout(function () { say.classList.remove("on"); }, ms || 1500); }
  function headPos() { return [st.x + catW * 0.5, root.clientHeight - catH + catH * (st.mode === "belly" ? 0.78 : st.mode === "lie" ? 0.5 : 0.3) + st.y]; }
  function fx(kind, txt, o) {
    o = o || {}; var e = D.createElement("span"); e.className = "vp-fx " + kind; if (txt) e.textContent = txt;
    var p = o.at || headPos();
    e.style.left = (p[0] + (o.dx || 0)) + "px"; e.style.top = (p[1] + (o.dy || 0)) + "px";
    e.style.setProperty("--x0", (o.x0 || 0) + "px"); e.style.setProperty("--x1", (o.x1 !== undefined ? o.x1 : rnd(-26, 26)) + "px");
    e.style.setProperty("--y1", (o.y1 !== undefined ? o.y1 : -rnd(60, 95)) + "px"); e.style.setProperty("--r", (o.r || rnd(-20, 20)) + "deg");
    e.style.setProperty("--d", (o.d || 1.6) + "s"); if (o.c) e.style.setProperty("--c", o.c);
    root.appendChild(e); setTimeout(function () { e.remove(); }, (o.d || 1.6) * 1000 + 60);
  }
  function meow() { pulse("meow", 380); speak(T("pet.meow"), 1100); fx("heart", "♥", { dy: -10 }); interact(); }

  /* ações */
  var SVG_BALL = '<svg viewBox="0 0 40 40"><defs><radialGradient id="vpDb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#C9CED8"/><stop offset="1" stop-color="#6E7686"/></radialGradient><clipPath id="vpDc"><circle cx="20" cy="20" r="17"/></clipPath></defs><circle cx="20" cy="20" r="17" fill="url(#vpDb)"/><g clip-path="url(#vpDc)" stroke="rgba(40,44,54,.45)" stroke-width="1" fill="none"><path d="M0 9h40M0 15h40M0 21h40M0 27h40M0 33h40"/><path d="M8 0v40M14 0v40M20 0v40M26 0v40M32 0v40"/></g><g fill="#fff"><rect x="9" y="10" width="5" height="5" opacity=".9"/><rect x="21" y="16" width="5" height="5" fill="#E58BFF"/><rect x="15" y="22" width="5" height="5" fill="#9BD8FF"/><rect x="27" y="22" width="5" height="5" fill="#FF9BCB"/></g><circle cx="20" cy="20" r="17" fill="none" stroke="#0F0F0F" stroke-width="1.6"/></svg>';
  var SVG_BOWL = '<svg viewBox="0 0 60 30"><path d="M3 9h54c-1.4 11.6-11.6 19-27 19S4.4 20.6 3 9z" fill="#FF4FA0" stroke="#0F0F0F" stroke-width="1.8"/><ellipse cx="30" cy="9" rx="27" ry="5" fill="#FF8FC8" stroke="#0F0F0F" stroke-width="1.8"/><text x="30" y="23.5" text-anchor="middle" font-family="Instrument Serif,serif" font-style="italic" font-size="11" fill="#fff">V</text></svg>';
  var SVG_TREAT = '<svg viewBox="0 0 34 20"><path d="M2 10c4-6.6 12-8.4 18-3.6L30 2v16l-10-4.4C14 18.4 6 16.6 2 10z" fill="#F29BBE" stroke="#0F0F0F" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8.6" cy="9" r="1.5" fill="#0F0F0F"/><path d="M14 7.5q2 2.5 0 5" stroke="#0F0F0F" stroke-width="1.2" fill="none"/></svg>';
  function el(cls, html) { var e = D.createElement("div"); e.className = cls; e.innerHTML = html; root.appendChild(e); return e; }

  function wake() { if (st.mode === "lie" || st.mode === "belly") { mode("sit"); } if (st.act && st.act !== "play") endAct(); }
  var ACTS = {
    pet: function () { wake(); mode("belly"); flag("bpurr", true); startAct("belly", 4.4); speak(T("pet.purr"), 1400); fx("heart", "♥"); },
    play: function () {
      wake(); if (st.ball) return;
      var e = el("vp-ball", SVG_BALL), bx = clamp(st.x - rnd(40, 90), 4, zoneW - 38);
      if (st.x < 60) bx = clamp(st.x + catW + 20, 4, zoneW - 38);
      st.ball = { el: e, x: bx, h: Math.min(root.clientHeight - 40, catH * 0.95), vx: 0, vh: 0 }; st.hits = 0;
      mode("hunt"); startAct("play", 16); speak("✦", 700);
    },
    feed: function () {
      wake(); if (st.bowl) return;
      var bowlW = Math.max(42, catW * 0.29), bx = clamp(st.x + catW * 0.43 - bowlW / 2, 0, zoneW - bowlW);
      var b = el("vp-bowl", SVG_BOWL); b.style.width = bowlW + "px"; b.style.left = bx + "px"; b.style.opacity = "0"; b.style.transform = "scale(.5)";
      requestAnimationFrame(function () { b.style.opacity = "1"; b.style.transform = "none"; });
      var tw = bowlW * 0.5, tr = el("vp-treat", SVG_TREAT); tr.style.width = tw + "px";
      st.bowl = b; st.treat = { el: tr, x: bx + bowlW / 2 - tw / 2, h: root.clientHeight - 20, vh: 0, land: bowlW * 0.22, bx: bx + bowlW / 2 };
      mode("sit"); flag("dil", true); startAct("feedwait", 3);
    },
    sing: function () { wake(); mode("sing"); root.classList.add("singing"); root.style.setProperty("--sx", ((st.x + catW / 2) / zoneW * 100).toFixed(0) + "%"); startAct("sing", 4.8); speak("♪", 900); },
    hide: function () { root.classList.add("tucked"); root.classList.remove("show"); store("vg-vesper", "tucked"); wake(); mode("sit"); }
  };
  ui.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-act]"); if (!b) return;
    e.stopPropagation(); var a = b.getAttribute("data-act"); if (ACTS[a]) ACTS[a]();
  });

  /* menu aparece ao passar o mouse (ou tocar) */
  var hideTo = 0;
  function showUi(ms) { clearTimeout(hideTo); if (root.classList.contains("tucked")) return; root.classList.add("show"); if (ms) hideTo = setTimeout(function () { root.classList.remove("show"); }, ms); }
  function hideUi(ms) { clearTimeout(hideTo); hideTo = setTimeout(function () { root.classList.remove("show"); }, ms || 0); }
  cat.addEventListener("mouseenter", function () {
    showUi(); interact();
    if (st.mode === "lie") { mode("sit"); mode("yawn"); startAct("yawn", 1.2); }
    if (!st.greeted) { st.greeted = true; setTimeout(function () { speak(T("pet.hi"), 2200); }, 250); }
  });
  cat.addEventListener("mouseleave", function () { hideUi(650); });
  cat.addEventListener("focusin", function () { showUi(); });
  cat.addEventListener("focusout", function () { hideUi(300); });
  cat.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".vp-ui")) return;
    if (root.classList.contains("tucked")) { root.classList.remove("tucked"); store("vg-vesper", null); setTimeout(function () { meow(); speak(T("pet.hi"), 2000); }, 450); return; }
    if (!fine) showUi(4500);
    if (st.mode === "lie") { mode("sit"); }
    meow();
  });
  if (store("vg-vesper") === "tucked") root.classList.add("tucked");

  /* ponteiro */
  function onMove(e) {
    var x = e.clientX, y = e.clientY, t = performance.now() / 1000;
    if (st.px >= 0) { var dtp = Math.max(0.004, t - st.pAt); st.pv = lerp(st.pv, Math.hypot(x - st.px, y - st.py) / dtp, 0.5); }
    st.px = x; st.py = y; st.pAt = t; st.pTouch = e.pointerType === "touch";
  }
  W.addEventListener("pointermove", onMove, { passive: true });
  W.addEventListener("pointerdown", onMove, { passive: true });
  D.addEventListener("pointerleave", function () { st.pAt = -1e9; });
  var lastSY = W.scrollY || 0;
  W.addEventListener("scroll", function () { var y = W.scrollY || 0, d = y - lastSY; lastSY = y; if (!fine && Math.abs(d) > 2) { st.look = [0, d > 0 ? 260 : -260]; st.nextLook = now + 1.2; } }, { passive: true });
  W.addEventListener("resize", measure);

  /* rabo: curva que balança sozinha e deita junto com ela */
  var TS = [172, 198, 206, 203, 226, 176, 210, 150], TL = [176, 202, 200, 214, 158, 217, 124, 212];
  function drawTail(dt) {
    var sp = { sit: 1.5, hunt: 7.5, purr: 0.9, sing: 4.2, lie: 0.7, belly: 3, eat: 2.2, yawn: 1, groom: 1.2 }[st.mode] || 1.5;
    st.tailPh += dt * sp; st.lie = lerp(st.lie, st.mode === "lie" ? 1 : 0, Math.min(1, dt * 4));
    var a = Math.sin(st.tailPh), b = Math.sin(st.tailPh * 0.67 + 1.3), amp = st.mode === "hunt" ? 0.55 : 1, p = [];
    for (var i = 0; i < 8; i++) p.push(lerp(TS[i], TL[i], st.lie));
    p[2] += 4 * b * amp; p[3] += 2 * a; p[4] += 9 * a * amp; p[5] += 5 * b; p[6] += 17 * a * amp * (1 - st.lie * 0.6); p[7] += 7 * b;
    if (st.mode === "hunt") { p[6] += Math.sin(st.tailPh * 2.3) * 6; }
    var d = "M" + p[0] + " " + p[1] + " C" + p[2].toFixed(1) + " " + p[3].toFixed(1) + " " + p[4].toFixed(1) + " " + p[5].toFixed(1) + " " + p[6].toFixed(1) + " " + p[7].toFixed(1);
    tail.setAttribute("d", d); tailHl.setAttribute("d", d);
  }

  /* olhos e cabeça seguem o cursor (ou o brinquedo, ou o petisco) */
  function lookTarget(cr) {
    if (st.ball) { var zr = root.getBoundingClientRect(); return [zr.left + st.ball.x + 17, zr.bottom - 20 - st.ball.h]; }
    if (st.treat) { var zr2 = root.getBoundingClientRect(); return [zr2.left + st.treat.x, zr2.bottom - st.treat.h]; }
    if (now - st.pAt < (fine ? 8 : 3) && st.px >= 0) return [st.px, st.py];
    if (now > st.nextLook) { st.look = [rnd(-420, 380), rnd(-260, 80)]; st.nextLook = now + rnd(1.8, 3.6); }
    return [cr.left + cr.width / 2 + st.look[0], cr.top + cr.height * 0.35 + st.look[1]];
  }
  function drawEyes(cr) {
    var tg = lookTarget(cr), flip = st.mode === "belly" ? -1 : 1, k = cr.width / 240;
    var ex = [99, 141], out = [];
    for (var i = 0; i < 2; i++) {
      var cx = cr.left + ex[i] * k, cy = cr.top + 74 * k, dx = tg[0] - cx, dy = tg[1] - cy, dd = Math.hypot(dx, dy) || 1, m = Math.min(3.6, dd / 34);
      out.push(dx / dd * m * flip, dy / dd * m * 0.8 * flip);
    }
    for (var j = 0; j < 4; j++) st.eye[j] = lerp(st.eye[j], out[j], 0.28);
    irisL.setAttribute("transform", "translate(" + st.eye[0].toFixed(2) + " " + st.eye[1].toFixed(2) + ")");
    irisR.setAttribute("transform", "translate(" + st.eye[2].toFixed(2) + " " + st.eye[3].toFixed(2) + ")");
    var hx = clamp((tg[0] - (cr.left + cr.width / 2)) / 520, -1, 1) * flip, hy = clamp((tg[1] - (cr.top + cr.height * 0.35)) / 420, -1, 1) * flip;
    var damp = { purr: 0.25, sing: 0.3, eat: 0.15, yawn: 0.3, groom: 0.2, lie: 0.5 }[st.mode]; if (damp === undefined) damp = 1;
    st.hd[0] = lerp(st.hd[0], hx * 4.5 * damp, 0.12); st.hd[1] = lerp(st.hd[1], hy * 3 * damp, 0.12); st.hd[2] = lerp(st.hd[2], hx * 7 * damp, 0.12);
    head.setAttribute("transform", "translate(" + st.hd[0].toFixed(2) + " " + st.hd[1].toFixed(2) + ") rotate(" + st.hd[2].toFixed(2) + " 120 104)");
  }

  /* comportamentos ociosos: ela nunca fica totalmente parada */
  function idle() {
    var r = Math.random() * 10;
    if (r < 3) { mode("lie"); startAct("lie", rnd(9, 15)); st.zzFx = now + 4; }
    else if (r < 4.8) { mode("groom"); startAct("groom", rnd(2, 3)); }
    else if (r < 6.3) { mode("yawn"); startAct("yawn", 1.7); }
    else if (r < 7.6) { mode("belly"); startAct("belly", rnd(3.5, 5)); }
    else if (r < 8.8) { mode("sing"); root.classList.add("singing"); startAct("sing", rnd(3, 4.2)); }
    else { st.look = [rnd(-500, 500), rnd(-300, 40)]; st.nextLook = now + 2.4; speak(Math.random() < 0.5 ? "✦" : "♡", 900); interact(); }
  }

  /* ciclo principal */
  var last = performance.now(), running = true;
  function tick(ts) {
    if (!running) return;
    var dt = Math.min(0.05, (ts - last) / 1000); last = ts; now = ts / 1000;
    if (!catW) measure();
    var cr = cat.getBoundingClientRect(), zr = root.getBoundingClientRect(), tucked = root.classList.contains("tucked");
    var pRecent = now - st.pAt < 0.5 && st.px >= 0 && !st.pTouch;
    var inZone = !tucked && pRecent && st.px > zr.left - 30 && st.px < zr.right + 10 && st.py > zr.top - 10 && st.py < zr.bottom + 10;
    var overCat = pRecent && st.px > cr.left + cr.width * 0.12 && st.px < cr.right - cr.width * 0.12 && st.py > cr.top && st.py < cr.bottom;
    var overUi = pRecent && root.classList.contains("show") && (function () { var r = ui.getBoundingClientRect(); return st.px > r.left - 6 && st.px < r.right + 6 && st.py > r.top - 6 && st.py < r.bottom + 10; })();
    var overHead = overCat && !overUi && (st.mode === "belly" ? st.py > cr.top + cr.height * 0.4 : st.py < cr.top + cr.height * 0.58);
    var moving = now - st.pAt < 0.12 && st.pv > 60;

    /* piscar e mexer orelha */
    if (now > st.nextBlink) { pulse("blink", 130); if (Math.random() < 0.25) setTimeout(function () { pulse("blink", 120); }, 260); st.nextBlink = now + rnd(2.4, 6); }
    if (now > st.nextTw) { pulse(Math.random() < 0.5 ? "twL" : "twR", 220); st.nextTw = now + rnd(3, 8); }

    /* carinho: passar o mouse pela cabeça (ou pela barriga, quando ela vira) */
    if (!tucked && (overHead || (st.act === "belly" && overCat && !overUi)) && moving && st.act !== "eat" && st.act !== "sing" && st.act !== "play") {
      st.petAcc += dt;
      if (st.petAcc > 0.22) {
        if (st.act === "belly") { flag("bpurr", true); st.actUntil = Math.max(st.actUntil, now + 1.4); }
        else { if (st.mode !== "purr") { mode("purr"); } startAct("purr", 1.3); }
        if (now > st.petFx) { fx("heart", "♥"); st.petFx = now + 0.42; }
        if (now > st.prrFx) { fx("txt", T("pet.purr"), { dx: 30, y1: -50 }); st.prrFx = now + 1.5; }
        interact();
      }
    } else st.petAcc = Math.max(0, st.petAcc - dt);

    /* ações com tempo */
    if (st.act === "play" && st.ball) playStep(dt);
    else if (st.act === "feedwait" && st.treat) treatStep(dt);
    if (st.act === "lie" && now > st.zzFx) { cat.classList.add("sleep"); fx("zz", "z", { dx: 34, dy: -6, x1: 20, y1: -46, d: 2 }); st.zzFx = now + 1.3; }
    if (st.act === "sing" && now > st.noteFx) { st.singSide *= -1; fx("note", Math.random() < 0.5 ? "♪" : "♫", { dx: st.singSide * 26, x1: st.singSide * rnd(20, 40), y1: -rnd(70, 100) }); if (Math.random() < 0.6) fx("star", "", { dx: rnd(-60, 60), dy: rnd(-10, 30), y1: -rnd(30, 60), c: ["#E58BFF", "#FF9BCB", "#9C7BFF", "#F2C94C"][Math.random() * 4 | 0], d: 1.2 }); st.noteFx = now + rnd(0.3, 0.45); }
    if (st.act === "eat" && now > st.noteFx) { fx("txt", T("pet.yum"), { dx: -40, y1: -40, d: 1.3 }); for (var c = 0; c < 3; c++) fx("crumb", "", { at: [st.x + catW * 0.43 + rnd(-14, 14), root.clientHeight - 14], x1: rnd(-18, 18), d: 0.6 }); st.noteFx = now + 0.9; }
    if (st.act && st.act !== "play" && st.act !== "feedwait" && now > st.actUntil) endAct();
    if (st.act === "play" && now > st.actUntil) endAct();

    /* caça o cursor, mas só dentro do canto dela */
    var tx = st.x;
    if (st.act === "play" && st.ball) tx = st.ballTx;
    else if (!st.act && inZone && !overCat && !overUi && !reduce) {
      if (st.mode === "lie" || st.mode === "belly") mode("sit");
      mode("hunt"); tx = clamp(st.px - zr.left - catW / 2, 0, home); interact();
      var near = Math.abs(st.px - (cr.left + cr.width / 2)) < cr.width * 0.62 && st.py > cr.top + cr.height * 0.3;
      if (near && now > st.nextSwat) { swat(st.px < cr.left + cr.width / 2 ? "L" : "R"); st.nextSwat = now + 0.5; }
    } else if (!st.act && st.mode === "hunt") {
      if (Math.abs(st.x - home) > 2) tx = home; else mode("sit");
    } else if (!st.act && Math.abs(st.x - home) > 2 && st.mode === "sit") tx = home;
    var dx = tx - st.x, step = (st.act === "play" ? 300 : 250) * dt;
    st.run = Math.abs(dx) > 1.5;
    if (st.run) st.x += clamp(dx, -step, step);
    flag("is-run", st.run);
    /* trote e pulinho */
    var bounce = st.run ? -Math.abs(Math.sin(now * 15)) * 5 : 0;
    st.jump = Math.max(0, (st.jump || 0) - dt);
    var jy = st.jump > 0 ? -Math.sin((1 - st.jump / 0.32) * Math.PI) * 16 : 0;
    cat.style.transform = "translate3d(" + st.x.toFixed(1) + "px," + (bounce + jy).toFixed(1) + "px,0)";

    /* ociosa */
    if (!st.act && st.mode === "sit" && !inZone && !overCat && !reduce && now > st.nextIdle && !tucked) idle();

    drawEyes(cr); drawTail(dt);
    requestAnimationFrame(tick);
  }
  function swat(side) { var c = "swat" + side; cat.classList.add(c); setTimeout(function () { cat.classList.remove(c); }, 170); if (Math.random() < 0.35) st.jump = 0.32; }

  /* brincando com a bolinha de discoteca */
  function playStep(dt) {
    var b = st.ball, g = 1100, bw = 34;
    b.vh -= g * dt; b.h += b.vh * dt; if (b.h <= 0) { b.h = 0; b.vh = Math.abs(b.vh) > 90 ? -b.vh * 0.45 : 0; b.vx *= Math.pow(0.12, dt); }
    b.x += b.vx * dt; if (b.x < 0) { b.x = 0; b.vx = -b.vx * 0.7; } if (b.x > zoneW - bw) { b.x = zoneW - bw; b.vx = -b.vx * 0.7; }
    b.el.style.transform = "translate3d(" + b.x.toFixed(1) + "px," + (-b.h).toFixed(1) + "px,0)";
    var bc = b.x + bw / 2, cc = st.x + catW / 2, left = bc < cc;
    st.ballTx = clamp(left ? bc - catW * 0.36 : bc - catW * 0.64, 0, home);
    var reach = Math.abs(st.x - st.ballTx) < 10 || (st.x === 0 && left) || (st.x === home && !left);
    if (reach && b.h < 6 && Math.abs(b.vx) < 70 && now > st.nextSwat) {
      swat(left ? "L" : "R"); st.nextSwat = now + 0.7; st.hits++;
      var dir = left ? -1 : 1; if ((left && b.x < 40) || (!left && b.x > zoneW - 80)) dir = -dir;
      b.vx = dir * rnd(220, 380); b.vh = rnd(240, 380); fx("star", "", { at: [bc, root.clientHeight - 16], y1: -40, c: "#E58BFF", d: 0.8 });
      if (st.hits >= 5) { st.actUntil = now + 1.4; mode("sit"); fx("txt", "✦✦", { y1: -46 }); }
    }
  }
  /* petisco caindo na tigela */
  function treatStep(dt) {
    var t = st.treat; t.vh -= 1000 * dt; t.h += t.vh * dt;
    if (t.h <= t.land) {
      t.el.remove(); st.treat = null; flag("dil", false); mode("eat"); startAct("eat", 2.6); st.noteFx = now + 0.2;
      for (var i = 0; i < 4; i++) fx("star", "", { at: [t.bx, root.clientHeight - 20], x1: rnd(-24, 24), y1: -rnd(20, 40), c: "#FF9BCB", d: 0.7 });
      return;
    }
    t.el.style.transform = "translate3d(" + t.x.toFixed(1) + "px," + (root.clientHeight - t.h - 12).toFixed(1) + "px,0) rotate(" + (t.h * 0.8).toFixed(0) + "deg)";
  }

  D.addEventListener("visibilitychange", function () { running = !D.hidden; if (running) { last = performance.now(); requestAnimationFrame(tick); } });
  function start() { measure(); st.nextIdle = performance.now() / 1000 + rnd(4, 7); requestAnimationFrame(tick); }
  if (D.readyState === "complete") start(); else W.addEventListener("load", start);
})();
