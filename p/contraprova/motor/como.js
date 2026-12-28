// @ts-check
import { NULO } from './base.js';
import { linhasPorSemana } from './catalogo.js';
import { quantil } from './estatistica.js';

const N16 = NULO.Int16Array;

/**
 * Como: por qual mecanismo o indicador mudou, dentro do recorte achado.
 *
 * Cada métrica se abre em fatores que têm dono na operação. O que cada fator responde é
 * medido trocando só ele pelo que era antes e vendo quanto o indicador anda.
 *
 * @typedef {'preparo'|'transito'|'promessa'|'entrega'|'experiencia'|'lentidao'|'meio'|'pedidos'|'ticket'|'lojas'|'venda_por_loja'} NomeFator
 * @typedef {{ nome: NomeFator, parcela: number, fracao: number, antes: number, agora: number }} Fator
 * @typedef {{ fatores: Fator[], total: number, principal: NomeFator | null }} Como
 */

/** Um fator é o principal quando responde por pelo menos isto da mudança. */
const DOMINA = 0.6;

/**
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @param {(i: number) => boolean} [dentro]
 * @returns {Como}
 */
export function acharComo(base, metrica, leitura, dentro = () => true) {
  const linhas = linhasPorSemana(base, metrica);
  const agora = (linhas.get(leitura.semana) ?? []).filter(dentro);
  const antes = leitura.referencia.map((s) => (linhas.get(s) ?? []).filter(dentro));
  const fatores = ABRIR[metrica.nome](base, agora, antes, leitura);
  const total = fatores.reduce((s, f) => s + f.parcela, 0);
  const lista = fatores
    .map((f) => ({ ...f, fracao: total ? f.parcela / total : 0 }))
    .sort((a, b) => b.fracao - a.fracao);
  return { fatores: lista, total, principal: lista[0]?.fracao >= DOMINA ? lista[0].nome : null };
}

/** @typedef {Omit<Fator, 'fracao'>} Parcela */
/** @type {Record<import('./catalogo.js').NomeMetrica, (b: import('./base.js').Base, agora: number[], antes: number[][], l: import('./carta.js').Leitura) => Parcela[]>} */
const ABRIR = {
  pedidos(base, agora, antes) {
    const lojas = /** @param {number[]} l */ (l) => new Set(l.map((i) => base.loja[i])).size;
    const n0 = media(antes.map((l) => l.length)), lojas0 = media(antes.map(lojas)), lojas1 = lojas(agora);
    if (!n0 || !agora.length) return [{ nome: 'lojas', parcela: agora.length - n0, antes: lojas0, agora: lojas1 }];
    return produto(['lojas', lojas0, lojas1], ['venda_por_loja', n0 / lojas0, agora.length / lojas1]);
  },
  receita(base, agora, antes) {
    const soma = /** @param {number[]} l */ (l) => l.reduce((s, i) => s + base.valor[i] / 100, 0);
    const n0 = media(antes.map((l) => l.length)), v0 = media(antes.map(soma));
    if (!n0 || !agora.length) return [{ nome: 'pedidos', parcela: soma(agora) - v0, antes: n0, agora: agora.length }];
    return produto(['pedidos', n0, agora.length], ['ticket', v0 / n0, soma(agora) / agora.length]);
  },
  aprovacao(base, agora, antes) {
    const lento = /** @param {number} i */ (i) => base.hAprovacao[i] > 24;
    return misturaOuTaxa(agora, antes.flat(), (i) => base.pagamento[i], lento, 'meio', 'lentidao');
  },
  detracao(base, agora, antes) {
    // situação do pedido no dia em que o cliente respondeu
    const situacao = /** @param {number} i */ (i) =>
      base.diaEntrega[i] === N16 || base.diaEntrega[i] > base.diaNota[i] ? 2 : base.diaEntrega[i] > base.diaPrometido[i] ? 1 : 0;
    return misturaOuTaxa(agora, antes.flat(), situacao, (i) => base.nota[i] <= 2, 'entrega', 'experiencia');
  },
  tempo(base, agora, antes) {
    const a = trechos(base, agora), b = trechos(base, antes.flat());
    return /** @type {const} */ (['preparo', 'transito']).map((nome) => {
      const de = media(b[nome]) / 24, para = media(a[nome]) / 24;
      return { nome, parcela: para - de, antes: de, agora: para };
    });
  },
  atraso(base, agora, antes) {
    return repartirAtraso(trechos(base, agora), trechos(base, antes.flat()));
  },
};

/** @param {number[]} v */
const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);

/**
 * Indicador que é produto de dois fatores: divide a mudança pela média logarítmica (LMDI),
 * que não deixa sobra e não depende da ordem.
 * @param {[NomeFator, number, number]} a
 * @param {[NomeFator, number, number]} b
 * @returns {Parcela[]}
 */
function produto(a, b) {
  const v0 = a[1] * b[1], v1 = a[2] * b[2];
  const peso = v0 === v1 ? v0 : (v1 - v0) / Math.log(Math.max(v1, 1e-9) / Math.max(v0, 1e-9));
  return [a, b].map(([nome, antes, agora]) => ({
    nome, antes, agora, parcela: peso * Math.log(Math.max(agora, 1e-9) / Math.max(antes, 1e-9)),
  }));
}

