// Abertura: um funil de dados em 3D. Pontos soltos (dados de clientes) descem, giram em anéis (segmentos)
// e saem em colunas (decisões). Só desenho: a página é lida inteira sem este arquivo.
(() => {
  "use strict";
  const tela = document.querySelector("[data-martech]");
  if (!tela || !tela.getContext) return;
  const ctx = tela.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");

  const COLUNAS = 6;
  const ANEIS = 7;
  const azul = [93, 123, 255];
  const lima = [212, 245, 90];
  let pontos = [];
  let largura = 0, altura = 0, escala = 1, centroX = 0, centroY = 0;
  let giro = 0, base = 0, desvio = 0, alvoDesvio = 0, inclinacao = 0.36, alvoInclinacao = 0.36;
  let visivel = true, quadro = 0, antes = 0, tempo = 0;

  const entre = (a, b, t) => a + (b - a) * t;
  const suave = (t) => t * t * (3 - 2 * t);
  const sorte = (semente) => { const x = Math.sin(semente * 127.1) * 43758.5453; return x - Math.floor(x); };

  function criar(total) {
    pontos = Array.from({ length: total }, (_, i) => ({
      fase: sorte(i + 1),
      angulo: sorte(i + 7) * Math.PI * 2,
      raio: 0.55 + sorte(i + 13) * 0.45,
      ruido: sorte(i + 19) - 0.5,
      coluna: Math.floor(sorte(i + 29) * COLUNAS),
      tom: sorte(i + 37),
    }));
  }

  // Posição de um ponto no ciclo (0 a 1): nuvem, funil e colunas.
  function posicao(p, t) {
    const s = (p.fase + t) % 1;
    if (s < 0.3) {
      const k = s / 0.3;
      const a = p.angulo + t * 1.2;
      const r = entre(1.35, 1, suave(k)) * p.raio + p.ruido * 0.25;
      return [Math.cos(a) * r, entre(-1.3, -0.62, k) + p.ruido * 0.3 * (1 - k), Math.sin(a) * r, 0];
    }
    if (s < 0.74) {
      const k = (s - 0.3) / 0.44;
      const nivel = Math.round(k * (ANEIS - 1)) / (ANEIS - 1);
      const y = entre(-0.62, 0.42, entre(k, nivel, 0.55));
      const r = entre(1, 0.16, suave(k)) * (0.82 + p.raio * 0.18);
      const a = p.angulo + k * 9 + t * 2.4;
      return [Math.cos(a) * r, y, Math.sin(a) * r, 1];
    }
    const k = (s - 0.74) / 0.26;
    const x = (p.coluna - (COLUNAS - 1) / 2) * 0.26;
    const destino = [x, entre(0.5, 1.28, k), (p.ruido) * 0.1];
    const saida = suave(Math.min(1, k * 3.2));
    const a = p.angulo + t * 2.4;
    return [entre(Math.cos(a) * 0.16, destino[0], saida), destino[1], entre(Math.sin(a) * 0.16, destino[2], saida), 2];
  }

  function projetar(x, y, z) {
    const cg = Math.cos(giro), sg = Math.sin(giro);
    const ci = Math.cos(inclinacao), si = Math.sin(inclinacao);
    const x1 = x * cg - z * sg;
    const z1 = x * sg + z * cg;
    const y1 = y * ci - z1 * si;
    const z2 = y * si + z1 * ci;
    const f = 3.4 / (3.4 + z2);
    return [centroX + x1 * f * escala, centroY + y1 * f * escala, f, z2];
  }

  function anel(y, r, opacidade) {
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const [sx, sy] = projetar(Math.cos(a) * r, y, Math.sin(a) * r);
      i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy);
    }
    ctx.strokeStyle = `rgba(255,255,255,${opacidade})`;
    ctx.stroke();
  }

  function desenhar(t) {
    ctx.clearRect(0, 0, largura, altura);
    ctx.lineWidth = 1;
    for (let i = 0; i < ANEIS; i++) {
      const k = i / (ANEIS - 1);
      anel(entre(-0.62, 0.42, k), entre(1, 0.16, suave(k)) * 0.98, 0.05 + k * 0.05);
    }
    for (let c = 0; c < COLUNAS; c++) {
      const x = (c - (COLUNAS - 1) / 2) * 0.26;
      const [ax, ay] = projetar(x, 0.5, 0);
      const [bx, by] = projetar(x, 1.3, 0);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.stroke();
    }

    const lista = pontos.map((p) => {
      const [x, y, z, etapa] = posicao(p, t);
      const [sx, sy, f, fundo] = projetar(x, y, z);
      return { sx, sy, f, fundo, etapa, tom: p.tom };
    }).sort((a, b) => b.fundo - a.fundo);

    for (const q of lista) {
      const luz = Math.min(1, Math.max(0.18, (q.f - 0.62) * 1.9));
      let cor = [236, 240, 248];
      if (q.etapa === 1 && q.tom > 0.72) cor = azul;
      if (q.etapa === 2) cor = q.tom > 0.55 ? azul : q.tom > 0.4 ? lima : cor;
      const tamanho = (q.etapa === 2 ? 2.2 : 1.7) * q.f * Math.max(1, escala / 260);
      ctx.fillStyle = `rgba(${cor[0]},${cor[1]},${cor[2]},${luz})`;
      ctx.fillRect(q.sx - tamanho / 2, q.sy - tamanho / 2, tamanho, tamanho);
    }
  }

  function medir() {
    const caixa = tela.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    largura = caixa.width; altura = caixa.height;
    tela.width = Math.round(largura * dpr); tela.height = Math.round(altura * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    escala = Math.min(largura * 0.52, altura * 0.36);
    centroX = largura * (largura < 560 ? 0.62 : 0.54); centroY = altura * 0.47;
    const total = largura < 560 ? 720 : 1400;
    if (pontos.length !== total) criar(total);
    if (quieto.matches || !quadro) desenhar(tempo);
  }

  function passo(agora) {
    quadro = 0;
    if (!visivel || quieto.matches) return;
    const dt = Math.min(64, agora - (antes || agora));
    antes = agora;
    tempo = (tempo + dt / 26000) % 1;
    base += dt * 0.00006;
    desvio += (alvoDesvio - desvio) * 0.04;
    giro = base + desvio;
    inclinacao += (alvoInclinacao - inclinacao) * 0.04;
    desenhar(tempo);
    quadro = requestAnimationFrame(passo);
  }
  const seguir = () => { if (!quadro && visivel && !quieto.matches) { antes = 0; quadro = requestAnimationFrame(passo); } };

  const abertura = tela.closest(".abertura") || tela;
  abertura.addEventListener("pointermove", (evento) => {
    const caixa = abertura.getBoundingClientRect();
    alvoDesvio = ((evento.clientX - caixa.left) / caixa.width - 0.5) * 0.5;
    alvoInclinacao = 0.36 + ((evento.clientY - caixa.top) / caixa.height - 0.5) * 0.3;
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([item]) => { visivel = item.isIntersecting; seguir(); }).observe(tela);
  }
  document.addEventListener("visibilitychange", () => { visivel = !document.hidden; seguir(); });
  quieto.addEventListener?.("change", () => { medir(); seguir(); });
  if ("ResizeObserver" in window) new ResizeObserver(medir).observe(tela);
  else window.addEventListener("resize", medir);

  tempo = 0.42;
  medir();
  desenhar(tempo);
  seguir();
})();
