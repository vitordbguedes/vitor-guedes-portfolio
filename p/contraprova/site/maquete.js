// @ts-check
import { dataCurta, valor } from '../motor/texto.js';
import { FATORES, nome } from '../motor/nomes.js';

/**
 * Maquete do topo: a entrega fora do prazo por estado e semana, em blocos de degraus de 5 pontos,
 * sobre uma prancha vista de cima ou de lado. Em cada caso firme do motor, o salto investigado
 * sai da coluna da semana como uma camada própria e se abre na parte de cada fator.
 *
 * Canvas 2D com projeção oblíqua: a prancha gira em torno do eixo vertical e achata, e a altura
 * sobe na tela. Como todos os blocos têm a mesma planta, desenhar de trás para a frente e da
 * esquerda para a direita já resolve quem cobre quem.
 *
 * @typedef {import('./maquete-dados.js').Maquete} Maquete
 * @typedef {import('./maquete-dados.js').Parada} Parada
 * @typedef {'pt'|'en'|'es'} Idioma
 * @typedef {[number, number, number]} Cor
 * @typedef {{ tilt: number, lift: number, split: number, giro: number, incl: number }} Pose
 * @typedef {{ x: number, y: number }} Ponto
 */

/** Profundidade de uma fileira de estado e a folga entre fileiras, em semanas. */
const FILEIRA = 2.6;
const FOLGA = 0.6;
/** Quantas semanas de altura vale a taxa 1 (100%). */
const ALTURA = 24;
/** Um degrau a cada 5 pontos percentuais. */
const DEGRAU = 0.05;
const DEGRAUS = 10;
/** Margem da prancha em volta dos blocos. */
const MARGEM = { esquerda: 1, direita: 1, fundo: 1, frente: 1.6 };
const ESPESSURA = 0.9;
const GIRO = (24 * Math.PI) / 180;
const ACHATA = 0.56;
/** A camada flutua este tanto acima dos blocos em volta da coluna, e as fatias se afastam este tanto. */
const VOO = 0.04;
const FRESTA = 0.012;
/** Luz da frente à esquerda: a face da frente clareia, a da direita escurece. */
const SOMBRA = { frente: -0.06, direita: -0.3 };
const RESPIRO = { topo: 34, base: 26, esquerda: 26, direita: 10 };
/** Abaixo desta largura as etiquetas dos fatores ficam só na legenda, para não cobrir o relevo. */
const ESTREITO = 560;
const FONTE = "'Helvetica Neue', Arial, sans-serif";

/** Linha do tempo do passeio, em segundos. */
const TEMPO = { inclina: 2.8, pausa: 0.9, sobe: 2.2, abre: 1.1, fica: 6.5, desce: 1.5, planta: 2.6, olha: 2.2 };
const MESES = {
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};
const DIA_ZERO = Date.UTC(2017, 0, 2);

