// @ts-check
import { linhasPorSemana } from './catalogo.js';
import { LARGURA } from './carta.js';
import { verossimilhanca } from './estatistica.js';

/**
 * Onde: procura o menor conjunto de recortes que explica o desvio.
 *
 * O método é a varredura por subconjuntos com base esperada (Neill, 2012), da vigilância
 * de surtos: em cada dimensão, ordena os valores pela razão entre observado e esperado,
 * testa os conjuntos formados pelos primeiros da fila e fica com o de maior verossimilhança.
 * Cada valor a mais no conjunto paga uma multa, então a explicação curta vence.
 *
 * Tamanho não é causa: São Paulo tem 42% dos pedidos e aparece no topo de qualquer lista
 * de "maior contribuição". Aqui o que conta é ter saído do esperado para o tamanho que tem.
 */

/** @typedef {'uf'|'ufLoja'|'rota'|'categoria'|'loja'|'pagamento'} Dimensao */

/** Quantos valores uma explicação pode juntar. Mais que isso deixa de ser "onde". */
export const MAX_CONJUNTO = 5;
/** Peso da média geral na referência de recortes pequenos. */
const APOIO = 30;
/** Uma explicação localizada precisa dar conta da maior parte do desvio. */
const EXPLICA_MINIMO = 0.5;
/** O resto precisa ter se movido menos que um terço do que o recorte se moveu, com 95% de confiança. */
const CONTAGIO_MAXIMO = 1 / 3;
const CONFIANCA = 1.64;
/** Força para abrir caso por um recorte com o total dentro da faixa: e^8, cerca de 3 mil para 1. */
export const FORCA_MINIMA = 8;

/** @type {Record<Dimensao, (b: import('./base.js').Base, i: number) => number>} */
export const CHAVE = {
  uf: (b, i) => b.uf[i],
  ufLoja: (b, i) => b.ufLoja[i],
  rota: (b, i) => (b.uf[i] === b.ufLoja[i] ? 0 : 1),
  categoria: (b, i) => b.categoria[i],
  loja: (b, i) => b.loja[i],
  pagamento: (b, i) => b.pagamento[i],
};
export const DIMENSOES = /** @type {Dimensao[]} */ (Object.keys(CHAVE));

/**
 * @typedef {{ valor: number, observado: number, esperado: number, variancia: number, n: number, n0: number, forca: number }} Celula
 * @typedef {{ observado: number, esperado: number, desvios: number, contagio: number, poder: number, parado: boolean }} Resto
 * @typedef {{
 *   dimensao: Dimensao, conjunto: number[], forca: number, geral: number, explica: number, peso: number,
 *   resto: Resto, mistura: number, dispersao: number, celulas: Celula[], localiza: boolean
 * }} Varredura
 * @typedef {{ dimensao: Dimensao, valores: number[] }} Filtro
 * @typedef {{
 *   escopo: 'localizada'|'geral'|'mistura', filtros: Filtro[], explica: number, peso: number,
 *   resto: Resto | null, foco: Filtro | null, varreduras: Varredura[]
 * }} Onde
 */

/**
 * Observado e esperado de cada valor da dimensão.
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {(i: number) => number} chave
 * @param {number[]} agora
 * @param {number[][]} antes
 * @param {number | null} esperadoTotal linha central da carta, para a soma dos recortes fechar com ela
 */