/**
 * Taxa que muda por dois motivos: mais gente nos grupos ruins (mistura) ou cada grupo pior
 * (taxa). É a decomposição de Kitagawa, com o peso médio dos dois períodos.
 * @param {number[]} agora
 * @param {number[]} antes
 * @param {(i: number) => number} grupo
 * @param {(i: number) => boolean} evento
 * @param {NomeFator} nomeMistura
 * @param {NomeFator} nomeTaxa
 * @returns {Parcela[]}
 */
function misturaOuTaxa(agora, antes, grupo, evento, nomeMistura, nomeTaxa) {
  /** @param {number[]} l */
  const conta = (l) => {
    /** @type {Map<number, { n: number, c: number }>} */
    const m = new Map();
    for (const i of l) {
      const g = grupo(i), r = m.get(g) ?? { n: 0, c: 0 };
      r.n++;
      if (evento(i)) r.c++;
      m.set(g, r);
    }
    return m;
  };
  const a = conta(antes), b = conta(agora);
  let mistura = 0, taxa = 0;
  for (const g of new Set([...a.keys(), ...b.keys()])) {
    const x = a.get(g) ?? { n: 0, c: 0 }, y = b.get(g) ?? { n: 0, c: 0 };
    const w0 = x.n / antes.length, w1 = y.n / agora.length;
    const r0 = x.n ? x.c / x.n : y.c / y.n, r1 = y.n ? y.c / y.n : r0;
    mistura += ((w1 - w0) * (r0 + r1)) / 2;
    taxa += ((w0 + w1) / 2) * (r1 - r0);
  }
  const t0 = antes.filter(evento).length / antes.length;
  return [
    { nome: nomeMistura, parcela: mistura, antes: t0, agora: t0 + mistura },
    { nome: nomeTaxa, parcela: taxa, antes: t0, agora: t0 + taxa },
  ];
}

/**
 * Trechos da jornada de cada pedido entregue, em horas, e o prazo prometido em dias.
 * @param {import('./base.js').Base} base
 * @param {number[]} linhas
 */
export function trechos(base, linhas) {
  const t = { preparo: /** @type {number[]} */ ([]), transito: /** @type {number[]} */ ([]), promessa: /** @type {number[]} */ ([]), acerto: /** @type {number[]} */ ([]) };
  for (const i of linhas) {
    if (base.hPostagem[i] === N16 || base.hEntrega[i] === N16) continue;
    t.preparo.push(base.hPostagem[i]);
    t.transito.push(base.hEntrega[i] - base.hPostagem[i]);
    t.promessa.push(base.diaPrometido[i] - base.diaCompra[i]);
    // diferença entre contar em horas e contar em dias de calendário
    t.acerto.push((base.diaEntrega[i] - base.diaCompra[i]) * 24 - base.hEntrega[i]);
  }
  return t;
}

/**
 * Divide a mudança do atraso entre preparo, trânsito e prazo prometido.
 *
 * Um pedido atrasa quando preparo + trânsito passa do prazo. Para cada fator, o pedido
 * recebe o valor que teria na mesma posição da fila de antes: o décimo mais lento continua
 * o décimo mais lento, mas da régua antiga. A parte de cada fator é o valor de Shapley, a
 * média do efeito de trocá-lo em todas as ordens possíveis.
 *
 * @param {ReturnType<typeof trechos>} agora
 * @param {ReturnType<typeof trechos>} antes
 * @returns {Parcela[]}
 */
function repartirAtraso(agora, antes) {
  const nomes = /** @type {const} */ (['preparo', 'transito', 'promessa']);
  const n = agora.preparo.length;
  if (!n || !antes.preparo.length) return nomes.map((nome) => ({ nome, parcela: 0, antes: 0, agora: 0 }));
  const trocado = Object.fromEntries(nomes.map((k) => [k, naRegua(agora[k], antes[k])]));
  const taxa = /** @param {number} quais */ (quais) => {
    const [p, t, d] = nomes.map((k, j) => (quais & (1 << j) ? agora[k] : trocado[k]));
    let c = 0;
    for (let i = 0; i < n; i++) if (Math.round((p[i] + t[i] + agora.acerto[i]) / 24) > Math.round(d[i])) c++;
    return c / n;
  };
  const v = Array.from({ length: 8 }, (_, q) => taxa(q));
  return nomes.map((nome, j) => {
    const eu = 1 << j;
    let parcela = 0;
    for (let q = 0; q < 8; q++) {
      if (q & eu) continue;
      const outros = [0, 1, 2].filter((k) => k !== j && q & (1 << k)).length;
      parcela += [1 / 3, 1 / 6, 1 / 3][outros] * (v[q | eu] - v[q]);
    }
    const escala = nome === 'promessa' ? 1 : 24;
    return { nome, parcela, antes: media(antes[nome]) / escala, agora: media(agora[nome]) / escala };
  });
}

/**
 * Leva cada valor para a mesma posição relativa em outra distribuição.
 * @param {number[]} valores
 * @param {number[]} regua
 */
function naRegua(valores, regua) {
  const ordem = valores.map((_, i) => i).sort((a, b) => valores[a] - valores[b] || a - b);
  const s = [...regua].sort((a, b) => a - b);
  const novo = new Array(valores.length);
  ordem.forEach((i, k) => (novo[i] = quantil(s, (k + 0.5) / valores.length)));
  return novo;
}
