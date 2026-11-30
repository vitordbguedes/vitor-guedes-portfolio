/* VESPER · a pantera do site. Fica no canto, observa o cursor, persegue o mouse no canto dela,
   ronrona com carinho, brinca, come, canta, deita, dorme e vira de barriga pra cima. */
(function () {
  "use strict";
  var W = window, D = document;
  var root = D.getElementById("vp"); if (!root) return;
  var cat = D.getElementById("vpCat"), body = D.getElementById("vpBody"), breath = D.getElementById("vpBreath");
  var hit = D.getElementById("vpHit"), say = D.getElementById("vpSay"), ui = D.getElementById("vpUi");
  var imgs = {}; Array.prototype.forEach.call(root.querySelectorAll(".vp-pose"), function (i) { imgs[i.getAttribute("data-pose")] = i; });
  var glints = root.querySelectorAll(".vp-glint");
  var mq = function (q) { return W.matchMedia && W.matchMedia(q).matches; };
  var reduce = mq("(prefers-reduced-motion: reduce)"), fine = mq("(hover: hover) and (pointer: fine)");
  var T = function (k) { try { return (W.__T && W.__T(k)) || ""; } catch (e) { return ""; } };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  function store(k, v) { try { if (v === undefined) return W.localStorage.getItem(k); if (v === null) W.localStorage.removeItem(k); else W.localStorage.setItem(k, v); } catch (e) { return null; } }

  /* geometria de cada pose, no quadro de 600 px das fotos */
  var POSE = {
    sit:   { bb: [148, 17, 452, 590], head: [264, 105], gl: [[261, 36], [262, 240], [295, 196]], sw: 50 },
    lie:   { bb: [60, 57, 541, 590], head: [198, 165], gl: [[197, 74], [193, 316], [238, 262]], sw: 78 },
    belly: { bb: [10, 98, 590, 590], head: [110, 487], gl: [[52, 470], [262, 490], [205, 420]], sw: 90 },
    stalk: { bb: [106, 19, 495, 590], head: [246, 200], gl: [[246, 95], [246, 343], [285, 292]], sw: 62 }
  };
  var CLS = ["is-sing", "is-purr", "is-belly", "is-sleep", "is-hunt", "is-eat", "is-lie"];
  var st = {
    pose: "sit", act: null, actUntil: 0, x: 0, flip: false, run: false,
    px: -1, py: -1, pAt: -1e9, pv: 0, pTouch: false, lastInteract: 0, nextIdle: 0,
    petAcc: 0, petFx: 0, prrFx: 0, nextSwat: 0, nextLook: 0, look: [0, 0], nextFlash: 0, nextLine: 0,
    tilt: [0, 0, 0], ball: null, bowl: null, treat: null, hits: 0, greeted: false, zzFx: 0, fxT: 0, side: 1, walkTo: null
  };
  var zoneW = 0, cs = 0, home = 0, now = performance.now() / 1000;

  function measure() {
    zoneW = root.clientWidth; cs = cat.offsetWidth; home = Math.max(0, zoneW - cs);
    if (!st.init) { st.x = home; st.init = true; }
    st.x = clamp(st.x, 0, home); placeHit();
  }
  function setPose(p) {
    if (st.pose === p && imgs[p].classList.contains("on")) return;
    st.pose = p;
    Object.keys(imgs).forEach(function (k) { imgs[k].classList.toggle("on", k === p); });
    var P = POSE[p];
    glints.forEach(function (g, i) { var c = P.gl[i]; g.style.setProperty("--gx", c[0]); g.style.setProperty("--gy", c[1]); });
    cat.style.setProperty("--sw", P.sw + "%"); placeHit();
  }
  function placeHit() {
    var P = POSE[st.pose], k = 100 / 600, b = P.bb, l = st.flip ? 600 - b[2] : b[0];
    hit.style.left = (l * k) + "%"; hit.style.top = (b[1] * k) + "%"; hit.style.width = ((b[2] - b[0]) * k) + "%"; hit.style.height = ((b[3] - b[1]) * k) + "%";
  }
  function state(cls) { CLS.forEach(function (c) { cat.classList.toggle(c, c === cls || (cls && cls.split(" ").indexOf(c) > -1)); }); }
  function pulse(c, ms) { cat.classList.remove(c); void cat.offsetWidth; cat.classList.add(c); setTimeout(function () { cat.classList.remove(c); }, ms); }
  function interact() { st.lastInteract = now; st.nextIdle = now + rnd(6, 10); }
  function startAct(name, dur) { st.act = name; st.actUntil = now + dur; interact(); }
  function sitDown() { st.act = null; state(""); setPose("sit"); root.classList.remove("singing"); interact(); }
  function endAct() {
    var a = st.act; st.act = null;
    if (a === "play" && st.ball) { var b = st.ball.el; b.style.transition = "opacity .5s"; b.style.opacity = "0"; setTimeout(function () { b.remove(); }, 520); st.ball = null; fx("heart", "♥"); speak(line(), 1600); }
    if (a === "eat") { if (st.bowl) { var bw = st.bowl; bw.style.opacity = "0"; bw.style.transform = "scale(.6)"; setTimeout(function () { bw.remove(); }, 450); st.bowl = null; } state("is-purr is-lie"); setPose("lie"); startAct("purr", 1.8); fx("heart", "♥"); return; }
    sitDown();
  }

  /* fala e partículas */
  var sayTo = 0;
  function speak(txt, ms) { if (!txt) return; say.textContent = txt; say.classList.add("on"); clearTimeout(sayTo); sayTo = setTimeout(function () { say.classList.remove("on"); }, ms || 1500); }
  function line() { var L = T("pet.lines"); return L && L.length ? L[Math.random() * L.length | 0] : "✦"; }
  function headPos() { var h = POSE[st.pose].head, x = st.flip ? 600 - h[0] : h[0], k = cs / 600; return [st.x + x * k, root.clientHeight - cs + h[1] * k]; }
  function fx(kind, txt, o) {
    o = o || {}; var e = D.createElement("span"); e.className = "vp-fx " + kind; if (txt) e.textContent = txt;
    var p = o.at || headPos();
    e.style.left = (p[0] + (o.dx || 0)) + "px"; e.style.top = (p[1] + (o.dy || 0)) + "px";
    e.style.setProperty("--x1", (o.x1 !== undefined ? o.x1 : rnd(-26, 26)) + "px");
    e.style.setProperty("--y1", (o.y1 !== undefined ? o.y1 : -rnd(60, 95)) + "px"); e.style.setProperty("--r", (o.r || rnd(-20, 20)) + "deg");
    e.style.setProperty("--d", (o.d || 1.6) + "s"); if (o.c) e.style.setProperty("--c", o.c);
    root.appendChild(e); setTimeout(function () { e.remove(); }, (o.d || 1.6) * 1000 + 60);
  }
  function flash() { var k = cs / 600, b = POSE[st.pose].bb; fx("flash", "", { at: [st.x + rnd(b[0] - 40, b[2] + 40) * k, root.clientHeight - cs + rnd(b[1] - 30, b[1] + 200) * k], x1: 0, y1: 0, d: rnd(0.35, 0.6) }); }
  function meow() { pulse("meow", 460); speak(T("pet.meow"), 1100); fx("heart", "♥", { dy: -10 }); interact(); }

  /* objetos */
  var SVG_BALL = '<svg viewBox="0 0 40 40"><defs><radialGradient id="vpDb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#C9CED8"/><stop offset="1" stop-color="#6E7686"/></radialGradient><clipPath id="vpDc"><circle cx="20" cy="20" r="17"/></clipPath></defs><circle cx="20" cy="20" r="17" fill="url(#vpDb)"/><g clip-path="url(#vpDc)" stroke="rgba(40,44,54,.45)" stroke-width="1" fill="none"><path d="M0 9h40M0 15h40M0 21h40M0 27h40M0 33h40"/><path d="M8 0v40M14 0v40M20 0v40M26 0v40M32 0v40"/></g><g><rect x="9" y="10" width="5" height="5" fill="#fff"/><rect x="21" y="16" width="5" height="5" fill="#FF8CC6"/><rect x="15" y="22" width="5" height="5" fill="#C67DFF"/><rect x="27" y="22" width="5" height="5" fill="#FF3D9E"/></g><circle cx="20" cy="20" r="17" fill="none" stroke="rgba(15,15,15,.6)" stroke-width="1.2"/></svg>';
  var SVG_BOWL = '<svg viewBox="0 0 60 30"><defs><linearGradient id="vpBw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8CC6"/><stop offset="1" stop-color="#C2147A"/></linearGradient></defs><path d="M3 9h54c-1.4 11.6-11.6 19-27 19S4.4 20.6 3 9z" fill="url(#vpBw)" stroke="#fff" stroke-width="1.6"/><ellipse cx="30" cy="9" rx="27" ry="5" fill="#FFD1E8" stroke="#fff" stroke-width="1.6"/><g fill="#fff"><circle cx="12" cy="17" r="1.3"/><circle cx="20" cy="21" r="1.3"/><circle cx="30" cy="22" r="1.3"/><circle cx="40" cy="21" r="1.3"/><circle cx="48" cy="17" r="1.3"/></g></svg>';
  var SVG_TREAT = '<svg viewBox="0 0 34 20"><path d="M2 10c4-6.6 12-8.4 18-3.6L30 2v16l-10-4.4C14 18.4 6 16.6 2 10z" fill="#FF8CC6" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8.6" cy="9" r="1.5" fill="#B8126A"/></svg>';
  function el(cls, html) { var e = D.createElement("div"); e.className = cls; e.innerHTML = html; root.appendChild(e); return e; }

  function wake() { if (st.act && st.act !== "play") { var a = st.act; st.act = null; if (a === "eat" && st.bowl) { st.bowl.remove(); st.bowl = null; } if (st.treat) { st.treat.el.remove(); st.treat = null; } } state(""); root.classList.remove("singing"); }
  var ACTS = {
    pet: function () { wake(); setPose("belly"); state("is-belly"); startAct("belly", 4.6); speak(T("pet.purr"), 1400); fx("heart", "♥"); },
    play: function () {
      wake(); if (st.ball) return;
      var e = el("vp-ball", SVG_BALL), bx = clamp(st.x - rnd(30, 80), 4, zoneW - 42);
      if (st.x < 70) bx = clamp(st.x + cs + 10, 4, zoneW - 42);
      st.ball = { el: e, x: bx, h: Math.min(root.clientHeight - 40, cs * 0.9), vx: 0, vh: 0 }; st.hits = 0;
      setPose("stalk"); state("is-hunt"); startAct("play", 16); speak("✦", 700);
    },
    feed: function () {
      wake(); if (st.bowl) return;
      st.flip = false; breath.classList.remove("flip"); setPose("stalk"); placeHit();
      var bowlW = Math.max(46, cs * 0.26), mouthX = st.x + 246 * cs / 600, bx = clamp(mouthX - bowlW / 2, 0, zoneW - bowlW);
      var b = el("vp-bowl", SVG_BOWL); b.style.width = bowlW + "px"; b.style.left = bx + "px"; b.style.opacity = "0"; b.style.transform = "scale(.5)";
      requestAnimationFrame(function () { b.style.opacity = "1"; b.style.transform = "none"; });
      var tw = bowlW * 0.46, tr = el("vp-treat", SVG_TREAT); tr.style.width = tw + "px";
      st.bowl = b; st.treat = { el: tr, x: bx + bowlW / 2 - tw / 2, h: root.clientHeight - 10, vh: 0, land: bowlW * 0.22, bx: bx + bowlW / 2 };
      state(""); startAct("feedwait", 3);
    },
    sing: function () { wake(); setPose("sit"); state("is-sing"); root.classList.add("singing"); startAct("sing", 5.2); speak("♪", 900); st.fxT = 0; },
    hide: function () { root.classList.add("tucked"); root.classList.remove("show"); store("vg-vesper", "tucked"); wake(); setPose("sit"); }
  };
  ui.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-act]"); if (!b) return;
    e.stopPropagation(); var a = b.getAttribute("data-act"); if (ACTS[a]) ACTS[a]();
  });

  /* menu ao passar o mouse (ou tocar) */
  var hideTo = 0;
  function showUi(ms) { clearTimeout(hideTo); if (root.classList.contains("tucked")) return; root.classList.add("show"); if (ms) hideTo = setTimeout(function () { root.classList.remove("show"); }, ms); }
  function hideUi(ms) { clearTimeout(hideTo); hideTo = setTimeout(function () { root.classList.remove("show"); }, ms || 0); }
  if (fine) [hit, ui].forEach(function (n) {
    n.addEventListener("mouseenter", function () {
      showUi(); interact();
      if (st.act === "sleep" || st.act === "lie") { sitDown(); meow(); }
      if (!st.greeted) { st.greeted = true; setTimeout(function () { speak(T("pet.hi"), 2200); }, 250); }
    });
    n.addEventListener("mouseleave", function () { hideUi(700); });
  });
  root.addEventListener("focusin", function () { showUi(); });
  root.addEventListener("focusout", function () { hideUi(300); });
  hit.addEventListener("click", function () {
    if (root.classList.contains("tucked")) { root.classList.remove("tucked"); store("vg-vesper", null); setTimeout(function () { meow(); speak(T("pet.hi"), 2000); }, 450); return; }
    if (!fine) { showUi(4500); if (!st.greeted) { st.greeted = true; setTimeout(function () { speak(T("pet.hi"), 2000); }, 500); } }
    if (st.act === "sleep" || st.act === "lie") sitDown();
    meow(); flash();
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
  W.addEventListener("scroll", function () { var y = W.scrollY || 0, d = y - lastSY; lastSY = y; if (!fine && Math.abs(d) > 2) { st.look = [0, d > 0 ? 300 : -300]; st.nextLook = now + 1.2; } }, { passive: true });
  W.addEventListener("resize", measure);

  /* ela olha para o cursor: o corpo inteiro gira levemente em 3D na direção dele */
  function lookTarget(cr) {
    var zr = root.getBoundingClientRect();
    if (st.ball) return [zr.left + st.ball.x + 19, zr.bottom - 24 - st.ball.h];
    if (st.treat) return [zr.left + st.treat.x, zr.bottom - st.treat.h];
    if (now - st.pAt < (fine ? 8 : 3) && st.px >= 0) return [st.px, st.py];
    if (now > st.nextLook) { st.look = [rnd(-480, 420), rnd(-320, 60)]; st.nextLook = now + rnd(2, 4); }
    return [cr.left + cr.width / 2 + st.look[0], cr.top + cr.height * 0.25 + st.look[1]];
  }
  function drawLook(cr, dt) {
    var tg = lookTarget(cr), hx = (tg[0] - (cr.left + cr.width / 2)) / 520, hy = (tg[1] - (cr.top + cr.height * 0.25)) / 440;
    hx = clamp(hx, -1, 1); hy = clamp(hy, -1, 1);
    var damp = { sleep: 0.15, eat: 0.2, belly: 0.4, purr: 0.3, sing: 0.35 }[st.act]; if (damp === undefined) damp = 1;
    var ry = hx * 10 * damp, rx = -hy * 5 * damp, tx = hx * 3 * damp;
    var k = Math.min(1, dt * 6); st.tilt[0] = lerp(st.tilt[0], ry, k); st.tilt[1] = lerp(st.tilt[1], rx, k); st.tilt[2] = lerp(st.tilt[2], tx, k);
    var bob = st.run ? -Math.abs(Math.sin(now * 13)) * cs * 0.018 : 0, lean = st.run ? (st.dir || 0) * 2.5 : 0;
    body.style.transform = "perspective(900px) translate3d(" + st.tilt[2].toFixed(2) + "px," + bob.toFixed(2) + "px,0) rotateY(" + st.tilt[0].toFixed(2) + "deg) rotateX(" + st.tilt[1].toFixed(2) + "deg) rotate(" + lean.toFixed(2) + "deg)";
  }
  function face(dir) { var f = dir > 0; if (f !== st.flip) { st.flip = f; breath.classList.toggle("flip", f); placeHit(); } }

  /* vida própria: deita, dorme, rola, cantarola, dá uma volta no canto dela */
  function idle() {
    var r = Math.random() * 10;
    if (r < 3) { setPose("lie"); state("is-lie"); startAct("lie", rnd(10, 16)); st.zzFx = now + 4.5; }
    else if (r < 4.6) { setPose("belly"); state("is-belly"); startAct("belly", rnd(3.5, 5)); }
    else if (r < 6) { setPose("sit"); state("is-sing"); root.classList.add("singing"); startAct("sing", rnd(3, 4)); st.fxT = 0; }
    else if (r < 7.6 && home > 40) { setPose("stalk"); state(""); st.walkTo = clamp(home - rnd(home * 0.35, home), 0, home); startAct("walk", 7); }
    else { st.look = [rnd(-520, 520), rnd(-340, 40)]; st.nextLook = now + 2.4; speak(line(), 1700); flash(); interact(); }
  }

  /* ciclo principal */
  var last = performance.now(), running = true;
  function tick(ts) {
    if (!running) return;
    var dt = Math.min(0.05, (ts - last) / 1000); last = ts; now = ts / 1000;
    if (!cs) measure();
    var cr = hit.getBoundingClientRect(), zr = root.getBoundingClientRect(), tucked = root.classList.contains("tucked");
    var pRecent = now - st.pAt < 0.5 && st.px >= 0 && !st.pTouch;
    var inZone = !tucked && pRecent && st.px > zr.left - 30 && st.px < zr.right + 10 && st.py > zr.top + 10 && st.py < zr.bottom + 10;
    var overCat = pRecent && st.px > cr.left && st.px < cr.right && st.py > cr.top && st.py < cr.bottom;
    var overUi = pRecent && root.classList.contains("show") && (function () { var r = ui.getBoundingClientRect(); return st.px > r.left - 8 && st.px < r.right + 8 && st.py > r.top - 8 && st.py < r.bottom + 12; })();
    var overHead = overCat && !overUi && st.py < cr.top + cr.height * 0.5;
    var moving = now - st.pAt < 0.12 && st.pv > 60;

    /* carinho na cabeça: ela deita e ronrona */
    var petting = !tucked && moving && !overUi && (overHead || ((st.act === "purr" || st.act === "belly") && overCat)) && st.act !== "eat" && st.act !== "play" && st.act !== "feedwait";
    if (petting) {
      st.petAcc += dt;
      if (st.petAcc > 0.22) {
        if (st.act === "belly") { cat.classList.add("is-purr"); st.actUntil = Math.max(st.actUntil, now + 1.4); }
        else { if (st.act !== "purr") { setPose("lie"); state("is-purr is-lie"); } startAct("purr", 1.5); }
        if (now > st.petFx) { fx("heart", "♥"); st.petFx = now + 0.4; }
        if (now > st.prrFx) { fx("txt", T("pet.purr"), { dx: 30, y1: -52 }); st.prrFx = now + 1.5; }
        interact();
      }
    } else st.petAcc = Math.max(0, st.petAcc - dt);

    /* efeitos por estado */
    if (st.act === "play" && st.ball) playStep(dt);
    else if (st.act === "feedwait" && st.treat) treatStep(dt);
    if (st.act === "lie" && now > st.zzFx) { if (!cat.classList.contains("is-sleep")) { cat.classList.add("is-sleep"); st.act = "sleep"; } }
    if (st.act === "sleep" && now > st.zzFx) { fx("zz", "z", { dx: 40, dy: -4, x1: 22, y1: -50, d: 2 }); st.zzFx = now + 1.4; }
    if (st.act === "sing" && now > st.fxT) { st.side *= -1; fx("note", Math.random() < 0.5 ? "♪" : "♫", { dx: st.side * cs * 0.12, x1: st.side * rnd(20, 44), y1: -rnd(70, 110) }); if (Math.random() < 0.55) fx("star", "", { dx: rnd(-cs * 0.3, cs * 0.3), dy: rnd(0, cs * 0.3), y1: -rnd(30, 60), c: ["#FF8CC6", "#FF3D9E", "#C67DFF", "#FFFFFF"][Math.random() * 4 | 0], d: 1.2 }); if (Math.random() < 0.3) flash(); st.fxT = now + rnd(0.3, 0.45); }
    if (st.act === "eat" && now > st.fxT) { fx("txt", T("pet.yum"), { dx: -44, y1: -40, d: 1.3 }); for (var c = 0; c < 3; c++) fx("crumb", "", { at: [st.x + 246 * cs / 600 + rnd(-14, 14), root.clientHeight - 14], x1: rnd(-18, 18), d: 0.6 }); st.fxT = now + 0.9; }
    if (fine && !tucked && overCat && !st.act && now > st.nextFlash) { flash(); st.nextFlash = now + rnd(0.7, 1.6); }

    /* caça o cursor dentro do canto dela */
    var tx = st.x;
    if (st.act === "play" && st.ball) tx = st.ballTx;
    else if (st.act === "walk") { tx = st.walkTo; if (Math.abs(st.x - st.walkTo) < 2) { if (st.walkTo === home) { sitDown(); } else { st.walkTo = home; } } }
    else if ((!st.act || st.act === "hunt") && inZone && !overCat && !overUi && !reduce) {
      if (st.act !== "hunt") { setPose("stalk"); state("is-hunt"); st.act = "hunt"; st.actUntil = now + 1e6; }
      tx = clamp(st.px - zr.left - cs / 2, 0, home); interact(); st.huntIdle = 0;
      var near = Math.abs(st.px - (cr.left + cr.width / 2)) < cr.width * 0.75 && st.py > cr.top + cr.height * 0.35;
      if (near && now > st.nextSwat) { pulse("swat", 240); fx("star", "", { at: [st.px - zr.left, st.py - zr.top], y1: -30, x1: 0, c: "#FF8CC6", d: 0.7 }); st.nextSwat = now + 0.55; }
    } else if (st.act === "hunt") {
      if (inZone && (overCat || overUi)) { if (!st.huntIdle) st.huntIdle = now; if (now - st.huntIdle > 0.8) sitDown(); }
      else if (Math.abs(st.x - home) > 2) tx = home; else sitDown();
    } else if (!st.act && !inZone && !overCat && Math.abs(st.x - home) > 2) tx = home;
    var dx = tx - st.x, step = (st.act === "play" ? 300 : st.act === "walk" ? 110 : 240) * dt;
    st.run = Math.abs(dx) > 1.5; st.dir = dx > 0 ? 1 : -1;
    if (st.run) { st.x += clamp(dx, -step, step); if (st.pose !== "stalk") setPose("stalk"); face(dx); }
    else if (st.flip && st.pose !== "stalk" && st.pose !== "belly") face(-1);
    cat.classList.toggle("is-run", st.run);
    cat.style.transform = "translate3d(" + st.x.toFixed(1) + "px,0,0)";

    if (st.act && ["hunt", "walk", "play", "feedwait"].indexOf(st.act) < 0 && now > st.actUntil) endAct();
    if (st.act === "play" && now > st.actUntil) endAct();

    if (!st.act && !inZone && !overCat && !reduce && now > st.nextIdle && !tucked) idle();
    if (!st.act && st.pose !== "sit" && !st.run) setPose("sit");

    drawLook(cr, dt);
    requestAnimationFrame(tick);
  }

  /* brincando com a bola de discoteca */
  function playStep(dt) {
    var b = st.ball, g = 1100, bw = 38;
    b.vh -= g * dt; b.h += b.vh * dt; if (b.h <= 0) { b.h = 0; b.vh = Math.abs(b.vh) > 90 ? -b.vh * 0.45 : 0; b.vx *= Math.pow(0.12, dt); }
    b.x += b.vx * dt; if (b.x < 0) { b.x = 0; b.vx = -b.vx * 0.7; } if (b.x > zoneW - bw) { b.x = zoneW - bw; b.vx = -b.vx * 0.7; }
    b.el.style.transform = "translate3d(" + b.x.toFixed(1) + "px," + (-b.h).toFixed(1) + "px,0)";
    var bc = b.x + bw / 2, cc = st.x + cs / 2, left = bc < cc;
    st.ballTx = clamp(left ? bc - cs * 0.28 : bc - cs * 0.72, 0, home);
    var reach = Math.abs(st.x - st.ballTx) < 10 || (st.x === 0 && left) || (st.x === home && !left);
    if (reach && b.h < 6 && Math.abs(b.vx) < 70 && now > st.nextSwat) {
      pulse("swat", 240); st.nextSwat = now + 0.7; st.hits++;
      var dir = left ? -1 : 1; if ((left && b.x < 40) || (!left && b.x > zoneW - 80)) dir = -dir;
      b.vx = dir * rnd(220, 380); b.vh = rnd(240, 380); fx("star", "", { at: [bc, root.clientHeight - 18], y1: -40, c: "#FF8CC6", d: 0.8 });
      if (st.hits >= 5) { st.actUntil = now + 1.4; fx("txt", "✦✦", { y1: -46 }); }
    }
  }
  /* petisco caindo na tigela */
  function treatStep(dt) {
    var t = st.treat; t.vh -= 1000 * dt; t.h += t.vh * dt;
    if (t.h <= t.land) {
      t.el.remove(); st.treat = null; state("is-eat"); startAct("eat", 2.8); st.fxT = now + 0.2;
      for (var i = 0; i < 4; i++) fx("star", "", { at: [t.bx, root.clientHeight - 22], x1: rnd(-24, 24), y1: -rnd(20, 40), c: "#FF8CC6", d: 0.7 });
      return;
    }
    t.el.style.transform = "translate3d(" + t.x.toFixed(1) + "px," + (root.clientHeight - t.h - 12).toFixed(1) + "px,0) rotate(" + (t.h * 0.8).toFixed(0) + "deg)";
  }

  D.addEventListener("visibilitychange", function () { running = !D.hidden; if (running) { last = performance.now(); requestAnimationFrame(tick); } });
  function start() { measure(); setPose("sit"); st.nextIdle = performance.now() / 1000 + rnd(4, 7); requestAnimationFrame(tick); }
  if (D.readyState === "complete") start(); else W.addEventListener("load", start);
})();