export function celulasDe(base, metrica, chave, agora, antes, esperadoTotal) {
  const semanas = antes.length;
  /** @type {Map<number, { n1: number, c1: number, n0: number[], c0: number[], q0: number }>} */
  const mapa = new Map();
  const abre = /** @param {number} v */ (v) => {
    let r = mapa.get(v);
    if (!r) mapa.set(v, (r = { n1: 0, c1: 0, n0: Array(semanas).fill(0), c0: Array(semanas).fill(0), q0: 0 }));
    return r;
  };
  let N1 = 0, C1 = 0, N0 = 0, C0 = 0, Q0 = 0;
  for (const i of agora) {
    const r = abre(chave(i)), x = metrica.parcela(base, i);
    r.n1++; r.c1 += x;
    N1++; C1 += x;
  }
  antes.forEach((linhas, k) => {
    for (const i of linhas) {
      const r = abre(chave(i)), x = metrica.parcela(base, i);
      r.n0[k]++; r.c0[k] += x; r.q0 += x * x;
      N0++; C0 += x; Q0 += x * x;
    }
  });
  if (!N0 || !N1) return null;

  const volume = metrica.tipo === 'soma';
  const media0 = C0 / N0;
  const total = esperadoTotal ?? (volume ? C0 / semanas : media0);
  const ajuste = volume ? total / (C0 / semanas) : total / media0;
  const variancia1 = Math.max(1e-9, Q0 / N0 - (metrica.tipo === 'media' ? media0 * media0 : 0));

  /** @type {Celula[]} */
  const celulas = [];
  let soma = 0, graus = 0;
  for (const [valor, r] of mapa) {
    const n0 = r.n0.reduce((a, b) => a + b, 0), c0 = r.c0.reduce((a, b) => a + b, 0);
    let esperado, variancia;
    if (volume) {
      esperado = (c0 / semanas) * ajuste;
      // Poisson composto: pedidos esperados vezes o quadrado médio do valor de um pedido
      variancia = metrica.nome === 'pedidos'
        ? Math.max(esperado, 0.5)
        : Math.max(((n0 / semanas) * ajuste * (r.q0 + APOIO * variancia1)) / (n0 + APOIO), 0.5 * variancia1);
    } else {
      const taxa = ((c0 + APOIO * media0) / (n0 + APOIO)) * ajuste;
      esperado = r.n1 * taxa;
      variancia = metrica.tipo === 'taxa'
        ? Math.max(esperado * (1 - Math.min(0.95, taxa)), 0.25)
        : Math.max(r.n1 * variancia1, 1e-9);
    }
    // dispersão: quanto o recorte costuma variar entre semanas além do acaso
    if (n0 / semanas >= 3) {
      const m = volume ? c0 / semanas : c0 / n0;
      for (let k = 0; k < semanas; k++) {
        const e = volume ? m : m * r.n0[k];
        const v = metrica.nome === 'receita' ? r.q0 / semanas : metrica.tipo === 'media' ? r.n0[k] * variancia1 : Math.max(e, 0.25);
        if (!v) continue;
        soma += (r.c0[k] - e) ** 2 / v;
        graus += 1 - 1 / semanas;
      }
    }
    celulas.push({ valor, observado: r.c1, esperado, variancia, n: r.n1, n0, forca: 0 });
  }
  return { celulas, dispersao: Math.max(1, graus ? soma / graus : 1), N1, C1, total };
}

/**
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @param {Dimensao} dimensao
 * @param {number[]} agora
 * @param {number[][]} antes
 * @param {number | null} esperadoTotal
 * @param {number} minimo
 * @returns {Varredura | null}
 */