const mix = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ t) => a + (b - a) * t;
const prender = (/** @type {number} */ x) => Math.min(1, Math.max(0, x));
const suave = (/** @type {number} */ t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * @param {{ figura: HTMLElement, dados: Maquete, textos: (l: Idioma) => Record<string, string>, idioma: Idioma }} opcoes
 */
export function criarMaquete({ figura, dados, textos, idioma }) {
  const palco = /** @type {HTMLElement} */ (figura.querySelector('.maquete-palco'));
  const tela = /** @type {HTMLCanvasElement} */ (figura.querySelector('canvas'));
  const principal = /** @type {CanvasRenderingContext2D} */ (tela.getContext('2d'));
  // O relevo só muda quando a câmera muda: fica pronto numa tela de fundo e a camada passa por cima.
  const fundo = document.createElement('canvas');
  const fundoCtx = /** @type {CanvasRenderingContext2D} */ (fundo.getContext('2d'));
  let ctx = principal;
  let chaveFundo = '';
  const botoes = /** @type {HTMLElement} */ (figura.querySelector('.maquete-paradas'));
  const frase = /** @type {HTMLElement} */ (figura.querySelector('.maquete-parada'));
  const legenda = /** @type {HTMLElement} */ (figura.querySelector('.maquete-legenda'));
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const escuro = matchMedia('(prefers-color-scheme: dark)');

  const semanas = dados.ate - dados.de + 1;
  const fileiras = dados.estados.length;
  const prancha = { x0: -MARGEM.esquerda, x1: semanas + MARGEM.direita, y0: -MARGEM.fundo, y1: fileiras * FILEIRA + MARGEM.frente };
  const centro = { x: (prancha.x0 + prancha.x1) / 2, y: (prancha.y0 + prancha.y1) / 2 };
  const camadas = dados.paradas.map((p) => {
    const salto = Math.max(0, p.agora - p.antes);
    const positivas = p.fatores.filter((f) => f.fracao > 0);
    const i = p.semana - dados.de;
    const vizinhos = p.estados.flatMap((j) => dados.taxa[j].slice(Math.max(0, i - 1), i + 2).map((v) => v ?? 0));
    return { salto, voo: Math.max(...vizinhos) + VOO, altura: salto * positivas.reduce((s, f) => s + f.fracao, 0) + FRESTA * positivas.length };
  });
  /** Pontos que a câmera precisa enquadrar: a prancha, o topo dos blocos e a camada no alto. */
  const contorno = [
    ...[[prancha.x0, prancha.y0], [prancha.x1, prancha.y0], [prancha.x1, prancha.y1], [prancha.x0, prancha.y1]].map(([x, y]) => ({ x, y, z: 0 })),
    ...dados.taxa.flatMap((linha, j) => linha.flatMap((r, i) => (r ? [{ x: i, y: j * FILEIRA, z: r }, { x: i + 1, y: (j + 1) * FILEIRA, z: r }] : []))),
    ...dados.paradas.flatMap((p, k) => p.estados.flatMap((j) => [0, 1].map((d) => ({ x: p.semana - dados.de + d, y: (j + d) * FILEIRA, z: camadas[k].voo + camadas[k].altura })))),
  ];
  const seq = linhaDoTempo(dados.paradas.length);

  let lang = idioma;
  /** @type {ReturnType<typeof lerCores> | null} */
  let cores = null;
  /** @type {Pose} */
  const pose = { tilt: 0, lift: 0, split: 0, giro: 0, incl: 0 };
  let parada = Math.max(0, dados.paradas.length - 1);
  /** @type {number | null} */
  let fixa = null;
  let relogio = 0;
  let ultimo = 0;
  let quadro = 0;
  let visivel = true;
  const mira = { giro: 0, incl: 0 };
  let pintado = '';

  // --- textos -------------------------------------------------------------------------------
  function escrever() {
    const c = textos(lang);
    tela.setAttribute('aria-label', c.maqAria);
    botoes.setAttribute('aria-label', c.maqParadas);
    const de = dataCurta(dados.de * 7, lang), ate = dataCurta(dados.ate * 7 + 6, lang);
    legenda.textContent = c.maqLegenda.replace('{de}', de).replace('{ate}', ate).replace('{estados}', juntar(dados.estados, c.e));
    botoes.innerHTML = dados.paradas.map((p, k) => `<button type="button" data-parada="${k}" aria-pressed="${fixa === k}">${c.maqBotao.replace('{semana}', dataCurta(p.semana * 7, lang))}</button>`).join('');
    frase.innerHTML = dados.paradas.map((p, k) => `<span data-parada="${k}"${k === parada ? '' : ' aria-hidden="true"'}>${fraseDa(p, c)}</span>`).join('');
  }

  /** @param {Parada} p @param {Record<string, string>} c */
  function fraseDa(p, c) {
    const fatores = p.fatores.filter((f) => Math.abs(f.fracao) >= 0.005)
      .map((f) => `<i class="maq-cor maq-cor-${f.nome}${f.fracao < 0 ? ' maq-vazado' : ''}"></i>\u2060${nome(FATORES[f.nome], lang)} ${porcento(f.fracao)}`).join(', ');
    return `<strong>${p.titulo[lang]}.</strong> ${c.maqParada
      .replace('{semana}', dataCurta(p.semana * 7, lang))
      .replace('{onde}', p.onde ? c.maqEm.replace('{onde}', p.onde[lang]) : c.maqPais)
      .replace('{agora}', valor('atraso', p.agora, lang))
      .replace('{antes}', valor('atraso', p.antes, lang))
      .replace('{fatores}', fatores)
      .replace('{firmeza}', c[p.firmeza] ?? p.firmeza)}`;
  }

  /** @param {number} f */
  const porcento = (f) => `${f < 0 ? '−' : ''}${Math.round(Math.abs(f) * 100)}%`;

  function marcarParada() {
    frase.querySelectorAll('[data-parada]').forEach((el) => {
      const k = Number(el.getAttribute('data-parada'));
      if (k === parada) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', 'true');
    });
    botoes.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.parada) === fixa)));
  }

  // --- movimento ------------------------------------------------------------------------------
  /** Onde a linha do tempo manda estar. @param {number} t @returns {Pose & { parada: number }} */
  function passeio(t) {
    const r = ((t % seq.total) + seq.total) % seq.total;
    const passo = seq.passos.find((x) => r >= x.de && r < x.ate) ?? seq.passos[seq.passos.length - 1];
    const u = suave(prender((r - passo.de) / (passo.ate - passo.de)));
    const alvo = { tilt: 1, lift: 0, split: 0, giro: 0, incl: 0, parada: passo.parada ?? parada };
    if (passo.tipo === 'inclina') alvo.tilt = u;
    else if (passo.tipo === 'planta') alvo.tilt = 1 - u;
    else if (passo.tipo === 'olha') alvo.tilt = 0;
    else if (passo.tipo === 'sobe') alvo.lift = u;
    else if (passo.tipo === 'abre') Object.assign(alvo, { lift: 1, split: u });
    else if (passo.tipo === 'fica') Object.assign(alvo, { lift: 1, split: 1 });
    else if (passo.tipo === 'desce') Object.assign(alvo, { lift: 1 - u, split: 1 - prender(u * 2) });
    return alvo;
  }

  function alvoAgora() {
    if (reduzir.matches) return { tilt: 1, lift: 1, split: 1, giro: 0, incl: 0, parada: fixa ?? Math.max(0, dados.paradas.length - 1) };
    if (fixa === null) return passeio(relogio);
    return { tilt: 1, lift: 1, split: pose.lift > 0.85 ? 1 : 0, giro: 0, incl: 0, parada: fixa };
  }

  /** @param {number} dt segundos desde o quadro anterior */
  function avancar(dt) {
    const alvo = alvoAgora();
    if (reduzir.matches) {
      Object.assign(pose, { tilt: alvo.tilt, lift: alvo.lift, split: alvo.split, giro: 0, incl: 0 });
      if (parada !== alvo.parada) { parada = alvo.parada; marcarParada(); }
      return;
    }
    if (alvo.parada !== parada) {
      alvo.lift = 0;
      alvo.split = 0;
      if (pose.lift < 0.01) { parada = alvo.parada; marcarParada(); }
    }
    const k = 1 - Math.exp(-dt / (fixa === null || alvo.parada !== parada ? 0.25 : 0.45));
    const kMao = 1 - Math.exp(-dt / 0.6);
    pose.tilt = mix(pose.tilt, alvo.tilt, k);
    pose.lift = mix(pose.lift, alvo.lift, k);
    pose.split = mix(pose.split, alvo.split, k);
    pose.giro = mix(pose.giro, mira.giro, kMao);
    pose.incl = mix(pose.incl, mira.incl, kMao);
  }

  const deveRodar = () => visivel && !document.hidden && !reduzir.matches;

  /** @param {number} agora */
  function rodar(agora) {
    quadro = 0;
    const dt = ultimo ? Math.min(0.1, (agora - ultimo) / 1000) : 0;
    ultimo = agora;
    if (fixa === null) relogio += dt;
    avancar(dt);
    pintar();
    if (deveRodar()) quadro = requestAnimationFrame(rodar);
    else ultimo = 0;
  }

  function acordar() {
    if (reduzir.matches) { avancar(0); pintar(); return; }
    if (!quadro && deveRodar()) quadro = requestAnimationFrame(rodar);
  }

  // --- desenho --------------------------------------------------------------------------------
  function pintar(forcar = false) {
    const largura = palco.clientWidth, altura = palco.clientHeight;
    if (!largura || !altura) return;
    const chave = [largura, altura, pose.tilt, pose.lift, pose.split, pose.giro, pose.incl].map((v) => v.toFixed(4)).join() + parada + lang;
    if (!forcar && chave === pintado) return;
    pintado = chave;
    cores ??= lerCores(figura);
    const densidade = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(largura * densidade), ph = Math.round(altura * densidade);
    if (tela.width !== pw || tela.height !== ph) { tela.width = pw; tela.height = ph; }
    const vista = projetar(largura, altura);
    const chave2 = [pw, ph, pose.tilt, pose.giro, pose.incl].map((v) => v.toFixed(4)).join() + lang;
    if (forcar || chave2 !== chaveFundo) {
      chaveFundo = chave2;
      if (fundo.width !== pw || fundo.height !== ph) { fundo.width = pw; fundo.height = ph; }
      ctx = fundoCtx;
      ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
      ctx.clearRect(0, 0, largura, altura);
      desenharPrancha(vista);
      desenharSombras(vista);
      desenharBlocos(vista);
      desenharMeses(vista);
      ctx = principal;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pw, ph);
    ctx.drawImage(fundo, 0, 0);
    ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
    desenharEstados(vista);
    if (dados.paradas.length && pose.lift > 0.002) desenharCamada(vista);
  }

  /** @param {number} largura @param {number} altura */
  function projetar(largura, altura) {
    const t = pose.tilt;
    const util = { w: largura - RESPIRO.esquerda - RESPIRO.direita, h: altura - RESPIRO.topo - RESPIRO.base };
    // o enquadramento usa a câmera sem o ponteiro, para a maquete não mudar de tamanho com a mão
    const cos0 = Math.cos(GIRO * t), sin0 = Math.sin(GIRO * t), ach0 = mix(1, ACHATA, t);
    let esq = Infinity, dir = -Infinity, cima = Infinity, baixo = -Infinity;
    for (const { x, y, z } of contorno) {
      const sx = (x - centro.x) * cos0 - (y - centro.y) * sin0;
      const sy = ((x - centro.x) * sin0 + (y - centro.y) * cos0) * ach0 - z * ALTURA * t;
      if (sx < esq) esq = sx;
      if (sx > dir) dir = sx;
      if (sy < cima) cima = sy;
      if (sy > baixo) baixo = sy;
    }
    baixo += ESPESSURA * t * 0.6;
    const escala = Math.min(util.w / (dir - esq), util.h / (baixo - cima));
    const ox = RESPIRO.esquerda + util.w / 2 - (escala * (esq + dir)) / 2;
    const oy = RESPIRO.topo + util.h / 2 - (escala * (cima + baixo)) / 2;
    const ang = (GIRO + pose.giro) * t;
    const ach = mix(1, ACHATA + pose.incl, t);
    const cos = Math.cos(ang), sin = Math.sin(ang);
    const sobe = ALTURA * escala * t;
    /** @param {number} x @param {number} y @param {number} [z] taxa @returns {Ponto} */
    const p = (x, y, z = 0) => ({
      x: ox + escala * ((x - centro.x) * cos - (y - centro.y) * sin),
      y: oy + escala * ach * ((x - centro.x) * sin + (y - centro.y) * cos) - z * sobe,
    });
    return { p, escala, sobe, largura, altura, ach };
  }

  /** @typedef {ReturnType<typeof projetar>} Vista */

  /** @param {Vista} v */
  function desenharPrancha({ p, escala }) {
    const c = /** @type {NonNullable<typeof cores>} */ (cores);
    const a = p(prancha.x0, prancha.y0), b = p(prancha.x1, prancha.y0), d = p(prancha.x1, prancha.y1), e = p(prancha.x0, prancha.y1);
    const grossura = ESPESSURA * escala * pose.tilt * 0.6;
    if (grossura > 0.4) {
      poligono([e, d, { x: d.x, y: d.y + grossura }, { x: e.x, y: e.y + grossura }], css(sombrear(c.borda, 0.08)));
      poligono([d, b, { x: b.x, y: b.y + grossura }, { x: d.x, y: d.y + grossura }], css(sombrear(c.borda, -0.12)));
    }
    poligono([a, b, d, e], css(c.chao));
    ctx.beginPath();
    for (const s of inicioDosTrimestres()) {
      const x = s - dados.de;
      const de = p(x, 0), ate = p(x, fileiras * FILEIRA);
      ctx.moveTo(de.x, de.y);
      ctx.lineTo(ate.x, ate.y);
    }
    ctx.strokeStyle = css(c.linha);
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  /** @param {Vista} v */
  function desenharSombras({ p }) {
    const c = /** @type {NonNullable<typeof cores>} */ (cores);
    if (pose.tilt < 0.02) return;
    const comprimento = 0.5 * ALTURA * pose.tilt;
    ctx.beginPath();
    dados.taxa.forEach((linha, j) => {
      const y0 = j * FILEIRA + FOLGA / 2, y1 = (j + 1) * FILEIRA - FOLGA / 2;
      linha.forEach((r, i) => {
        if (!r) return;
        const dx = 0.55 * r * comprimento, dy = -0.65 * r * comprimento;
        const pts = [p(i, y1), p(i + 1, y1), p(i + 1 + dx, y1 + dy), p(i + 1 + dx, y0 + dy), p(i + dx, y0 + dy), p(i, y0)];
        ctx.moveTo(pts[0].x, pts[0].y);
        for (const q of pts.slice(1)) ctx.lineTo(q.x, q.y);
        ctx.closePath();
      });
    });
    ctx.fillStyle = c.sombra;
    ctx.fill('nonzero');
  }

  /** @param {Vista} v */
  function desenharBlocos({ p, sobe }) {
    const c = /** @type {NonNullable<typeof cores>} */ (cores);
    const lados = sobe > 0.6;
    dados.taxa.forEach((linha, j) => {
      const y0 = j * FILEIRA + FOLGA / 2, y1 = (j + 1) * FILEIRA - FOLGA / 2;
      linha.forEach((r, i) => {
        if (r === null) return;
        if (lados && r > 0) {
          const proximo = linha[i + 1] ?? 0;
          for (let k = 0; k * DEGRAU < r; k++) {
            const z0 = k * DEGRAU, z1 = Math.min(r, (k + 1) * DEGRAU);
            const cor = c.degraus[Math.min(DEGRAUS - 1, k)];
            poligono([p(i, y1, z0), p(i + 1, y1, z0), p(i + 1, y1, z1), p(i, y1, z1)], css(sombrear(cor, SOMBRA.frente)));
            if (proximo < z1) poligono([p(i + 1, y1, z0), p(i + 1, y0, z0), p(i + 1, y0, z1), p(i + 1, y1, z1)], css(sombrear(cor, SOMBRA.direita)));
          }
        }
        const nivel = Math.min(DEGRAUS - 1, Math.floor(r / DEGRAU));
        poligono([p(i, y0, r), p(i + 1, y0, r), p(i + 1, y1, r), p(i, y1, r)], css(c.degraus[nivel]));
      });
    });
  }

  /** Nomes dos estados, em negrito os do caso. @param {Vista} v */
  function desenharEstados({ p }) {
    const c = /** @type {NonNullable<typeof cores>} */ (cores);
    const atual = dados.paradas[parada];
    if (Math.abs(p(0, FILEIRA).y - p(0, 0).y) < 12) return;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    dados.estados.forEach((uf, j) => {
      const q = p(-0.35, j * FILEIRA + FILEIRA / 2);
      const destaque = atual && pose.lift > 0.05 && atual.estados.includes(j);
      ctx.fillStyle = css(destaque ? c.tinta : c.apoio);
      ctx.font = `${destaque ? '700 ' : ''}11px ${FONTE}`;
      ctx.fillText(uf, q.x, q.y);
    });
  }

  /** Início de cada trimestre, na borda da frente. @param {Vista} v */
  function desenharMeses({ p, largura }) {
    const c = /** @type {NonNullable<typeof cores>} */ (cores);
    ctx.font = `11px ${FONTE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = css(c.apoio);
    const trimestres = inicioDosTrimestres();
    const larguraTrimestre = trimestres.length > 1 ? Math.abs(p(trimestres[1] - dados.de, 0).x - p(trimestres[0] - dados.de, 0).x) : largura;
    const pula = larguraTrimestre < 64 ? 2 : 1;
    trimestres.forEach((s, k) => {
      if (k % pula) return;
      const q = p(s - dados.de, fileiras * FILEIRA + MARGEM.frente * 0.25);
      ctx.fillText(mes(s), q.x, q.y + 2 + ESPESSURA * pose.tilt * 3);
    });
  }

  /** O salto do caso, levantado da coluna e aberto por fator. @param {Vista} v */
  function desenharCamada({ p, largura, altura }) {
    const c = /** @type {NonNullable<typeof cores>} */ (cores);
    const atual = dados.paradas[parada], camada = camadas[parada];
    const i = atual.semana - dados.de;
    const topoColuna = Math.max(...atual.estados.map((j) => dados.taxa[j][i] ?? 0));
    const inicio = Math.max(0, topoColuna - camada.salto);
    const piso = mix(inicio, camada.voo, suave(prender(pose.lift)));
    const fresta = FRESTA * pose.split;
    const grupos = corridas(atual.estados);

    for (const [j0, j1] of grupos) {
      const y0 = j0 * FILEIRA + FOLGA / 2, y1 = (j1 + 1) * FILEIRA - FOLGA / 2, ym = (y0 + y1) / 2;
      const de = p(i + 0.5, ym, topoColuna), ate = p(i + 0.5, ym, piso);
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(de.x, de.y);
      ctx.lineTo(ate.x, ate.y);
      ctx.strokeStyle = css(c.tinta);
      ctx.globalAlpha = prender(pose.lift * 2) * 0.7;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    /** @type {{ z0: number, z1: number, fator: import('./maquete-dados.js').FatorMaquete }[]} */
    const fatias = [];
    let z = piso;
    for (const f of atual.fatores) {
      if (f.fracao <= 0) continue;
      const h = f.fracao * camada.salto;
      fatias.push({ z0: z, z1: z + h, fator: f });
      z += h + fresta;
    }
    const negativas = atual.fatores.filter((f) => f.fracao < 0);

    for (const [j0, j1] of grupos) {
      const y0 = j0 * FILEIRA + FOLGA / 2, y1 = (j1 + 1) * FILEIRA - FOLGA / 2;
      let fundo = piso;
      for (const f of negativas) {
        const h = -f.fracao * camada.salto;
        ctx.setLineDash([2, 2]);
        ctx.globalAlpha = pose.split;
        ctx.strokeStyle = css(c.fatores[f.nome] ?? c.tinta);
        ctx.lineWidth = 1;
        ctx.beginPath();
        const b = fundo - fresta - h, t = fundo - fresta;
        const caixa = [p(i, y1, b), p(i + 1, y1, b), p(i + 1, y0, b), p(i + 1, y0, t), p(i, y0, t), p(i, y1, t)];
        ctx.moveTo(caixa[0].x, caixa[0].y);
        for (const x of caixa.slice(1)) ctx.lineTo(x.x, x.y);
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        fundo = b;
      }
      for (const { z0, z1, fator } of fatias) {
        const cor = c.fatores[fator.nome] ?? c.tinta;
        poligono([p(i, y1, z0), p(i + 1, y1, z0), p(i + 1, y1, z1), p(i, y1, z1)], css(sombrear(cor, SOMBRA.frente)));
        poligono([p(i + 1, y1, z0), p(i + 1, y0, z0), p(i + 1, y0, z1), p(i + 1, y1, z1)], css(sombrear(cor, SOMBRA.direita)));
        poligono([p(i, y0, z1), p(i + 1, y0, z1), p(i + 1, y1, z1), p(i, y1, z1)], css(sombrear(cor, 0.12)));
      }
    }

    if (pose.split < 0.25) return;
    const texto = textos(lang);
    const [j0, j1] = grupos[grupos.length - 1];
    const y0 = j0 * FILEIRA + FOLGA / 2, y1 = (j1 + 1) * FILEIRA - FOLGA / 2, ym = (y0 + y1) / 2;
    const direita = p(i + 1, y1).x < largura * 0.6;
    ctx.globalAlpha = prender((pose.split - 0.25) / 0.6);
    const etiquetas = largura < ESTREITO ? [] : [...fatias.map((f) => ({ z: (f.z0 + f.z1) / 2, fator: f.fator })),
      ...negativas.map((f) => ({ z: piso - fresta + f.fracao * camada.salto / 2, fator: f }))]
      .map(({ z: zz, fator }) => {
        const ancora = direita ? p(i + 1, ym, zz) : p(i, y1, zz);
        return { ancora, y: ancora.y, texto: `${maiuscula(nome(FATORES[fator.nome], lang))} ${porcento(fator.fracao)}`, cor: c.fatores[fator.nome] ?? c.tinta };
      })
      .sort((a, b) => a.y - b.y);
    const ESPACO = 17;
    for (let k = 1; k < etiquetas.length; k++) etiquetas[k].y = Math.max(etiquetas[k].y, etiquetas[k - 1].y + ESPACO);
    const excesso = (etiquetas.at(-1)?.y ?? 0) - (altura - 8);
    if (excesso > 0) for (const e of etiquetas) e.y -= excesso;
    ctx.font = `12px ${FONTE}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = direita ? 'left' : 'right';
    const afasta = 26;
    for (const e of etiquetas) {
      const x = e.ancora.x + (direita ? afasta : -afasta);
      ctx.beginPath();
      ctx.moveTo(e.ancora.x + (direita ? 2 : -2), e.ancora.y);
      ctx.lineTo(x + (direita ? -4 : 4), e.y);
      ctx.strokeStyle = css(c.tinta);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      etiqueta(e.texto, x, e.y, direita, e.cor);
    }
    const topoFace = [p(i, y0, z - fresta), p(i + 1, y0, z - fresta), p(i + 1, y1, z - fresta), p(i, y1, z - fresta)];
    const topo = topoFace.reduce((a, b) => (b.y < a.y ? b : a));
    const lugar = atual.onde ? atual.onde[lang] : texto.maqPaisCurto;
    ctx.font = `700 12px ${FONTE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    const cabeca = `${lugar}: ${valor('atraso', atual.antes, lang)} → ${valor('atraso', atual.agora, lang)}`;
    const meia = ctx.measureText(cabeca).width / 2 + 6;
    const cx = Math.min(largura - meia, Math.max(meia, topo.x));
    ctx.fillStyle = css(c.papel);
    const cy = Math.max(20, topo.y - 8);
    ctx.fillRect(cx - meia, cy - 16, meia * 2, 18);
    ctx.fillStyle = css(c.tinta);
    ctx.fillText(cabeca, cx, cy - 1);
    ctx.globalAlpha = 1;
  }

  /** @param {string} texto @param {number} x @param {number} y @param {boolean} direita @param {Cor} cor */
  function etiqueta(texto, x, y, direita, cor) {
    const c = /** @type {NonNullable<typeof cores>} */ (cores);
    const w = ctx.measureText(texto).width;
    const x0 = direita ? x - 2 : x - w - 12;
    ctx.fillStyle = css(c.papel);
    ctx.fillRect(x0, y - 9, w + 14, 18);
    ctx.fillStyle = css(cor);
    ctx.fillRect(direita ? x0 : x0 + w + 10, y - 5, 4, 10);
    ctx.fillStyle = css(c.tinta);
    ctx.fillText(texto, direita ? x + 8 : x - 8, y + 0.5);
  }

  /** @param {Ponto[]} pts @param {string} cor */
  function poligono(pts, cor) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
    ctx.closePath();
    ctx.fillStyle = cor;
    ctx.fill();
  }

  function inicioDosTrimestres() {
    /** @type {number[]} */
    const lista = [];
    for (let s = dados.de; s <= dados.ate; s++) {
      const d = new Date(DIA_ZERO + s * 7 * 864e5), antes = new Date(DIA_ZERO + (s * 7 - 7) * 864e5);
      if (d.getUTCMonth() !== antes.getUTCMonth() && d.getUTCMonth() % 3 === 0) lista.push(s);
    }
    return lista;
  }

  /** @param {number} s */
  function mes(s) {
    const d = new Date(DIA_ZERO + s * 7 * 864e5);
    return `${MESES[lang][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  }

  // --- eventos --------------------------------------------------------------------------------
  botoes.addEventListener('click', (ev) => {
    const b = ev.target instanceof Element ? ev.target.closest('button[data-parada]') : null;
    if (!b) return;
    const k = Number(b.getAttribute('data-parada'));
    if (fixa === k) {
      fixa = null;
      relogio = seq.passos.find((x) => x.tipo === 'fica' && x.parada === k)?.de ?? 0;
    } else fixa = k;
    marcarParada();
    acordar();
  });
  palco.addEventListener('pointermove', (ev) => {
    if (reduzir.matches) return;
    const caixa = palco.getBoundingClientRect();
    mira.giro = ((ev.clientX - caixa.left) / caixa.width - 0.5) * 0.16;
    mira.incl = ((ev.clientY - caixa.top) / caixa.height - 0.5) * -0.1;
    acordar();
  });
  palco.addEventListener('pointerleave', () => { mira.giro = 0; mira.incl = 0; acordar(); });
  new IntersectionObserver((itens) => {
    visivel = itens.some((x) => x.isIntersecting);
    acordar();
  }).observe(palco);
  document.addEventListener('visibilitychange', acordar);
  reduzir.addEventListener('change', () => { pintado = ''; acordar(); });
  escuro.addEventListener('change', () => { cores = null; pintar(true); });
  new ResizeObserver(() => pintar(true)).observe(palco);

  escrever();
  if (reduzir.matches) Object.assign(pose, { tilt: 1, lift: 1, split: 1 });
  else parada = 0;
  marcarParada();
  pintar(true);
  acordar();

  return {
    /** @param {Idioma} l */
    idioma(l) {
      lang = l;
      escrever();
      pintar(true);
    },
  };
}

/** @param {number} n paradas */
function linhaDoTempo(n) {
  /** @type {{ tipo: string, de: number, ate: number, parada?: number }[]} */
  const passos = [];
  let t = 0;
  /** @param {string} tipo @param {number} d @param {number} [parada] */
  const poe = (tipo, d, parada) => {
    passos.push({ tipo, de: t, ate: t + d, ...(parada === undefined ? {} : { parada }) });
    t += d;
  };
  poe('inclina', TEMPO.inclina);
  poe('pausa', TEMPO.pausa);
  for (let k = 0; k < n; k++) {
    poe('sobe', TEMPO.sobe, k);
    poe('abre', TEMPO.abre, k);
    poe('fica', TEMPO.fica, k);
    poe('desce', TEMPO.desce, k);
    poe('pausa', TEMPO.pausa, k);
  }
  poe('planta', TEMPO.planta);
  poe('olha', TEMPO.olha);
  return { passos, total: t };
}

/** Grupos de fileiras vizinhas. @param {number[]} estados */
function corridas(estados) {
  const ordem = [...estados].sort((a, b) => a - b);
  /** @type {[number, number][]} */
  const grupos = [];
  for (const j of ordem) {
    const ultimo = grupos.at(-1);
    if (ultimo && j === ultimo[1] + 1) ultimo[1] = j;
    else grupos.push([j, j]);
  }
  return grupos;
}

/** @param {string[]} v @param {string} e */
const juntar = (v, e) => (v.length < 2 ? v.join('') : `${v.slice(0, -1).join(', ')} ${e} ${v.at(-1)}`);
/** @param {string} s */
const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** As cores moram na folha de estilo; o canvas as lê de lá. @param {Element} el */
function lerCores(el) {
  const estilo = getComputedStyle(el);
  const ler = (/** @type {string} */ nomeVar) => hex(estilo.getPropertyValue(nomeVar).trim());
  const baixo = ler('--maq-baixo'), alto = ler('--maq-alto');
  return {
    chao: ler('--maq-chao'), borda: ler('--maq-borda'), linha: ler('--maq-linha'),
    tinta: ler('--maq-tinta'), apoio: ler('--maq-apoio'), papel: ler('--maq-papel'),
    sombra: estilo.getPropertyValue('--maq-sombra').trim() || 'rgb(0 0 0 / 0.1)',
    degraus: Array.from({ length: DEGRAUS }, (_, k) => misturarOklab(baixo, alto, k / (DEGRAUS - 1))),
    fatores: /** @type {Record<string, Cor>} */ ({ promessa: ler('--maq-promessa'), transito: ler('--maq-transito'), preparo: ler('--maq-preparo') }),
  };
}

/** @param {string} s @returns {Cor} */
function hex(s) {
  const m = /^#?([0-9a-f]{6})$/i.exec(s);
  if (!m) return [128, 128, 128];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** @param {Cor} c @param {number} [alfa] */
const css = ([r, g, b], alfa = 1) => (alfa === 1 ? `rgb(${r} ${g} ${b})` : `rgb(${r} ${g} ${b} / ${alfa})`);

/** Clareia (positivo) ou escurece (negativo). @param {Cor} c @param {number} quanto @returns {Cor} */
function sombrear([r, g, b], quanto) {
  const alvo = quanto > 0 ? 255 : 0, q = Math.abs(quanto);
  return [Math.round(r + (alvo - r) * q), Math.round(g + (alvo - g) * q), Math.round(b + (alvo - b) * q)];
}

/** Degraus com passos iguais para o olho: a mistura é feita em Oklab. @param {Cor} a @param {Cor} b @param {number} t @returns {Cor} */
function misturarOklab(a, b, t) {
  const la = paraOklab(a), lb = paraOklab(b);
  return deOklab([mix(la[0], lb[0], t), mix(la[1], lb[1], t), mix(la[2], lb[2], t)]);
}

/** @param {Cor} c @returns {Cor} */
function paraOklab(c) {
  const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

/** @param {Cor} c @returns {Cor} */
function deOklab([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return /** @type {Cor} */ (lin.map((x) => {
    const v = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.round(255 * prender(v));
  }));
}
