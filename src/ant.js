/* ANT · plataforma de simulação (Align, Nest e Trust numa operação só).
   Você cadastra uma empresa, descreve a situação e a plataforma simula a operação dia a dia:
   reputação (Nest), execução de campanhas (Align), decisões e recomendações (Trust), time e crises.
   Regra da especificação: a IA não calcula número nenhum. Ela só escolhe parâmetros do cenário (dentro de listas fechadas)
   e escreve textos a partir de números já calculados. Todo número vem do motor determinístico abaixo. Tudo é dado simulado. */
(function () {
  "use strict";
  var W = window, D = document;
  var API = (W.VG_API || "").replace(/\/$/, "");
  var DATA = W.ANTD;
  function $(s, c) { return (c || D).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lang() { var l = (W.__lang || D.documentElement.lang || "pt").slice(0, 2); return DATA[l] ? l : "pt"; }
  function T(k, o) {
    var d = DATA[lang()], s = d[k]; if (s === undefined) s = DATA.pt[k]; if (s === undefined) return k;
    if (o && typeof s === "string") Object.keys(o).forEach(function (x) { s = s.split("{" + x + "}").join(o[x]); });
    return s;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(n, d) { var p = Math.pow(10, d || 0); return Math.round(n * p) / p; }
  var LOC = { pt: "pt-BR", en: "en-US", es: "es-ES", it: "it-IT", fr: "fr-FR" };
  function nf(v, d) { return new Intl.NumberFormat(LOC[lang()], { maximumFractionDigits: d || 0, minimumFractionDigits: d || 0 }).format(v); }
  function moneyC(v) { return new Intl.NumberFormat(LOC[lang()], { style: "currency", currency: "BRL", notation: Math.abs(v) >= 10000 ? "compact" : "standard", maximumFractionDigits: Math.abs(v) >= 10000 ? 1 : 0 }).format(v); }
  function money(v) { return new Intl.NumberFormat(LOC[lang()], { style: "currency", currency: "BRL", maximumFractionDigits: 0, notation: Math.abs(v) >= 1e6 ? "compact" : "standard" }).format(v); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------------------------------------------------------------- aleatoriedade com semente (a mesma empresa gera a mesma história) */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------------------------------------------------------- catálogos fechados */
  var CATS = ["preco", "atendimento", "qualidade", "disponibilidade", "entrega", "digital", "comunicacao"];
  var CCOL = { preco: "#F2C94C", atendimento: "#F6B5D1", qualidade: "#9BE29A", disponibilidade: "#FF8A4C", entrega: "#BADBF5", digital: "#D2C6FA", comunicacao: "#DDF25B" };
  var SECT = {
    food: ["disponibilidade", "preco", "qualidade", "comunicacao"], delivery: ["entrega", "digital", "atendimento", "preco"], retail: ["disponibilidade", "preco", "atendimento", "entrega"],
    bank: ["digital", "atendimento", "preco", "comunicacao"], fitness: ["atendimento", "qualidade", "preco", "disponibilidade"], beauty: ["qualidade", "preco", "entrega", "comunicacao"],
    auto: ["qualidade", "atendimento", "preco", "disponibilidade"], saas: ["digital", "atendimento", "preco", "qualidade"], other: ["atendimento", "preco", "qualidade", "comunicacao"]
  };
  var SIZE = { s: { v: 140, budget: 60000, team: 5 }, m: { v: 1100, budget: 450000, team: 6 }, l: { v: 7200, budget: 3200000, team: 7 } };
  var CHANNELS = ["instagram", "tiktok", "x", "youtube", "linkedin", "reclame", "reviews", "sac"];
  var ROLES = ["head", "social", "crm", "trade", "ecom", "juridico", "agencia", "sac", "dados", "produto"];
  var NAMES = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Felipe", "Gabi", "Heitor", "Isa", "João", "Lara", "Marcos", "Nina", "Otávio", "Paula", "Rafa"];
  var STAGES = ["briefing", "criacao", "juridico", "producao", "veiculacao"];
  var SOWN = { briefing: "head", criacao: "agencia", juridico: "juridico", producao: "trade", veiculacao: "ecom" };
  var CRIT = { tv: 92, ooh: 85, retail: 78, influencer: 70, digital: 62, social: 45 };
  /* eventos: categoria afetada, multiplicador de volume no pico, aumento da fatia negativa, duração (dias), carga no time e papéis envolvidos */
  var EV = {
    viral: { cat: "top", vol: 4.2, neg: 0.32, dur: 7, load: 34, roles: ["social", "head", "sac"] },
    ruptura: { cat: "disponibilidade", vol: 2.1, neg: 0.22, dur: 10, load: 24, roles: ["trade", "ecom", "dados"] },
    app: { cat: "digital", vol: 3.1, neg: 0.38, dur: 4, load: 28, roles: ["produto", "sac", "dados"] },
    atraso: { cat: null, vol: 1, neg: 0, dur: 0, load: 14, roles: ["juridico", "agencia", "head"] },
    concorrente: { cat: "preco", vol: 1.5, neg: 0.14, dur: 12, load: 16, roles: ["head", "trade", "crm"] },
    influencer: { cat: "top", vol: 3.4, neg: 0.28, dur: 5, load: 22, roles: ["social", "head", "crm"] },
    elogio: { cat: null, vol: 2.4, neg: -0.06, pos: 0.18, dur: 5, load: 8, roles: ["social", "crm"] }
  };
  /* decisões por evento: custo (fração do orçamento inicial), efeitos no motor */
  var DEC = {
    viral: [{ id: "nota", cost: 0, negMul: 0.62, durAdd: -2, load: 10 }, { id: "pausar", cost: -0.02, negMul: 0.8, volMul: 0.75, delay: 3, load: 4 }, { id: "sacx", cost: 0.04, negMul: 0.72, load: -8, freela: 6 }, { id: "silencio", cost: 0, negMul: 1.25, durAdd: 3, load: 0 }],
    ruptura: [{ id: "repor", cost: 0.06, negMul: 0.55, durAdd: -4, load: 10 }, { id: "aviso", cost: 0, negMul: 0.8, load: 6 }, { id: "cupom", cost: 0.03, negMul: 0.7, posAdd: 0.04, load: 6 }, { id: "silencio", cost: 0, negMul: 1.2, durAdd: 2, load: 0 }],
    app: [{ id: "hotfix", cost: 0.03, negMul: 0.5, durAdd: -2, load: 14 }, { id: "status", cost: 0, negMul: 0.78, load: 6 }, { id: "sacx", cost: 0.04, negMul: 0.72, load: -8, freela: 4 }, { id: "silencio", cost: 0, negMul: 1.25, durAdd: 2, load: 0 }],
    atraso: [{ id: "fasttrack", cost: 0.02, delay: -3, load: 12 }, { id: "adiar", cost: 0.015, delay: 0, replan: true, load: 4 }, { id: "escopo", cost: 0, delay: -2, posAdd: -0.02, load: 6 }, { id: "esperar", cost: 0, delay: 2, load: 0 }],
    concorrente: [{ id: "match", cost: 0.05, negMul: 0.6, load: 8 }, { id: "valor", cost: 0.02, negMul: 0.8, posAdd: 0.03, load: 8 }, { id: "crm", cost: 0.01, negMul: 0.85, load: 10 }, { id: "esperar", cost: 0, negMul: 1.1, load: 0 }],
    influencer: [{ id: "contato", cost: 0, negMul: 0.58, durAdd: -1, load: 8 }, { id: "nota", cost: 0, negMul: 0.7, load: 10 }, { id: "brinde", cost: 0.01, negMul: 0.85, posAdd: 0.02, load: 4 }, { id: "silencio", cost: 0, negMul: 1.2, durAdd: 2, load: 0 }],
    elogio: [{ id: "amplificar", cost: 0.02, posMul: 1.4, load: 8 }, { id: "ugc", cost: 0.005, posMul: 1.25, load: 6 }, { id: "agradecer", cost: 0, posMul: 1.1, load: 3 }]
  };
  var SRC_REL = { listening: [0.82, 0.25], vendas: [0.68, 0.38], cronograma: [0.86, 0.18], pulso: [0.62, 0.36] };

  /* ---------------------------------------------------------------- estado */
  var S = null; /* simulação em curso */
  var view = "overview", timer = 0, root = null, hold = false;

  function newSim(co, cal) {
    var seed = hash(co.name + "|" + co.sector + "|" + co.size + "|" + (co.situation || "").slice(0, 60));
    var r = rng(seed), sz = SIZE[co.size] || SIZE.m;
    var cats = (cal.categories && cal.categories.length ? cal.categories : SECT[co.sector] || SECT.other).slice(0, 5);
    var vol = co.mentions > 0 ? co.mentions : sz.v * ({ low: 0.6, mid: 1, high: 1.7 }[cal.volume] || 1);
    var n0 = co.negPct > 0 ? clamp(co.negPct / 100, 0.03, 0.8) : { calm: 0.11, mixed: 0.19, pressured: 0.3 }[cal.baseline] || 0.18;
    var chans = co.channels && co.channels.length ? co.channels : ["instagram", "x", "reclame", "sac"];
    var teamN = clamp(co.team > 0 ? co.team : sz.team, 3, 9);
    var roles = (cal.team && cal.team.length ? cal.team : ["head", "social", "crm", "trade", "juridico", "agencia", "sac"]).filter(function (x) { return ROLES.indexOf(x) > -1; });
    while (roles.length < teamN) ROLES.forEach(function (x) { if (roles.length < teamN && roles.indexOf(x) < 0) roles.push(x); });
    roles = roles.slice(0, teamN);
    var names = NAMES.slice(); for (var i = names.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = names[i]; names[i] = names[j]; names[j] = t; }
    var s = {
      v: 2, seed: seed, r: r, co: co, cal: cal, cats: cats, V0: vol, n0: n0, p0: clamp(0.55 - n0 * 0.6, 0.15, 0.7),
      chans: chans, chW: chans.map(function (c, i) { return 1 / (i + 1.4) + r() * 0.2; }),
      catW: cats.map(function (c, i) { return 1 / (i + 1.2) + r() * 0.15; }),
      day: 0, hist: [], events: [], log: [], recs: [], posts: [], decisions: [], hits: {}, budget0: sz.budget, budget: sz.budget, freela: 0,
      team: roles.map(function (ro, i) { return { id: "m" + i, name: names[i], role: ro, load: 50 + r() * 15, mood: 58 + r() * 26, off: 0, bias: (r() - 0.5) * 18 }; }),
      camps: [], campN: 0, pending: null, nextEv: 18 + Math.floor(r() * 10), autoEv: true, read: cal.read || ""
    };
    var cn = cal.campaigns && cal.campaigns.length ? cal.campaigns : [];
    for (var k = 0; k < 3; k++) addCamp(s, cn[k], k);
    S = s;
    for (var d = 0; d < 70; d++) step(true);
    S.log = S.log.slice(0, 8); S.nextEv = S.day + 9 + Math.floor(r() * 8);
    S.recs.forEach(function (x) { if (x.status === "open" && S.day - x.day > 9) x.status = "dropped"; });
    return s;
  }
  function addCamp(s, c, k) {
    var r = s.r, dur = [3, 6, 4, 5], ch = c && CRIT[c.channel] ? c.channel : ["digital", "tv", "social", "ooh", "influencer", "retail"][Math.floor(r() * 6)];
    var start = s.day + (k === undefined ? 2 : [50, 60, 73][k] + Math.floor(r() * 3));
    var cp = { id: "c" + (s.campN++), name: c && c.name ? c.name : T("camp.n", { n: s.campN }), ch: ch, start: start, plan: dur.slice(), late: 0, stage: 0, prog: 0, live: 0, done: false, misalign: false, sim: 0 };
    cp.launch = start + dur.reduce(function (a, b) { return a + b; }, 0);
    s.camps.push(cp);
  }

  /* ---------------------------------------------------------------- motor: um dia de operação */
  function curve(ev, t) { if (t < 0) return 0; var tau = Math.max(1, ev.dur / 2.6) * ev.slow; return t === 0 ? 0.7 : t === 1 ? 1 : Math.exp(-(t - 1) / tau); }
  function eff() { var m = 0; S.team.forEach(function (x) { m += x.mood; }); return clamp(m / S.team.length / 100, 0.2, 1); }
  function step(quiet) {
    var s = S, r = s.r, d = ++s.day, e = eff();
    /* campanhas */
    var liveBoost = 0, livePos = 0;
    s.camps.forEach(function (c) {
      if (c.done || d < c.start) return;
      if (c.stage < 4) {
        var own = roleMood(SOWN[STAGES[c.stage]]);
        c.prog += (0.75 + 0.5 * own / 100) / c.plan[c.stage];
        if (r() < 0.045 * (1.3 - e)) { c.prog -= 0.25; if (!quiet) note("slip", { c: c.name, s: T("st." + STAGES[c.stage]) }); }
        if (c.prog >= 1) { c.prog = 0; c.stage++; if (c.stage === 4) { c.live = 14; c.liveFrom = d; if (!quiet) note("launch", { c: c.name }); } }
        var rest = 0; for (var i = c.stage; i < 4; i++) rest += c.plan[i] * (i === c.stage ? 1 - c.prog : 1);
        c.late = Math.max(0, Math.round(d + rest + c.sim - c.launch));
        if (c.late >= 3 && !c.misalign && r() < 0.12) { c.misalign = true; if (!quiet) note("misalign", { c: c.name }); }
      } else if (c.live > 0) { c.live--; liveBoost += 0.22; livePos += 0.05; if (c.live === 0) { c.done = true; c.end = d; } }
    });
    if (!quiet && s.camps.filter(function (c) { return !c.done; }).length < 3) addCamp(s, (s.cal.campaigns || [])[s.campN % 3] ? { name: (s.cal.campaigns[s.campN % 3].name) + " · " + T("wave", { n: Math.floor(s.campN / 3) + 1 }), channel: s.cal.campaigns[s.campN % 3].channel } : null);
    s.camps = s.camps.filter(function (c) { return !c.done || d - c.end < 21; });
    /* eventos automáticos */
    if (s.autoEv && !s.pending && d >= s.nextEv && !quiet) {
      var risks = (s.cal.risks && s.cal.risks.length ? s.cal.risks : ["viral", "ruptura", "concorrente"]).concat(["elogio"]);
      fire(risks[Math.floor(r() * risks.length)], true);
      s.nextEv = d + 14 + Math.floor(r() * 12);
    } else if (quiet && d === 30) { histEvent(s.cal.risks && s.cal.risks[0] || "viral", d); } else if (quiet && d === 55) { histEvent((s.cal.risks && s.cal.risks[1]) || "concorrente", d); }
    /* volume e sentimento */
    var wk = (d % 7 === 5 || d % 7 === 6) ? 0.86 : 1, noise = 0.9 + r() * 0.2;
    var vm = 1, negAdd = 0, posAdd = 0, catAdd = {};
    s.events.forEach(function (ev) {
      var c = curve(ev, d - ev.start); if (c < 0.03) { ev.over = true; return; }
      vm += (ev.vol - 1) * c * (ev.volMul || 1);
      negAdd += ev.neg * c * (ev.negMul || 1);
      posAdd += (ev.pos || 0) * c * (ev.posMul || 1) + (ev.posAdd || 0) * c;
      if (ev.cat) catAdd[ev.cat] = (catAdd[ev.cat] || 0) + ev.neg * c * (ev.negMul || 1) * 6;
    });
    s.events = s.events.filter(function (ev) { return !ev.over || d - ev.start < 30; });
    var loadPen = Math.max(0, avgLoad() - 85) / 100 * 0.12;
    var recFx = 0; s.recs.forEach(function (x) { if (x.status === "doing" && x.kind === "cat") recFx += x.fx; });
    var vol = Math.round(s.V0 * wk * noise * vm * (1 + liveBoost));
    s.drift = clamp((s.drift || 0) + (r() - 0.5) * 0.012, -0.05, 0.05);
    var neg = clamp(s.n0 * (1 - recFx) + s.drift + (wk < 1 ? 0.012 : 0) + negAdd + loadPen + (r() - 0.5) * 0.02, 0.02, 0.92);
    var pos = clamp(s.p0 - (neg - s.n0) * 0.55 + livePos + posAdd + (r() - 0.5) * 0.03, 0.04, 0.9);
    if (pos + neg > 0.97) pos = 0.97 - neg;
    var byCat = {}, tw = 0;
    s.cats.forEach(function (c, i) { var w = s.catW[i] + (catAdd[c] || 0) + (catAdd.top && i === 0 ? catAdd.top : 0); s.recs.forEach(function (x) { if (x.status === "doing" && x.cat === c) w *= 1 - x.fx * 1.6; }); byCat[c] = Math.max(0.02, w); tw += byCat[c]; });
    var negN = Math.round(vol * neg); Object.keys(byCat).forEach(function (c) { byCat[c] = Math.round(negN * byCat[c] / tw); });
    var byCh = {}, cw = 0; s.chW.forEach(function (w) { cw += w; }); s.chans.forEach(function (c, i) { byCh[c] = Math.round(vol * s.chW[i] / cw); });
    s.hist.push({ d: d, vol: vol, neg: neg, pos: pos, negN: negN, byCat: byCat, byCh: byCh, live: liveBoost > 0 });
    if (s.hist.length > 120) s.hist.shift();
    /* posts simulados para o fluxo de menções */
    var nPosts = quiet ? (d > 66 ? 3 : 0) : 3 + Math.floor(r() * 3);
    for (var p = 0; p < nPosts; p++) s.posts.unshift(post(neg, pos, byCat, d));
    s.posts = s.posts.slice(0, 40);
    /* time */
    var evLoad = {}; s.events.forEach(function (ev) { var c = curve(ev, d - ev.start); if (c < 0.05) return; (EV[ev.id].roles || []).forEach(function (ro) { evLoad[ro] = (evLoad[ro] || 0) + EV[ev.id].load * c * (ev.loadMul || 1); }); });
    var campLoad = {}; s.camps.forEach(function (c) { if (c.done || d < c.start) return; var ro = c.stage < 4 ? SOWN[STAGES[c.stage]] : "social"; campLoad[ro] = (campLoad[ro] || 0) + 14; if (c.misalign) { campLoad.head = (campLoad.head || 0) + 6; } });
    var fre = s.freela > 0 ? 12 : 0; if (s.freela > 0) { s.freela--; s.budget -= s.budget0 * 0.004; }
    s.team.forEach(function (m) {
      if (m.off > 0) { m.off--; m.load = 0; m.mood = clamp(m.mood + 9, 0, 100); return; }
      var target = 52 + (m.bias || 0) + (evLoad[m.role] || 0) + (campLoad[m.role] || 0) + (m.extra || 0) - fre + (r() - 0.5) * 6;
      m.extra = (m.extra || 0) * 0.85; if (Math.abs(m.extra) < 0.5) m.extra = 0;
      m.load = clamp(m.load + (target - m.load) * 0.35, 5, 140);
      m.mood = clamp(m.mood + (m.load > 95 ? -4.5 : m.load > 80 ? -2.2 : m.load > 68 ? -0.6 : m.load < 52 ? 0.9 : 0.25) + (r() - 0.5) * 1.2, 4, 98);
      m.task = taskOf(m, evLoad, campLoad);
    });
    /* recomendações (Trust) */
    recs(quiet);
    s.recs.forEach(function (x) {
      if (x.status === "doing" && d - x.at >= 7) {
        x.status = "done"; x.actual = rnd(x.est * x.eff, 1); x.hit = x.eff >= 0.7;
        var h = s.hits[x.src] || (s.hits[x.src] = { hit: 0, miss: 0 }); h[x.hit ? "hit" : "miss"]++;
        if (!quiet) note(x.hit ? "rechit" : "recmiss", { r: recText(x) });
      }
    });
  }
  function avgLoad() { var t = 0, n = 0; S.team.forEach(function (m) { if (!m.off) { t += m.load; n++; } }); return n ? t / n : 0; }
  function roleMood(ro) { var m = S.team.filter(function (x) { return x.role === ro && !x.off; }); if (!m.length) m = S.team.filter(function (x) { return !x.off; }); return m.length ? m[0].mood : 50; }
  function taskOf(m, evLoad, campLoad) {
    if ((evLoad[m.role] || 0) > 8) { var ev = S.events.filter(function (e) { return !e.over && (EV[e.id].roles || []).indexOf(m.role) > -1; })[0]; if (ev) return T("task.ev", { e: T("ev." + ev.id) }); }
    var c = S.camps.filter(function (c) { return !c.done && S.day >= c.start && (c.stage < 4 ? SOWN[STAGES[c.stage]] : "social") === m.role; })[0];
    if (c) return T("task.camp", { s: T("st." + STAGES[Math.min(c.stage, 4)]), c: c.name });
    return T("task.r." + m.role);
  }
  function post(neg, pos, byCat, d) {
    var r = S.r, x = r(), kind = x < neg ? "n" : x < neg + pos ? "p" : "u";
    var tot = 0, c = S.cats[0]; Object.keys(byCat).forEach(function (k) { tot += byCat[k]; });
    var y = r() * tot; Object.keys(byCat).some(function (k) { y -= byCat[k]; if (y <= 0) { c = k; return true; } return false; });
    var ch = S.chans[Math.floor(r() * S.chans.length)];
    var lst = T(kind === "n" ? "pn" : kind === "p" ? "pp" : "pu");
    return { d: d, k: kind, c: kind === "n" ? c : null, ch: ch, t: Math.floor(r() * lst.length), h: "@" + T("handles")[Math.floor(r() * T("handles").length)] + Math.floor(r() * 90 + 10) };
  }
  function histEvent(id, d) { var ev = mkEvent(id, d); ev.negMul = 0.7; S.events.push(ev); S.log.push({ d: d, k: "ev", t: T("log.hist", { e: T("ev." + id) }) }); }
  function mkEvent(id, d) { var b = EV[id]; return { id: id, start: d, cat: b.cat === "top" ? S.cats[0] : b.cat, vol: b.vol, neg: b.neg, pos: b.pos || 0, dur: b.dur, slow: 1.4 - 0.6 * eff() }; }

  /* ---------------------------------------------------------------- eventos e decisões */
  function fire(id, auto) {
    if (S.pending) return;
    var d = S.day, ev = mkEvent(id, d + 1);
    if (id === "atraso") { var c = S.camps.filter(function (c) { return !c.done && c.stage < 4; }).sort(function (a, b) { return a.launch - b.launch; })[0]; if (c) { c.sim += 4; ev.camp = c.id; c.misalign = true; } }
    S.events.push(ev);
    S.pending = { ev: ev, auto: auto };
    note("event", { e: T("ev." + id) }, "ev");
    pause(); render(); decision();
  }
  function choose(opt) {
    var p = S.pending; if (!p) return;
    var ev = p.ev, o = DEC[ev.id].filter(function (x) { return x.id === opt; })[0]; if (!o) return;
    if (o.negMul) ev.negMul = o.negMul; if (o.posMul) ev.posMul = o.posMul; if (o.posAdd) ev.posAdd = o.posAdd; if (o.volMul) ev.volMul = o.volMul;
    if (o.durAdd) ev.dur = Math.max(1, ev.dur + o.durAdd);
    var cost = S.budget0 * o.cost; S.budget -= cost;
    if (o.freela) S.freela += o.freela;
    if (o.load) (EV[ev.id].roles || []).forEach(function (ro) { S.team.forEach(function (m) { if (m.role === ro) m.extra = (m.extra || 0) + o.load; }); });
    if (ev.camp || o.delay) { var c = S.camps.filter(function (c) { return c.id === ev.camp; })[0] || S.camps.filter(function (c) { return !c.done && c.stage < 4; })[0]; if (c) { if (o.replan) { c.launch += c.sim; c.sim = 0; c.misalign = false; } else c.sim = Math.max(0, c.sim + (o.delay || 0)); } }
    S.decisions.unshift({ d: S.day, ev: ev.id, opt: opt, cost: cost });
    note("decided", { o: T("dec." + ev.id + "." + opt) }, "dec");
    S.pending = null; closeModal(); save(); render(); play();
  }

  /* ---------------------------------------------------------------- recomendações (Trust): regras abertas */
  function recs(quiet) {
    var s = S, d = s.day; if (d % 3) return;
    var open = s.recs.filter(function (x) { return x.status === "open"; });
    if (open.length >= 4) return;
    function has(key) { return s.recs.some(function (x) { return x.key === key && (x.status === "open" || x.status === "doing" || d - x.day < 12); }); }
    var h = s.hist, n = h.length; if (n < 14) return;
    /* 1. categoria que mais cresceu na semana (social listening) */
    var cw = {}, pw = {}; for (var i = n - 7; i < n; i++) Object.keys(h[i].byCat).forEach(function (c) { cw[c] = (cw[c] || 0) + h[i].byCat[c]; });
    for (i = n - 14; i < n - 7; i++) Object.keys(h[i].byCat).forEach(function (c) { pw[c] = (pw[c] || 0) + h[i].byCat[c]; });
    var top = null, gr = 0; Object.keys(cw).forEach(function (c) { var g = (cw[c] - (pw[c] || 1)) / (pw[c] || 1); if (g > gr) { gr = g; top = c; } });
    if (top && gr > 0.12 && !has("cat:" + top)) addRec({ key: "cat:" + top, src: "listening", kind: "cat", cat: top, imp: 4, effort: 3, est: rnd(clamp(gr * 10, 1.5, 8), 1), unit: "pts" });
    /* 2. ruptura vista na venda semanal */
    if (s.cats.indexOf("disponibilidade") > -1 && (cw.disponibilidade || 0) > (pw.disponibilidade || 0) * 1.1 && !has("stock")) addRec({ key: "stock", src: "vendas", kind: "cat", cat: "disponibilidade", imp: 4, effort: 4, est: rnd(3 + s.r() * 5, 1), unit: "pct" });
    /* 3. campanha com risco alto (cronograma) */
    s.camps.forEach(function (c) { var sc = risk(c).score; if (sc >= 70 && c.stage < 4 && !has("camp:" + c.id)) addRec({ key: "camp:" + c.id, src: "cronograma", kind: "camp", camp: c.id, imp: 5, effort: 2, est: Math.max(1, Math.round(c.late * 0.6)), unit: "days" }); });
    /* 4. energia do time (pulso) */
    var mood = 0; s.team.forEach(function (m) { mood += m.mood; }); mood /= s.team.length;
    if (mood < 52 && !has("team")) addRec({ key: "team", src: "pulso", kind: "team", imp: 3, effort: 2, est: 12, unit: "mood" });
  }
  function addRec(x) { x.id = "r" + S.day + x.key.replace(/\W/g, ""); x.day = S.day; x.status = "open"; S.recs.unshift(x); S.recs = S.recs.slice(0, 24); }
  function recText(x) {
    if (x.kind === "cat") return T(x.src === "vendas" ? "rec.stock" : "rec.cat", { c: T("cat." + x.cat).toLowerCase() });
    if (x.kind === "camp") { var c = S.camps.filter(function (c) { return c.id === x.camp; })[0]; return T("rec.camp", { c: c ? c.name : "—" }); }
    return T("rec.team");
  }
  function recEst(x) { return x.unit === "pts" ? T("est.pts", { v: nf(x.est, 1) }) : x.unit === "pct" ? T("est.pct", { v: nf(x.est, 1) }) : x.unit === "days" ? T("est.days", { v: x.est }) : T("est.mood", { v: x.est }); }
  function recAct(x) { if (x.unit === "pts") return T("est.pts", { v: nf(x.actual, 1) }); if (x.unit === "pct") return T("est.pct", { v: nf(x.actual, 1) }); if (x.unit === "days") return T("est.days", { v: nf(x.actual, 0) }); return T("est.mood", { v: nf(x.actual, 0) }); }
  function implement(id) {
    var x = S.recs.filter(function (r) { return r.id === id; })[0]; if (!x || x.status !== "open") return;
    var rel = SRC_REL[x.src] || [0.7, 0.3]; x.eff = clamp(rel[0] + (S.r() - 0.5) * 2 * rel[1], 0.1, 1.25) * (0.75 + 0.25 * eff());
    x.status = "doing"; x.at = S.day;
    if (x.kind === "cat") x.fx = clamp(x.est / 100 * 2.2 * x.eff, 0.02, 0.22);
    if (x.kind === "camp") { var c = S.camps.filter(function (c) { return c.id === x.camp; })[0]; if (c) { c.sim -= Math.round(x.est * x.eff); c.misalign = false; } S.budget -= S.budget0 * 0.01; }
    if (x.kind === "team") { S.team.slice().sort(function (a, b) { return b.load - a.load; }).slice(0, 2).forEach(function (m) { m.extra = -18 * x.eff; m.mood = clamp(m.mood + x.est * x.eff, 0, 100); }); }
    note("recdo", { r: recText(x) }, "dec"); save(); render();
  }
  function drop(id) { var x = S.recs.filter(function (r) { return r.id === id; })[0]; if (x && x.status === "open") { x.status = "dropped"; render(); } }

  /* ---------------------------------------------------------------- fórmulas abertas */
  function risk(c) {
    if (c.done || c.stage >= 4) return { a: 0, c: CRIT[c.ch] || 60, p: 0, score: 0 };
    var atraso = clamp(c.late / 6 * 100, 0, 100), crit = CRIT[c.ch] || 60, dl = c.launch + c.sim - S.day, prox = clamp(100 - dl / 30 * 100, 0, 100);
    return { a: atraso, c: crit, p: prox, score: Math.round(atraso * 0.40 + crit * 0.35 + prox * 0.25) };
  }
  function win(n, f) { var h = S.hist.slice(-n), t = 0; h.forEach(function (x) { t += f(x); }); return h.length ? t / h.length : 0; }
  function kpi() {
    var idx = win(7, function (x) { return x.neg * 100; }), idxP = (function () { var h = S.hist.slice(-14, -7), t = 0; h.forEach(function (x) { t += x.neg * 100; }); return h.length ? t / h.length : idx; })();
    var hits = 0, tot = 0; Object.keys(S.hits).forEach(function (k) { hits += S.hits[k].hit; tot += S.hits[k].hit + S.hits[k].miss; });
    var rk = S.camps.filter(function (c) { return !c.done && c.stage < 4; }).map(function (c) { return risk(c).score; });
    var mood = 0; S.team.forEach(function (m) { mood += m.mood; });
    return { idx: idx, dIdx: idx - idxP, pos: win(7, function (x) { return x.pos * 100; }), vol: win(7, function (x) { return x.vol; }), risk: rk.length ? Math.max.apply(null, rk) : 0, hit: tot ? hits / tot * 100 : null, hitN: tot, mood: mood / S.team.length, load: avgLoad(), budget: S.budget };
  }

  /* ---------------------------------------------------------------- relógio */
  var SPEED = [0, 1500, 750, 330], speed = 1;
  function play() { clearInterval(timer); if (!S || S.pending || !speed) return; timer = setInterval(function () { step(false); if (S.day % 7 === 0) save(); if (!hold) render(true); }, SPEED[speed]); paintClock(); }
  function pause() { clearInterval(timer); timer = 0; paintClock(); }
  function setSpeed(v) { speed = v; if (v) play(); else pause(); }
  function note(k, o, kind) { S.log.unshift({ d: S.day, k: kind || k, t: T("log." + k, o) }); S.log = S.log.slice(0, 60); }

  /* ---------------------------------------------------------------- gráficos em SVG */
  function lineChart(vals, o) {
    o = o || {}; var w = 640, h = o.h || 200, pl = 34, pr = 8, pt = 12, pb = 22, n = vals.length;
    var mx = o.max || Math.max.apply(null, vals.concat([1])) * 1.15, mn = o.min || 0;
    var X = function (i) { return pl + (w - pl - pr) * i / Math.max(1, n - 1); }, Y = function (v) { return pt + (h - pt - pb) * (1 - (v - mn) / (mx - mn)); };
    var g = "", grid = 4;
    for (var k = 0; k <= grid; k++) { var v = mn + (mx - mn) * k / grid, y = Y(v); g += '<line x1="' + pl + '" x2="' + (w - pr) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (y + 3) + '" class="ax" text-anchor="end">' + nf(v, o.dec || 0) + "</text>"; }
    (o.bands || []).forEach(function (b) { g += '<rect x="' + X(b.a) + '" y="' + pt + '" width="' + Math.max(2, X(b.b) - X(b.a)) + '" height="' + (h - pt - pb) + '" class="band"/>' + (b.l && b.b - b.a >= 10 ? '<text x="' + (X(b.a) + 4) + '" y="' + (pt + 11) + '" class="bl">' + esc(b.l) + "</text>" : ""); });
    (o.marks || []).forEach(function (m) { g += '<line x1="' + X(m.i) + '" x2="' + X(m.i) + '" y1="' + pt + '" y2="' + (h - pb) + '" class="mk"/><circle cx="' + X(m.i) + '" cy="' + (pt + 4) + '" r="4" class="mkd"/>'; });
    var d = vals.map(function (v, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1); }).join("");
    var area = d + "L" + X(n - 1) + " " + (h - pb) + "L" + X(0) + " " + (h - pb) + "Z";
    (o.ticks || []).forEach(function (t) { g += '<text x="' + X(t.i) + '" y="' + (h - 6) + '" class="ax" text-anchor="middle">' + esc(t.l) + "</text>"; });
    var last = vals[n - 1];
    return '<svg class="ch" viewBox="0 0 ' + w + " " + h + '" style="aspect-ratio:' + w + "/" + h + '" role="img">' + g + '<path d="' + area + '" class="ar" style="--c:' + (o.c || "#2E6BFF") + '"/><path d="' + d + '" class="ln" style="--c:' + (o.c || "#2E6BFF") + '"/>' +
      '<circle cx="' + X(n - 1) + '" cy="' + Y(last) + '" r="4.5" class="dt" style="--c:' + (o.c || "#2E6BFF") + '"/></svg>';
  }
  function stack(weeks, keys, cols) {
    var w = 640, h = 210, pl = 34, pb = 22, pt = 10, n = weeks.length, bw = (w - pl - 8) / n * 0.68;
    var mx = 1; weeks.forEach(function (wk) { var t = 0; keys.forEach(function (k) { t += wk.v[k] || 0; }); mx = Math.max(mx, t); }); mx *= 1.12;
    var g = ""; for (var k = 0; k <= 4; k++) { var y = pt + (h - pt - pb) * (1 - k / 4); g += '<line x1="' + pl + '" x2="' + (w - 8) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pl - 6) + '" y="' + (y + 3) + '" class="ax" text-anchor="end">' + nf(mx * k / 4 / (mx > 5000 ? 1000 : 1), mx > 5000 ? 1 : 0) + (mx > 5000 ? "k" : "") + "</text>"; }
    weeks.forEach(function (wk, i) {
      var x = pl + (w - pl - 8) * (i + 0.16) / n, y = h - pb;
      keys.forEach(function (key) { var v = wk.v[key] || 0, bh = (h - pt - pb) * v / mx; y -= bh; g += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, bh).toFixed(1) + '" rx="2" fill="' + cols[key] + '" style="--i:' + i + '" class="sb"><title>' + esc(T("cat." + key)) + ": " + nf(v) + "</title></rect>"; });
      g += '<text x="' + (x + bw / 2) + '" y="' + (h - 6) + '" class="ax" text-anchor="middle">' + esc(wk.l) + "</text>";
    });
    return '<svg class="ch" viewBox="0 0 ' + w + " " + h + '" style="aspect-ratio:' + w + "/" + h + '" role="img">' + g + "</svg>";
  }
  function donut(parts) {
    var tot = 0; parts.forEach(function (p) { tot += p.v; }); var a = -Math.PI / 2, g = "", R = 52, r0 = 34;
    parts.forEach(function (p) {
      var ang = tot ? p.v / tot * Math.PI * 2 : 0, a2 = a + ang, lg = ang > Math.PI ? 1 : 0;
      var p1 = [60 + R * Math.cos(a), 60 + R * Math.sin(a)], p2 = [60 + R * Math.cos(a2), 60 + R * Math.sin(a2)], p3 = [60 + r0 * Math.cos(a2), 60 + r0 * Math.sin(a2)], p4 = [60 + r0 * Math.cos(a), 60 + r0 * Math.sin(a)];
      if (ang > 0.001) g += '<path d="M' + p1 + "A" + R + " " + R + " 0 " + lg + " 1 " + p2 + "L" + p3 + "A" + r0 + " " + r0 + " 0 " + lg + " 0 " + p4 + 'Z" fill="' + p.c + '"><title>' + esc(p.l) + "</title></path>";
      a = a2;
    });
    return '<svg class="dn" viewBox="0 0 120 120">' + g + "</svg>";
  }
  function gauge(v) {
    var a = Math.PI * (1 - clamp(v, 0, 100) / 100), x = 60 + 46 * Math.cos(a), y = 62 - 46 * Math.sin(a), col = v >= 75 ? "#D93025" : v >= 50 ? "#FF8A4C" : v >= 25 ? "#F2C94C" : "#17A34A";
    return '<svg class="gg" viewBox="0 0 120 70"><path d="M14 62A46 46 0 0 1 106 62" class="gt"/><path d="M14 62A46 46 0 0 1 ' + x.toFixed(1) + " " + y.toFixed(1) + '" class="gv" style="stroke:' + col + '"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="' + col + '"/></svg>';
  }

  /* ---------------------------------------------------------------- interface */
  var IC = {
    overview: '<path d="M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-4H4zM14 7h6V4h-6z"/>', nest: '<path d="M3 17l5-6 4 3 5-7 4 4"/><path d="M3 21h18"/>', align: '<circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><circle cx="19" cy="12" r="2.2"/><path d="M7 11l3-4M7 13l3 4M14 7l3 4M14 17l3-4"/>',
    trust: '<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M8.8 12l2.2 2.2 4.4-4.4"/>', team: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.6 3-5.6 6-5.6s5.4 2 6 5.6"/><circle cx="17.5" cy="9" r="2.4"/><path d="M16.5 14.6c2.4.2 4 1.9 4.5 4.6"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>', pause: '<path d="M8 5v14M16 5v14"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + IC[n] + "</svg>"; }
  var MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="11" cy="20" r="6.5" fill="#DDF25B"/><circle cx="21.5" cy="20" r="5" fill="#fff"/><circle cx="30.5" cy="20" r="4" fill="#F6B5D1"/><path d="M9 14l-3-6M13 14l2-6M29 16.5l3-5M32 16.5l4-3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';

  function build() {
    root = D.createElement("div"); root.className = "ant"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "ANT");
    D.body.appendChild(root);
    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("on")) { if ($(".a-modal", root)) { if (!S || !S.pending) { closeModal(); play(); } } else close(); } });
    root.addEventListener("pointerdown", function (e) { if (e.target.closest(".a-body")) hold = true; });
    D.addEventListener("pointerup", function () { hold = false; });
    W.addEventListener("vg:lang", function () { if (root.classList.contains("on")) { if (S) render(); else setup(); } });
  }
  function open() {
    if (!root) build();
    root.classList.add("on"); D.documentElement.classList.add("ant-open");
    var saved = load();
    if (saved) { try { newSim(saved.co, saved.cal); S.day0 = S.day; render(); play(); return; } catch (e) {} }
    setup();
  }
  function close() { pause(); if (S) save(); root.classList.remove("on"); D.documentElement.classList.remove("ant-open"); }
  function save() { if (!S) return; store("ant-co", JSON.stringify({ co: S.co, cal: S.cal, t: Date.now() })); }
  function load() { try { var j = JSON.parse(store("ant-co") || "null"); return j && j.co && j.cal ? j : null; } catch (e) { return null; } }

  /* ---------- cadastro da empresa */
  var F = null;
  function setup() {
    pause(); S = null;
    F = F || { name: "", sector: "", size: "m", channels: ["instagram", "x", "reclame", "sac"], goal: "reputation", situation: "", mentions: "", negPct: "", team: "", report: "", file: "" };
    var chips = function (arr, key, cur, multi) { return arr.map(function (x) { var on = multi ? cur.indexOf(x) > -1 : cur === x; return '<button type="button" class="a-chip' + (on ? " on" : "") + '" data-set="' + key + '" data-v="' + x + '"' + (multi ? ' data-multi="1"' : "") + ">" + esc(T(key + "." + x)) + "</button>"; }).join(""); };
    root.innerHTML = '<div class="a-setup">' +
      '<header class="a-sh"><div class="a-brand">' + MARK + "<b>ANT</b><span>" + esc(T("brand.sub")) + '</span></div><span class="a-sim">' + esc(T("sim")) + '</span><button type="button" class="a-ic" data-act="close" aria-label="' + esc(T("close")) + '">' + ic("x") + "</button></header>" +
      '<div class="a-sw"><div class="a-intro"><p class="a-k">' + esc(T("setup.k")) + "</p><h2>" + esc(T("setup.t")) + "</h2><p>" + esc(T("setup.d")) + "</p>" +
      '<p class="a-lbl">' + esc(T("setup.presets")) + '</p><div class="a-presets">' + ["delivery", "food", "bank"].map(function (p) { return '<button type="button" data-act="preset" data-v="' + p + '"><b>' + esc(T("pre." + p + ".n")) + "</b><span>" + esc(T("pre." + p + ".s")) + "</span></button>"; }).join("") + "</div>" +
      '<ul class="a-mods"><li><b>Nest</b> ' + esc(T("mod.nest")) + "</li><li><b>Align</b> " + esc(T("mod.align")) + "</li><li><b>Trust</b> " + esc(T("mod.trust")) + "</li><li><b>" + esc(T("nav.team")) + "</b> " + esc(T("mod.team")) + "</li></ul></div>" +
      '<form class="a-form" autocomplete="off">' +
      '<label class="a-f"><span>' + esc(T("f.name")) + '</span><input name="name" maxlength="60" value="' + esc(F.name) + '" placeholder="' + esc(T("f.nameph")) + '"></label>' +
      '<div class="a-f"><span>' + esc(T("f.sector")) + '</span><div class="a-chips">' + chips(Object.keys(SECT), "sector", F.sector) + "</div></div>" +
      '<div class="a-row2"><div class="a-f"><span>' + esc(T("f.size")) + '</span><div class="a-chips">' + chips(["s", "m", "l"], "size", F.size) + '</div></div><div class="a-f"><span>' + esc(T("f.goal")) + '</span><div class="a-chips">' + chips(["growth", "reputation", "crisis", "launch", "efficiency"], "goal", F.goal) + "</div></div></div>" +
      '<div class="a-f"><span>' + esc(T("f.channels")) + '</span><div class="a-chips">' + chips(CHANNELS, "channels", F.channels, true) + "</div></div>" +
      '<label class="a-f"><span>' + esc(T("f.situation")) + '</span><textarea name="situation" rows="4" maxlength="2000" placeholder="' + esc(T("f.situationph")) + '">' + esc(F.situation) + "</textarea></label>" +
      '<details class="a-more"' + (F.mentions || F.negPct || F.team || F.report ? " open" : "") + "><summary>" + esc(T("f.more")) + '</summary><div class="a-row3">' +
      '<label class="a-f"><span>' + esc(T("f.mentions")) + '</span><input name="mentions" inputmode="numeric" value="' + esc(F.mentions) + '" placeholder="1200"></label>' +
      '<label class="a-f"><span>' + esc(T("f.neg")) + '</span><input name="negPct" inputmode="decimal" value="' + esc(F.negPct) + '" placeholder="18"></label>' +
      '<label class="a-f"><span>' + esc(T("f.team")) + '</span><input name="team" inputmode="numeric" value="' + esc(F.team) + '" placeholder="6"></label></div>' +
      '<label class="a-f a-file"><span>' + esc(T("f.report")) + '</span><input type="file" name="file" accept=".txt,.md,.csv,.json,text/plain,text/csv"><em>' + esc(F.file || T("f.reporthint")) + "</em></label>" +
      '<label class="a-f"><span>' + esc(T("f.paste")) + '</span><textarea name="report" rows="3" maxlength="12000" placeholder="' + esc(T("f.pasteph")) + '">' + esc(F.report) + "</textarea></label></details>" +
      '<p class="a-priv">' + esc(T("f.priv")) + '</p><p class="a-err" hidden></p>' +
      '<button type="submit" class="a-go">' + esc(T("f.go")) + ic("play") + "</button></form></div></div>";
    var form = $("form", root);
    form.addEventListener("submit", function (e) { e.preventDefault(); start(); });
    $("input[type=file]", form).addEventListener("change", function () {
      var f = this.files && this.files[0]; if (!f) return; if (f.size > 400000) { setErr(T("f.big")); return; }
      var rd = new FileReader(); rd.onload = function () { F.report = String(rd.result).slice(0, 12000); F.file = f.name; $("textarea[name=report]", form).value = F.report; $(".a-file em", form).textContent = f.name; }; rd.readAsText(f);
    });
  }
  function setErr(m) { var e = $(".a-err", root); if (!e) return; e.textContent = m || ""; e.hidden = !m; }
  function onInput(e) { var t = e.target; if (F && t.name && F.hasOwnProperty(t.name) && t.type !== "file") F[t.name] = t.value; }

  function heur(text) { /* leitura sem IA: palavras-chave da situação viram categorias e riscos */
    var t = (text || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), cats = [], risks = [];
    var M = { entrega: /entreg|atras|logist|frete|delivery|livraison|consegna|envio/, digital: /\bapp\b|site|bug|fora do ar|instabil|login|sistema|crash|plataforma/, preco: /prec|caro|tarifa|price|preis|prix|prezzo|valor|promo/, disponibilidade: /falta|estoque|ruptur|esgot|stock|scort|rupture|gondola/, atendimento: /atendiment|sac\b|suporte|support|service client|assistenz|reclam/, qualidade: /qualidad|qualit|defeit|estragad|quality/, comunicacao: /campanh|comercial|propaganda|polemic|boicot|campaign|influenc/ };
    Object.keys(M).forEach(function (k) { if (M[k].test(t)) cats.push(k); });
    if (/viral|polemic|boicot|cancel|crise|crisis/.test(t)) risks.push("viral");
    if (/falta|estoque|ruptur|esgot/.test(t)) risks.push("ruptura");
    if (/\bapp\b|site|bug|fora do ar|instabil/.test(t)) risks.push("app");
    if (/atras|prazo|jurid|aprova/.test(t)) risks.push("atraso");
    if (/concorr|competi|preco|promo/.test(t)) risks.push("concorrente");
    if (/influenc|creator|youtuber|tiktoker/.test(t)) risks.push("influencer");
    return { cats: cats, risks: risks, pressured: /crise|crisis|reclam|detra|negativ|queda|caiu|boicot/.test(t) };
  }
  function fallbackCal(co) {
    var h = heur(co.situation + " " + co.report), base = SECT[co.sector] || SECT.other;
    var cats = h.cats.concat(base).filter(function (c, i, a) { return a.indexOf(c) === i; }).slice(0, 4);
    var risks = h.risks.concat(co.goal === "crisis" ? ["viral"] : [], co.goal === "launch" ? ["atraso"] : [], ["concorrente", "viral"]).filter(function (c, i, a) { return a.indexOf(c) === i; }).slice(0, 4);
    return {
      ai: false, categories: cats, volume: co.size === "l" ? "high" : co.size === "s" ? "low" : "mid", baseline: co.goal === "crisis" || h.pressured ? "pressured" : co.goal === "growth" ? "calm" : "mixed", risks: risks,
      campaigns: [{ name: T("camp.d1"), channel: "digital" }, { name: T("camp.d2"), channel: co.sector === "food" || co.sector === "retail" ? "retail" : "social" }, { name: T("camp.d3"), channel: co.size === "l" ? "tv" : "influencer" }],
      team: null, read: T("read.tpl", { n: co.name, c: T("cat." + cats[0]).toLowerCase(), g: T("goal." + co.goal).toLowerCase() })
    };
  }
  function start() {
    var name = (F.name || "").trim();
    if (name.length < 2) { setErr(T("e.name")); return; }
    if (!F.sector) { setErr(T("e.sector")); return; }
    setErr("");
    var co = { name: name.slice(0, 60), sector: F.sector, size: F.size, goal: F.goal, channels: F.channels.slice(), situation: (F.situation || "").trim().slice(0, 2000), report: (F.report || "").slice(0, 12000),
      mentions: Math.max(0, parseInt(String(F.mentions).replace(/\D/g, ""), 10) || 0), negPct: Math.max(0, parseFloat(String(F.negPct).replace(",", ".")) || 0), team: Math.max(0, parseInt(F.team, 10) || 0) };
    loadingScreen();
    var done = function (cal) { newSim(co, cal); S.day0 = S.day; save(); render(); play(); };
    if (!API) { setTimeout(function () { done(fallbackCal(co)); }, 2200); return; }
    var t0 = Date.now();
    fetch(API + "/ant/calibrate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: lang(), company: co.name, sector: co.sector, size: co.size, goal: co.goal, channels: co.channels, situation: co.situation, report: co.report }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw 0; var c = j.cal; c.ai = true; if (!c.categories || !c.categories.length) c.categories = fallbackCal(co).categories; return c; })
      .catch(function () { return fallbackCal(co); })
      .then(function (cal) { setTimeout(function () { done(cal); }, Math.max(0, 2200 - (Date.now() - t0))); });
  }
  function loadingScreen() {
    root.innerHTML = '<div class="a-load">' + MARK + '<h3>' + esc(T("load.t")) + '</h3><ol>' + [1, 2, 3, 4].map(function (i) { return "<li>" + esc(T("load." + i)) + "</li>"; }).join("") + "</ol></div>";
    $$(".a-load li", root).forEach(function (li, i) { setTimeout(function () { li.classList.add("on"); if (i) li.previousElementSibling.classList.add("ok"); }, i * 520); });
  }

  /* ---------- painel */
  function shell() {
    if ($(".a-app", root)) return;
    var navs = ["overview", "nest", "align", "trust", "team"];
    root.innerHTML = '<div class="a-app"><aside class="a-side"><div class="a-brand">' + MARK + "<b>ANT</b></div>" +
      '<div class="a-co"><span class="a-av"></span><div><b class="a-con"></b><small class="a-cos"></small></div></div>' +
      '<nav class="a-nav">' + navs.map(function (n) { return '<button type="button" data-view="' + n + '">' + ic(n) + '<span data-l="nav.' + n + '"></span><i class="a-badge" data-b="' + n + '"></i></button>'; }).join("") + "</nav>" +
      '<div class="a-sfoot"><span class="a-sim"></span><button type="button" data-act="reset"></button></div></aside>' +
      '<div class="a-main"><header class="a-top"><button type="button" class="a-ic a-mback" data-act="reset" aria-label="back">' + ic("back") + '</button><div class="a-tt"><h2></h2><p></p></div>' +
      '<div class="a-clock"><span class="a-day"></span><div class="a-spd">' + [0, 1, 2, 3].map(function (v) { return '<button type="button" data-speed="' + v + '">' + (v ? (v === 1 ? "1×" : v === 2 ? "2×" : "4×") : ic("pause")) + "</button>"; }).join("") + "</div></div>" +
      '<button type="button" class="a-evb" data-act="events">' + ic("bolt") + '<span data-l="ev.btn"></span></button><button type="button" class="a-ic" data-act="close">' + ic("x") + "</button></header>" +
      '<div class="a-body"></div></div></div>';
  }
  function render(tick) {
    if (!S || !root) return;
    shell();
    var k = kpi();
    $$("[data-l]", root).forEach(function (n) { n.textContent = T(n.getAttribute("data-l")); });
    $(".a-con", root).textContent = S.co.name; $(".a-cos", root).textContent = T("sector." + S.co.sector) + " · " + T("size." + S.co.size);
    $(".a-av", root).textContent = S.co.name.slice(0, 1).toUpperCase();
    $$(".a-sim", root).forEach(function (n) { n.textContent = T("sim"); }); $(".a-sfoot [data-act=reset]", root).textContent = T("reset");
    $$("[data-view]", root).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-view") === view); });
    var openRecs = S.recs.filter(function (x) { return x.status === "open"; }).length, tired = S.team.filter(function (m) { return m.mood < 35; }).length, hot = S.camps.filter(function (c) { return !c.done && c.stage < 4 && risk(c).score >= 70; }).length;
    var bd = { trust: openRecs, team: tired, align: hot, nest: S.events.some(function (e) { return !e.over && e.neg > 0 && S.day - e.start < e.dur; }) ? "!" : 0 };
    $$("[data-b]", root).forEach(function (b) { var v = bd[b.getAttribute("data-b")]; b.textContent = v || ""; b.hidden = !v; });
    $(".a-tt h2", root).textContent = T("v." + view); $(".a-tt p", root).textContent = T("v." + view + ".d");
    $(".a-day", root).textContent = T("day", { d: S.day - (S.day0 || 0) + 1, w: Math.floor((S.day - (S.day0 || 0)) / 7) + 1 });
    paintClock();
    var b = $(".a-body", root), sc = b.scrollTop;
    var html = view === "overview" ? vOverview(k) : view === "nest" ? vNest(k) : view === "align" ? vAlign(k) : view === "trust" ? vTrust(k) : vTeam(k);
    b.innerHTML = html; if (tick) b.scrollTop = sc; b.classList.toggle("tick", !!tick);
    $$("svg.ch", b).forEach(function (s) { var w = s.getBoundingClientRect().width; if (w) s.style.setProperty("--k", (640 / w).toFixed(3)); });
  }
  function paintClock() { if (!root) return; $$("[data-speed]", root).forEach(function (x) { x.classList.toggle("on", +x.getAttribute("data-speed") === (timer ? speed : 0)); }); }

  function tile(l, v, sub, cls, tip) { return '<div class="a-kpi ' + (cls || "") + '"' + (tip ? ' title="' + esc(tip) + '"' : "") + "><span>" + esc(l) + "</span><b>" + v + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</div>"; }
  function delta(v, inv) { if (Math.abs(v) < 0.05) return '<em class="z" title="' + esc(T("vs")) + '">= 0 ' + esc(T("pts")) + "</em>"; var up = v > 0, bad = inv ? !up : up; return '<em class="' + (bad ? "bad" : "good") + '" title="' + esc(T("vs")) + '">' + (up ? "▲ " : "▼ ") + nf(Math.abs(v), 1) + " " + esc(T("pts")) + "</em> " + esc(T("k.wk")); }
  function kpis(k) {
    return '<div class="a-kpis">' +
      tile(T("k.idx"), nf(k.idx, 1), delta(k.dIdx), k.idx > S.n0 * 100 * 1.3 ? "warn" : "", T("f.idx")) +
      tile(T("k.pos"), nf(k.pos, 0) + "%", esc(T("k.7d"))) +
      tile(T("k.vol"), nf(k.vol), esc(T("k.7d"))) +
      tile(T("k.risk"), nf(k.risk), esc(T("k.riskd")), k.risk >= 70 ? "warn" : "", T("f.risk")) +
      tile(T("k.hit"), k.hit == null ? "—" : nf(k.hit, 0) + "%", esc(T("k.hitd", { n: k.hitN })), "", T("f.hit")) +
      tile(T("k.mood"), nf(k.mood, 0), esc(T("k.load", { v: nf(k.load, 0) })), k.mood < 40 ? "warn" : "") +
      tile(T("k.budget"), moneyC(k.budget), esc(T("k.budgetd")), k.budget < S.budget0 * 0.35 ? "warn" : "") +
      "</div>";
  }
  function idxChart(n) {
    var h = S.hist.slice(-n), vals = h.map(function (x, i) { var a = h.slice(Math.max(0, i - 6), i + 1), t = 0; a.forEach(function (y) { t += y.neg * 100; }); return t / a.length; });
    var bands = [], st = -1; h.forEach(function (x, i) { if (x.live && st < 0) st = i; if ((!x.live || i === h.length - 1) && st > -1) { bands.push({ a: st, b: i, l: T("live") }); st = -1; } });
    var marks = []; S.events.forEach(function (e) { var i = e.start - h[0].d; if (i >= 0 && i < h.length) marks.push({ i: i }); });
    var ticks = []; for (var i = h.length - 1; i >= 0; i -= 14) ticks.push({ i: i, l: T("dshort", { d: h[i].d - (S.day0 || 0) }) });
    return lineChart(vals, { bands: bands, marks: marks, ticks: ticks, c: "#0F0F0F", dec: 0, min: 0, max: Math.max(30, Math.max.apply(null, vals) * 1.2) });
  }
  function vOverview(k) {
    var feed = S.log.slice(0, 9).map(function (l) { return '<li class="' + l.k + '"><span>' + esc(T("dshort", { d: l.d - (S.day0 || 0) })) + "</span>" + esc(l.t) + "</li>"; }).join("");
    return kpis(k) +
      '<div class="a-g2"><section class="a-card a-wide"><div class="a-ch"><h3>' + esc(T("c.idx")) + '</h3><span class="a-tag">' + esc(T("sim")) + "</span></div>" + idxChart(90) +
      '<p class="a-legend"><i class="l1"></i>' + esc(T("lg.idx")) + ' <i class="l2"></i>' + esc(T("live")) + ' <i class="l3"></i>' + esc(T("lg.ev")) + '</p><p class="a-fx">' + esc(T("f.idx")) + "</p></section>" +
      '<section class="a-card"><div class="a-ch"><h3>' + esc(T("c.read")) + "</h3>" + aiTag(S.cal.ai) + '</div><p class="a-read" id="aRead">' + esc(S.read) + '</p><button type="button" class="a-btn ghost" data-act="ai-weekly">' + ic("spark") + esc(T("b.weekly")) + "</button></section>" +
      '<section class="a-card"><div class="a-ch"><h3>' + esc(T("c.feed")) + '</h3></div><ul class="a-feed">' + feed + "</ul></section></div>";
  }
  function aiTag(on) { return '<span class="a-tag ' + (on ? "ai" : "") + '">' + esc(on ? T("tag.ai") : T("tag.rule")) + "</span>"; }
  function vNest(k) {
    var h = S.hist, weeks = [];
    for (var w = 11; w >= 0; w--) { var e2 = h.length - w * 7, a = e2 - 7 >= 0 ? h.slice(e2 - 7, e2) : []; if (a.length < 7) continue; var v = {}; a.forEach(function (x) { Object.keys(x.byCat).forEach(function (c) { v[c] = (v[c] || 0) + x.byCat[c]; }); }); weeks.push({ l: T("wshort", { w: 12 - w }), v: v }); }
    var last = weeks[weeks.length - 1].v, tot = 0; Object.keys(last).forEach(function (c) { tot += last[c]; });
    var rank = S.cats.slice().sort(function (a, b) { return (last[b] || 0) - (last[a] || 0); });
    var ch = {}, cht = 0; h.slice(-7).forEach(function (x) { Object.keys(x.byCh).forEach(function (c) { ch[c] = (ch[c] || 0) + x.byCh[c]; cht += x.byCh[c]; }); });
    var CHC = ["#0F0F0F", "#2E6BFF", "#DDF25B", "#F6B5D1", "#FF8A4C", "#BADBF5", "#9BE29A", "#D2C6FA"];
    var posts = S.posts.slice(0, 14).map(function (p) { var txt = T(p.k === "n" ? "pn" : p.k === "p" ? "pp" : "pu")[p.t].split("{c}").join(S.co.name).split("{x}").join(p.c ? T("catx." + p.c) : ""); return '<li class="' + p.k + '"><span class="a-ch-ic">' + esc(T("channels." + p.ch)) + '</span><div><b>' + esc(p.h) + "</b> <small>" + esc(T("dshort", { d: p.d - (S.day0 || 0) })) + "</small><p>" + esc(txt) + '</p><div class="a-pt"><i>' + esc(T("sent." + p.k)) + "</i>" + (p.c ? "<i>" + esc(T("cat." + p.c)) + "</i>" : "") + "</div></div></li>"; }).join("");
    return kpis(k) + '<div class="a-g2"><section class="a-card a-wide"><div class="a-ch"><h3>' + esc(T("c.cause")) + '</h3><span class="a-tag">' + esc(T("sim")) + "</span></div>" + stack(weeks, S.cats, CCOL) +
      '<div class="a-rank">' + rank.map(function (c) { return '<div><i style="background:' + CCOL[c] + '"></i><span>' + esc(T("cat." + c)) + "</span><b>" + nf(tot ? (last[c] || 0) / tot * 100 : 0, 0) + "%</b></div>"; }).join("") + '</div><p class="a-fx">' + esc(T("f.cause")) + "</p></section>" +
      '<section class="a-card"><div class="a-ch"><h3>' + esc(T("c.channels")) + '</h3></div><div class="a-dn">' + donut(S.chans.map(function (c, i) { return { v: ch[c] || 0, c: CHC[i % 8], l: T("channels." + c) }; })) +
      '<ul>' + S.chans.map(function (c, i) { return '<li><i style="background:' + CHC[i % 8] + '"></i>' + esc(T("channels." + c)) + "<b>" + nf(cht ? (ch[c] || 0) / cht * 100 : 0, 0) + "%</b></li>"; }).join("") + "</ul></div>" +
      '<button type="button" class="a-btn ghost" data-act="ai-weekly">' + ic("spark") + esc(T("b.weekly")) + '</button><p class="a-read sm" id="aRead">' + esc(S.read) + "</p></section>" +
      '<section class="a-card"><div class="a-ch"><h3>' + esc(T("c.stream")) + '</h3><span class="a-tag">' + esc(T("sim")) + '</span></div><ul class="a-stream">' + posts + "</ul></section></div>";
  }
  function vAlign() {
    var cs = S.camps.filter(function (c) { return !c.done || S.day - c.end < 21; }).sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0) || a.launch - b.launch; });
    return '<p class="a-fx a-fxt">' + esc(T("f.risk")) + "</p>" + cs.map(function (c) {
      var rk = risk(c), dl = c.launch + c.sim - S.day, lvl = rk.score >= 75 ? "crit" : rk.score >= 55 ? "high" : rk.score >= 35 ? "mid" : "low";
      var chain = STAGES.map(function (st, i) {
        var stt = c.done || i < c.stage ? "done" : i === c.stage ? (S.day < c.start ? "wait" : c.late >= 2 ? "late" : "doing") : "next";
        if (i === 4 && c.stage === 4) stt = c.live > 0 ? "live" : "done";
        return '<li class="' + stt + '"><b>' + esc(T("st." + st)) + "</b><small>" + esc(T("role." + SOWN[st])) + "</small>" + (i === c.stage && c.stage < 4 && S.day >= c.start ? '<i style="--p:' + Math.round(c.prog * 100) + '%"></i>' : "") + "</li>";
      }).join("");
      return '<section class="a-card a-camp ' + lvl + '"><div class="a-ch"><div><h3>' + esc(c.name) + "</h3><small>" + esc(T("chn." + c.ch)) + " · " + esc(c.done ? T("camp.done") : c.stage === 4 ? T("camp.live", { d: c.live }) : dl >= 0 ? T("camp.in", { d: dl }) : T("camp.over")) + "</small></div>" +
        '<div class="a-score">' + gauge(rk.score) + "<b>" + rk.score + "</b><span>" + esc(T("lvl." + lvl)) + "</span></div></div>" +
        '<ol class="a-chain">' + chain + "</ol>" +
        (c.misalign && !c.done ? '<div class="a-mis"><b>' + esc(T("mis.t")) + "</b> " + esc(T("mis.d", { a: T("role.trade"), b: T("role.juridico") })) + '<button type="button" class="a-btn sm" data-act="align" data-id="' + c.id + '">' + esc(T("mis.b")) + "</button></div>" : "") +
        (c.stage < 4 && !c.done ? '<div class="a-sim-r"><label>' + esc(T("simdelay")) + ' <b data-o="' + c.id + '">' + (c.sim > 0 ? "+" : "") + c.sim + " " + esc(T("days")) + '</b></label><input type="range" min="-5" max="10" step="1" value="' + c.sim + '" data-delay="' + c.id + '"></div>' : "") +
        (c.stage >= 4 || c.done ? "" : '<div class="a-parts"><span>' + esc(T("p.a")) + " <b>" + nf(rk.a) + "</b> × 0,40</span><span>" + esc(T("p.c")) + " <b>" + nf(rk.c) + "</b> × 0,35</span><span>" + esc(T("p.p")) + " <b>" + nf(rk.p) + "</b> × 0,25</span></div>") + "</section>";
    }).join("") + '<section class="a-card"><div class="a-ch"><h3>' + esc(T("c.decisions")) + '</h3></div><ul class="a-feed">' + (S.decisions.length ? S.decisions.slice(0, 10).map(function (x) { return "<li class=\"dec\"><span>" + esc(T("dshort", { d: x.d - (S.day0 || 0) })) + "</span>" + esc(T("ev." + x.ev)) + " → " + esc(T("dec." + x.ev + "." + x.opt)) + (x.cost ? " · " + money(x.cost) : "") + "</li>"; }).join("") : '<li class="empty">' + esc(T("none.dec")) + "</li>") + "</ul></section>";
  }
  function vTrust(k) {
    var rows = S.recs.filter(function (x) { return x.status !== "dropped"; }).slice(0, 12).map(function (x) {
      var pr = rnd(x.imp / x.effort * 10, 0), st = x.status;
      return '<li class="a-rec ' + st + '"><div class="a-rt"><p>' + esc(recText(x)) + '</p><div class="a-seal"><span>' + esc(T("src." + x.src)) + "</span><span>" + esc(T("dshort", { d: x.day - (S.day0 || 0) })) + "</span><span>" + esc(T("why." + x.src)) + "</span></div>" +
        '<div class="a-ie"><span>' + esc(T("imp")) + " <b>" + x.imp + "/5</b></span><span>" + esc(T("eff")) + " <b>" + x.effort + "/5</b></span><span>" + esc(T("prio")) + " <b>" + pr + "</b></span><span>" + esc(T("est")) + " <b>" + esc(recEst(x)) + "</b></span>" +
        (st === "done" ? "<span>" + esc(T("real")) + ' <b class="' + (x.hit ? "good" : "bad") + '">' + esc(recAct(x)) + "</b></span>" : "") + "</div>" +
        (x.cm ? '<p class="a-cm">' + esc(x.cm) + "</p>" : "") + "</div>" +
        '<div class="a-ra">' + (st === "open" ? '<button type="button" class="a-btn sm" data-act="impl" data-id="' + x.id + '">' + esc(T("b.impl")) + '</button><button type="button" class="a-btn sm ghost" data-act="drop" data-id="' + x.id + '">' + esc(T("b.drop")) + "</button>" :
          st === "doing" ? '<span class="a-st doing">' + esc(T("st.doing", { d: 7 - (S.day - x.at) })) + "</span>" : '<span class="a-st ' + (x.hit ? "hit" : "miss") + '">' + esc(T(x.hit ? "hit" : "miss")) + "</span>") +
        '<button type="button" class="a-btn sm ghost" data-act="committee" data-id="' + x.id + '">' + ic("spark") + esc(T("b.committee")) + "</button></div></li>";
    }).join("");
    var srcs = Object.keys(SRC_REL).map(function (s) { var h = S.hits[s] || { hit: 0, miss: 0 }, n = h.hit + h.miss, v = n ? h.hit / n * 100 : 0; return '<div class="a-src"><span>' + esc(T("src." + s)) + '</span><div class="a-bar"><i style="width:' + v + '%"></i></div><b>' + (n ? nf(v, 0) + "%" : "—") + "</b><small>" + n + "</small></div>"; }).join("");
    return kpis(k) + '<div class="a-g2"><section class="a-card a-wide"><div class="a-ch"><h3>' + esc(T("c.queue")) + '</h3><span class="a-tag">' + esc(T("sim")) + '</span></div><ul class="a-recs">' + (rows || '<li class="empty">' + esc(T("none.rec")) + "</li>") + '</ul><p class="a-fx">' + esc(T("f.prio")) + "</p></section>" +
      '<section class="a-card"><div class="a-ch"><h3>' + esc(T("c.sources")) + "</h3></div>" + srcs + '<p class="a-fx">' + esc(T("f.hit")) + "</p></section></div>";
  }
  function vTeam(k) {
    var cards = S.team.map(function (m) {
      var st = m.off ? "off" : m.mood < 35 ? "red" : m.mood < 60 ? "amber" : "green";
      return '<section class="a-card a-mem ' + st + '"><div class="a-mh"><span class="a-pa" style="--h:' + (hash(m.name) % 360) + '">' + esc(m.name.slice(0, 1)) + '<i class="a-gem"></i></span><div><b>' + esc(m.name) + "</b><small>" + esc(T("role." + m.role)) + "</small></div></div>" +
        '<div class="a-meter"><span>' + esc(T("m.energy")) + '</span><div class="a-bar e"><i style="width:' + nf(m.mood) + '%"></i></div><b>' + nf(m.mood) + '</b></div><div class="a-meter"><span>' + esc(T("m.load")) + '</span><div class="a-bar l"><i style="width:' + clamp(m.load, 0, 100) + '%"></i></div><b>' + nf(m.load) + "%</b></div>" +
        '<p class="a-task">' + esc(m.off ? T("m.offd", { d: m.off }) : m.task || "") + "</p>" +
        '<div class="a-ma"><button type="button" class="a-btn sm ghost" data-act="off" data-id="' + m.id + '"' + (m.off ? " disabled" : "") + ">" + esc(T("b.off")) + '</button><button type="button" class="a-btn sm ghost" data-act="relief" data-id="' + m.id + '"' + (m.off ? " disabled" : "") + ">" + esc(T("b.relief")) + "</button></div></section>";
    }).join("");
    return kpis(k) + '<div class="a-tbar"><p>' + esc(T("team.d")) + '</p><button type="button" class="a-btn" data-act="freela"' + (S.freela > 0 ? " disabled" : "") + ">" + esc(S.freela > 0 ? T("freela.on", { d: S.freela }) : T("b.freela", { v: money(S.budget0 * 0.004 * 10) })) + '</button></div><div class="a-team">' + cards + "</div>";
  }

  /* ---------- janelas: eventos e decisões */
  function modal(html, cls) { closeModal(); var m = D.createElement("div"); m.className = "a-modal " + (cls || ""); m.innerHTML = '<div class="a-mb">' + html + "</div>"; root.appendChild(m); requestAnimationFrame(function () { m.classList.add("on"); }); return m; }
  function closeModal() { var m = $(".a-modal", root); if (m) m.remove(); }
  function eventsPicker() {
    pause();
    modal('<div class="a-mh2"><h3>' + esc(T("ev.pick")) + '</h3><button type="button" class="a-ic" data-act="mclose">' + ic("x") + '</button></div><p class="a-md">' + esc(T("ev.pickd")) + '</p><div class="a-evs">' +
      Object.keys(EV).map(function (id) { return '<button type="button" data-act="fire" data-v="' + id + '" class="' + (id === "elogio" ? "pos" : "") + '"><b>' + esc(T("ev." + id)) + "</b><span>" + esc(T("evd." + id)) + "</span></button>"; }).join("") +
      '</div><label class="a-auto"><input type="checkbox" data-act="auto"' + (S.autoEv ? " checked" : "") + "> " + esc(T("ev.auto")) + "</label>");
  }
  function decision() {
    var p = S.pending; if (!p) return;
    var id = p.ev.id;
    var m = modal('<p class="a-k">' + esc(T("dec.k")) + '</p><h3>' + esc(T("ev." + id)) + '</h3><p class="a-md">' + esc(T("evx." + id, { c: S.co.name, x: p.ev.cat ? T("catx." + p.ev.cat) : "" })) + '</p><div class="a-opts">' +
      DEC[id].map(function (o) { var cst = S.budget0 * o.cost; return '<button type="button" data-act="choose" data-v="' + o.id + '"><b>' + esc(T("dec." + id + "." + o.id)) + "</b><span>" + esc(T("dech." + id + "." + o.id)) + "</span><em>" + (cst > 0 ? "− " + money(cst) : cst < 0 ? "+ " + money(-cst) : esc(T("free"))) + "</em></button>"; }).join("") +
      '</div><div class="a-copilot"><button type="button" class="a-btn ghost sm" data-act="ai-crisis">' + ic("spark") + esc(T("b.copilot")) + '</button><p id="aCop"></p></div>', "dec");
    m.querySelector(".a-mb").classList.add("shake");
  }

  /* ---------- IA: só escreve, nunca calcula */
  function ai(kind, data, fb, cb) {
    if (!API) { cb(fb(), false); return; }
    fetch(API + "/ant/write", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: lang(), kind: kind, company: S.co.name, data: data }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok || !j.text) throw 0; cb(j.text, true); }).catch(function () { cb(fb(), false); });
  }
  function weeklyData() {
    var k = kpi(), h = S.hist.slice(-7), last = {}; h.forEach(function (x) { Object.keys(x.byCat).forEach(function (c) { last[c] = (last[c] || 0) + x.byCat[c]; }); });
    var top = S.cats.slice().sort(function (a, b) { return (last[b] || 0) - (last[a] || 0); })[0];
    return { detraction_index_7d: rnd(k.idx, 1), change_vs_previous_week_pts: rnd(k.dIdx, 1), positive_share_pct: rnd(k.pos, 0), mentions_per_day: Math.round(k.vol), top_root_cause: T("cat." + top), highest_campaign_risk: k.risk, team_energy: Math.round(k.mood), recommendation_hit_rate_pct: k.hit == null ? null : Math.round(k.hit), active_events: S.events.filter(function (e) { return !e.over; }).map(function (e) { return T("ev." + e.id); }), goal: T("goal." + S.co.goal) };
  }

  /* ---------- cliques */
  function onClick(e) {
    var b = e.target.closest("[data-act],[data-view],[data-speed],[data-set]"); if (!b || !root.contains(b)) return;
    if (b.hasAttribute("data-view")) { view = b.getAttribute("data-view"); render(); $(".a-body", root).scrollTop = 0; return; }
    if (b.hasAttribute("data-speed")) { setSpeed(+b.getAttribute("data-speed")); return; }
    if (b.hasAttribute("data-set")) {
      var key = b.getAttribute("data-set"), v = b.getAttribute("data-v");
      if (b.hasAttribute("data-multi")) { var a = F[key], i = a.indexOf(v); if (i > -1) a.splice(i, 1); else a.push(v); b.classList.toggle("on"); }
      else { F[key] = v; $$('[data-set="' + key + '"]', root).forEach(function (x) { x.classList.toggle("on", x === b); }); }
      return;
    }
    var act = b.getAttribute("data-act"), id = b.getAttribute("data-id");
    if (act === "close") close();
    else if (act === "reset") { pause(); store("ant-co", null); S = null; setup(); }
    else if (act === "preset") { var p = b.getAttribute("data-v"); F = { name: T("pre." + p + ".n"), sector: p, size: p === "bank" ? "l" : "m", channels: p === "bank" ? ["instagram", "x", "reclame", "reviews", "sac"] : p === "delivery" ? ["instagram", "tiktok", "x", "reclame", "reviews"] : ["instagram", "tiktok", "youtube", "sac"], goal: p === "delivery" ? "reputation" : p === "food" ? "launch" : "crisis", situation: T("pre." + p + ".d"), mentions: "", negPct: "", team: "", report: "", file: "" }; setup(); }
    else if (act === "events") eventsPicker();
    else if (act === "mclose") { closeModal(); play(); }
    else if (act === "fire") { closeModal(); fire(b.getAttribute("data-v"), false); }
    else if (act === "auto") { S.autoEv = b.checked; }
    else if (act === "choose") choose(b.getAttribute("data-v"));
    else if (act === "impl") implement(id);
    else if (act === "drop") drop(id);
    else if (act === "align") { var c = S.camps.filter(function (x) { return x.id === id; })[0]; if (c) { c.misalign = false; c.sim = Math.max(0, c.sim - 1); S.team.forEach(function (m) { if (m.role === "head") m.extra = (m.extra || 0) + 6; }); note("aligned", { c: c.name }, "dec"); render(); } }
    else if (act === "off") { var m = S.team.filter(function (x) { return x.id === id; })[0]; if (m) { m.off = 2; var others = S.team.filter(function (x) { return x !== m && !x.off; }); others.forEach(function (x) { x.extra = (x.extra || 0) + m.load / Math.max(1, others.length) * 0.5; }); note("off", { n: m.name }, "dec"); render(); } }
    else if (act === "relief") { var m2 = S.team.filter(function (x) { return x.id === id; })[0]; if (m2) { var low = S.team.filter(function (x) { return x !== m2 && !x.off; }).sort(function (a, c) { return a.load - c.load; })[0]; if (low) { m2.extra = (m2.extra || 0) - 16; low.extra = (low.extra || 0) + 12; note("relief", { a: m2.name, b: low.name }, "dec"); render(); } } }
    else if (act === "freela") { S.freela = 10; note("freela", {}, "dec"); render(); }
    else if (act === "ai-weekly") {
      b.disabled = true; b.classList.add("busy");
      ai("weekly", weeklyData(), function () { var w = weeklyData(); return T("weekly.tpl", { i: nf(w.detraction_index_7d, 1), d: (w.change_vs_previous_week_pts > 0 ? "+" : "") + nf(w.change_vs_previous_week_pts, 1), c: w.top_root_cause.toLowerCase(), r: w.highest_campaign_risk, e: w.team_energy }); },
        function (t, on) { S.read = t; S.cal.ai = on; var el = $("#aRead", root); if (el) { el.textContent = t; el.classList.add("fresh"); } b.disabled = false; b.classList.remove("busy"); var tg = b.parentNode.querySelector(".a-tag"); if (tg) tg.outerHTML = aiTag(on); });
    }
    else if (act === "committee") {
      var x = S.recs.filter(function (r) { return r.id === id; })[0]; if (!x) return; b.disabled = true; b.classList.add("busy");
      ai("committee", { recommendation: recText(x), source: T("src." + x.src), source_reason: T("why." + x.src), impact_1_to_5: x.imp, effort_1_to_5: x.effort, estimated_effect: recEst(x), status: x.status, real_effect: x.actual != null ? recAct(x) : null },
        function () { return T("cm.tpl", { r: recText(x), s: T("src." + x.src).toLowerCase(), e: recEst(x), i: x.imp, f: x.effort }); },
        function (t) { x.cm = t; render(); });
    }
    else if (act === "ai-crisis") {
      var p = S.pending; if (!p) return; b.disabled = true; b.classList.add("busy");
      var k = kpi(), opts = DEC[p.ev.id].map(function (o) { return { id: o.id, label: T("dec." + p.ev.id + "." + o.id), tradeoff: T("dech." + p.ev.id + "." + o.id), cost_brl: Math.round(S.budget0 * o.cost) }; });
      ai("crisis", { event: T("ev." + p.ev.id), detraction_index_7d: rnd(k.idx, 1), team_energy: Math.round(k.mood), team_load_pct: Math.round(k.load), budget_left_brl: Math.round(S.budget), goal: T("goal." + S.co.goal), options: opts },
        function () { var best = DEC[p.ev.id].slice().sort(function (a, c) { return score(c) - score(a); })[0]; function score(o) { return (1 - (o.negMul || 1)) * 3 + ((o.posMul || 1) - 1) * 2 + (-(o.delay || 0)) * 0.3 - o.cost * 6 - (o.load || 0) / 40 * (k.mood < 45 ? 2 : 1); } return T("cop.tpl", { o: T("dec." + p.ev.id + "." + best.id) }); },
        function (t) { var el = $("#aCop", root); if (el) el.textContent = t; b.disabled = false; b.classList.remove("busy"); });
    }
  }
  D.addEventListener("input", function (e) {
    var t = e.target; if (!t.hasAttribute || !t.hasAttribute("data-delay") || !S) return;
    var c = S.camps.filter(function (x) { return x.id === t.getAttribute("data-delay"); })[0]; if (!c) return;
    c.sim = +t.value; var rk = risk(c), card = t.closest(".a-camp");
    $("[data-o]", card).textContent = (c.sim > 0 ? "+" : "") + c.sim + " " + T("days");
    card.querySelector(".a-score").innerHTML = gauge(rk.score) + "<b>" + rk.score + "</b><span>" + esc(T("lvl." + (rk.score >= 75 ? "crit" : rk.score >= 55 ? "high" : rk.score >= 35 ? "mid" : "low"))) + "</span>";
    card.querySelector(".a-parts").innerHTML = "<span>" + esc(T("p.a")) + " <b>" + nf(rk.a) + "</b> × 0,40</span><span>" + esc(T("p.c")) + " <b>" + nf(rk.c) + "</b> × 0,35</span><span>" + esc(T("p.p")) + " <b>" + nf(rk.p) + "</b> × 0,25</span>";
  });

  W.__ANT = { open: open };
})();