function varrer(base, metrica, leitura, dimensao, agora, antes, esperadoTotal, minimo) {
  const r = celulasDe(base, metrica, (i) => CHAVE[dimensao](base, i), agora, antes, esperadoTotal);
  if (!r) return null;
  const { celulas, dispersao, N1, C1, total } = r;
  const volume = metrica.tipo === 'soma';
  const sobe = leitura.sentido === 'acima';
  const poisson = metrica.nome === 'pedidos' || metrica.tipo === 'taxa';
  const forca = /** @param {number} c @param {number} b @param {number} v */ (c, b, v) => {
    if (sobe ? c <= b : c >= b) return 0;
    return (poisson ? verossimilhanca(c, b) : (c - b) ** 2 / (2 * v)) / dispersao;
  };
  for (const c of celulas) c.forca = forca(c.observado, c.esperado, c.variancia);

  const multa = Math.log(Math.max(2, celulas.length));
  const razao = /** @param {Celula} c */ (c) => (c.observado - c.esperado) / c.variancia;
  const candidatos = celulas.filter((c) => c.forca > 1);
  const filas = [
    [...candidatos].sort((a, b) => (sobe ? razao(b) - razao(a) : razao(a) - razao(b))),
    [...candidatos].sort((a, b) => b.forca - a.forca),
  ];
  let melhor = { forca: 0, conjunto: /** @type {Celula[]} */ ([]) };
  for (const fila of filas) {
    let c = 0, b = 0, v = 0;
    fila.slice(0, MAX_CONJUNTO).forEach((x, j) => {
      c += x.observado; b += x.esperado; v += x.variancia;
      const f = forca(c, b, v) - multa * (j + 1);
      if (f > melhor.forca) melhor = { forca: f, conjunto: fila.slice(0, j + 1) };
    });
  }

  const soma = /** @param {'observado'|'esperado'|'variancia'|'n'} k @param {Celula[]} l */ (k, l) => l.reduce((s, x) => s + x[k], 0);
  const B = soma('esperado', celulas), V = soma('variancia', celulas);
  const c = soma('observado', melhor.conjunto), b = soma('esperado', melhor.conjunto), v = soma('variancia', melhor.conjunto);
  const desvio = C1 - (volume ? B : total * N1);
  // recorte que não existia antes tem esperado zero: qualquer volume nele é um salto
  const passo = c / Math.max(b, B * 1e-6) - 1;
  const erro = Math.sqrt(Math.max(1e-9, (V - v) * dispersao));
  const folga = C1 - c - (B - b);
  // se o resto tivesse andado na mesma proporção do recorte, em quantos desvios isso apareceria?
  const poder = melhor.conjunto.length ? Math.abs((B - b) * passo) / erro : 0;
  // 0: o resto ficou parado. 1: o resto andou na mesma proporção.
  const contagio = poder ? folga / ((B - b) * passo) : 0;
  const parado = poder >= LARGURA && contagio + CONFIANCA / poder <= CONTAGIO_MAXIMO;
  const resto = { observado: C1 - c, esperado: B - b, desvios: folga / erro, contagio, poder, parado };
  const explica = desvio ? (c - b) / desvio : 0;
  // com o total na faixa não há desvio total para explicar: vale a força do recorte
  const localiza = parado && (leitura.fora ? melhor.forca > 0 && explica >= EXPLICA_MINIMO : melhor.forca >= minimo);
  return {
    dimensao, conjunto: melhor.conjunto.map((x) => x.valor), forca: melhor.forca, geral: forca(C1, B, V),
    explica, peso: volume ? b / B : soma('n', melhor.conjunto) / N1, resto,
    mistura: volume ? 0 : B / N1 - total, dispersao, celulas: celulas.sort((x, y) => y.forca - x.forca), localiza,
  };
}

/** @param {import('./base.js').Base} base @param {Filtro[]} filtros @returns {(i: number) => boolean} */
export function filtrar(base, filtros) {
  const testes = filtros.map((f) => ({ chave: CHAVE[f.dimensao], valores: new Set(f.valores) }));
  return (i) => testes.every((t) => t.valores.has(t.chave(base, i)));
}

/**
 * Decide onde o indicador mudou: num recorte, em todo lugar, ou só na mistura.
 *
 * Localizada quer dizer duas coisas ao mesmo tempo: o recorte dá conta da maior parte do
 * desvio, e quem ficou de fora não mudou, tendo volume para mostrar se tivesse mudado.
 * Quem ficou de fora é o grupo de controle.
 *
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @param {{ so?: (i: number) => boolean, minimo?: number }} [opcoes] so: usa só parte dos pedidos
 * @returns {Onde}
 */
