// @ts-check
import { NULO } from './base.js';
const N16 = NULO.Int16Array;

/**
 * Catálogo de métricas: o que conta, em que dia conta, para que lado é bom e o menor
 * desvio que merece a atenção de alguém (piso). Abaixo do piso não há caso, mesmo que a
 * estatística acuse: significância sem relevância vira alarme que ninguém lê.
 *
 * recortes: além do total, vigia estados, lojas, categorias e meios de pagamento. O tempo de
 * entrega fica de fora porque poucos pacotes perdidos movem a média de um recorte pequeno.
 *
 * tipo soma:  valor = soma na semana
 * tipo taxa:  valor = eventos / total na semana
 * tipo media: valor = média na semana
 *
 * @typedef {'pedidos'|'receita'|'aprovacao'|'tempo'|'atraso'|'detracao'} NomeMetrica
 * @typedef {{
 *   nome: NomeMetrica, tipo: 'soma'|'taxa'|'media', frente: 'vendas'|'pagamento'|'entrega'|'cliente',
 *   dia: string, melhor: 'sobe'|'desce', piso: number, recortes?: boolean,
 *   parcela: (b: import('./base.js').Base, i: number) => number
 * }} Metrica
 */

/** @type {Record<NomeMetrica, Metrica>} */
export const METRICAS = {
  pedidos: {
    nome: 'pedidos', tipo: 'soma', frente: 'vendas', dia: 'diaCompra', melhor: 'sobe', piso: 0.1, recortes: true,
    parcela: () => 1,
  },
  receita: {
    nome: 'receita', tipo: 'soma', frente: 'vendas', dia: 'diaCompra', melhor: 'sobe', piso: 0.1, recortes: true,
    parcela: (b, i) => b.valor[i] / 100,
  },
  aprovacao: {
    nome: 'aprovacao', tipo: 'taxa', frente: 'pagamento', dia: 'diaAprovacao', melhor: 'desce', piso: 0.03, recortes: true,
    parcela: (b, i) => (b.hAprovacao[i] > 24 ? 1 : 0),
  },
  tempo: {
    nome: 'tempo', tipo: 'media', frente: 'entrega', dia: 'diaEntrega', melhor: 'desce', piso: 1,
    parcela: (b, i) => b.hEntrega[i] / 24,
  },
  atraso: {
    nome: 'atraso', tipo: 'taxa', frente: 'entrega', dia: 'diaEntrega', melhor: 'desce', piso: 0.02, recortes: true,
    parcela: (b, i) => (b.diaEntrega[i] > b.diaPrometido[i] ? 1 : 0),
  },
  detracao: {
    nome: 'detracao', tipo: 'taxa', frente: 'cliente', dia: 'diaNota', melhor: 'desce', piso: 0.025, recortes: true,
    parcela: (b, i) => (b.nota[i] <= 2 ? 1 : 0),
  },
};

export const NOMES = /** @type {NomeMetrica[]} */ (Object.keys(METRICAS));

/**
 * Linhas da base que contam para a métrica, separadas por semana.
 * @param {import('./base.js').Base} base
 * @param {Metrica} metrica
 * @returns {Map<number, number[]>}
 */
export function linhasPorSemana(base, metrica) {
  const dia = base[metrica.dia];
  /** @type {Map<number, number[]>} */
  const mapa = new Map();
  for (let i = 0; i < base.n; i++) {
    const d = dia[i];
    if (d === N16 || d < 0) continue;
    const s = Math.floor(d / 7);
    const l = mapa.get(s);
    if (l) l.push(i);
    else mapa.set(s, [i]);
  }
  return mapa;
}

/**
 * @typedef {{ semana: number, numerador: number, denominador: number, quadrados: number }} Ponto
 */

/**
 * Série semanal da métrica.
 * @param {import('./base.js').Base} base
 * @param {Metrica} metrica
 * @param {number} ate última semana fechada
 * @param {(i: number) => boolean} [conta] deixa passar só parte dos pedidos
 * @returns {Ponto[]} posição = semana
 */
export function serieSemanal(base, metrica, ate, conta = () => true) {
  const porSemana = linhasPorSemana(base, metrica);
  const serie = [];
  for (let s = 0; s <= ate; s++) {
    let numerador = 0, quadrados = 0;
    const linhas = (porSemana.get(s) ?? []).filter(conta);
    for (const i of linhas) {
      const v = metrica.parcela(base, i);
      numerador += v;
      quadrados += v * v;
    }
    serie.push({ semana: s, numerador, denominador: linhas.length, quadrados });
  }
  return serie;
}

/** @param {Metrica} m @param {Ponto} p */
export const valorDe = (m, p) => (m.tipo === 'soma' ? p.numerador : p.denominador ? p.numerador / p.denominador : NaN);