export function acharOnde(base, metrica, leitura, { so = () => true, minimo = FORCA_MINIMA } = {}) {
  const linhas = linhasPorSemana(base, metrica);
  const agora = (linhas.get(leitura.semana) ?? []).filter(so);
  const antes = leitura.referencia.map((s) => (linhas.get(s) ?? []).filter(so));
  const passa = /** @param {number[]} a @param {number[][]} b @param {number | null} total @param {Dimensao[]} dims */ (a, b, total, dims) =>
    /** @type {Varredura[]} */ (dims.map((d) => varrer(base, metrica, leitura, d, a, b, total, minimo)).filter(Boolean)).sort((x, y) => y.forca - x.forca);

  const varreduras = passa(agora, antes, leitura.esperado, DIMENSOES);
  const melhor = varreduras.find((v) => v.localiza);
  const desvio = leitura.valor - leitura.esperado;

  if (!melhor) {
    const mistura = varreduras.find((v) => v.mistura / desvio >= EXPLICA_MINIMO);
    if (mistura) return { escopo: 'mistura', filtros: [{ dimensao: mistura.dimensao, valores: [] }], explica: mistura.mistura / desvio, peso: 1, resto: null, foco: null, varreduras };
    const forte = varreduras.find((v) => v.dimensao !== 'loja' && v.explica >= 0.3 && v.explica / v.peso >= 1.5);
    return { escopo: 'geral', filtros: [], explica: 1, peso: 1, resto: null, foco: forte ? { dimensao: forte.dimensao, valores: forte.conjunto } : null, varreduras };
  }

  /** @type {Filtro[]} */
  const filtros = [{ dimensao: melhor.dimensao, valores: melhor.conjunto }];
  let { explica, peso } = melhor;
  // dentro do recorte achado, há um recorte menor que concentra tudo?
  const dentro = filtrar(base, filtros);
  const a = agora.filter(dentro), b = antes.map((l) => l.filter(dentro));
  const outras = DIMENSOES.filter((d) => d !== melhor.dimensao);
  const novo = b.every((l) => l.length === 0);
  const menor = novo
    ? dono(base, a, outras)
    : passa(a, b, null, outras).find((v) => v.resto.parado && v.forca > 0 && v.explica >= 0.6 && v.peso <= 0.7);
  if (menor) {
    filtros.push({ dimensao: menor.dimensao, valores: menor.conjunto });
    explica *= menor.explica;
    peso *= menor.peso;
  }
  return { escopo: 'localizada', filtros, explica, peso, resto: melhor.resto, foco: null, varreduras };
}

/**
 * Recorte que não existia na referência: quem é o valor único por trás de quase tudo?
 * @param {import('./base.js').Base} base
 * @param {number[]} linhas
 * @param {Dimensao[]} dimensoes
 */
function dono(base, linhas, dimensoes) {
  for (const dimensao of /** @type {Dimensao[]} */ (['loja', 'categoria', 'uf'])) {
    if (!dimensoes.includes(dimensao)) continue;
    /** @type {Map<number, number>} */
    const conta = new Map();
    for (const i of linhas) conta.set(CHAVE[dimensao](base, i), (conta.get(CHAVE[dimensao](base, i)) ?? 0) + 1);
    const [valor, n] = [...conta].sort((a, b) => b[1] - a[1])[0];
    if (n / linhas.length >= 0.8) return { dimensao, conjunto: [valor], explica: n / linhas.length, peso: 1 };
  }
  return null;
}

/**
 * Mede um recorte já escolhido em outra amostra dos pedidos. É o que confirma, numa metade,
 * o que foi achado na outra.
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @param {Filtro[]} filtros
 * @param {(i: number) => boolean} so
 */
export function medirRecorte(base, metrica, leitura, filtros, so) {
  const linhas = linhasPorSemana(base, metrica);
  const dentro = filtrar(base, filtros);
  const r = celulasDe(base, metrica, (i) => (dentro(i) ? 1 : 0),
    (linhas.get(leitura.semana) ?? []).filter(so), leitura.referencia.map((s) => (linhas.get(s) ?? []).filter(so)), null);
  const eu = r?.celulas.find((c) => c.valor === 1), resto = r?.celulas.find((c) => c.valor === 0);
  if (!r || !eu) return null;
  const desvio = r.C1 - (metrica.tipo === 'soma' ? r.total : r.total * r.N1);
  const passo = eu.observado / Math.max(eu.esperado, 1e-6) - 1;
  const doResto = resto && resto.esperado > 0 ? resto.observado / resto.esperado - 1 : 0;
  return { explica: desvio ? (eu.observado - eu.esperado) / desvio : 0, passo, contagio: passo ? doResto / passo : 0 };
}
