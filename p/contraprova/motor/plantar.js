// @ts-check
import { NULO, recortar } from './base.js';
import { filtrar } from './onde.js';
import { sorteador } from './sorteio.js';

const N16 = NULO.Int16Array;

/**
 * Problemas plantados: mudam os pedidos reais de uma semana do jeito que um problema
 * conhecido mudaria. Como a resposta certa é sabida, dá para medir se o motor acerta.
 *
 * @typedef {'transito'|'promessa'|'preparo'|'pagamento'|'carimbo'|'produto'|'nao_entregue'|'queda'|'preco'|'sem_registro'|'repetido'} NomeProblema
 * @typedef {{
 *   metrica: import('./catalogo.js').NomeMetrica, dia: string, causa: string, unidade: 'dias'|'parte',
 *   dimensoes: import('./onde.js').Dimensao[]
 * }} FichaProblema
 * @typedef {{ nome: NomeProblema, semana: number, filtros: import('./onde.js').Filtro[], forca: number, semente?: number }} Plantio
 */

/** @type {Record<NomeProblema, FichaProblema>} */
export const PROBLEMAS = {
  // a transportadora ficou mais lenta
  transito: { metrica: 'atraso', dia: 'diaEntrega', causa: 'transito', unidade: 'dias', dimensoes: ['uf', 'rota'] },
  // o prazo prometido na compra encurtou, a entrega não mudou
  promessa: { metrica: 'atraso', dia: 'diaEntrega', causa: 'promessa', unidade: 'dias', dimensoes: ['uf', 'categoria'] },
  // a loja demorou mais para postar
  preparo: { metrica: 'atraso', dia: 'diaEntrega', causa: 'preparo', unidade: 'dias', dimensoes: ['ufLoja', 'categoria'] },
  // o pagamento demorou de verdade, e a postagem esperou
  pagamento: { metrica: 'aprovacao', dia: 'diaAprovacao', causa: 'lentidao', unidade: 'parte', dimensoes: ['uf'] },
  // o pagamento foi normal, só o carimbo de aprovação saiu tarde
  carimbo: { metrica: 'aprovacao', dia: 'diaAprovacao', causa: 'registro', unidade: 'parte', dimensoes: ['uf'] },
  // o produto veio ruim: a entrega foi a mesma, a nota caiu
  produto: { metrica: 'detracao', dia: 'diaNota', causa: 'experiencia', unidade: 'parte', dimensoes: ['categoria'] },
  // pedidos não chegaram e o cliente avaliou mal
  nao_entregue: { metrica: 'detracao', dia: 'diaNota', causa: 'entrega', unidade: 'parte', dimensoes: ['uf', 'ufLoja'] },
  // as vendas de um recorte caíram
  queda: { metrica: 'pedidos', dia: 'diaCompra', causa: 'venda', unidade: 'parte', dimensoes: ['uf', 'ufLoja', 'pagamento', 'categoria'] },
  // o preço foi cadastrado errado
  preco: { metrica: 'receita', dia: 'diaCompra', causa: 'ticket', unidade: 'parte', dimensoes: ['categoria', 'ufLoja'] },
  // o sistema deixou de registrar as compras por alguns dias
  sem_registro: { metrica: 'pedidos', dia: 'diaCompra', causa: 'registro', unidade: 'dias', dimensoes: [] },
  // a carga gravou pedidos em dobro
  repetido: { metrica: 'pedidos', dia: 'diaCompra', causa: 'registro', unidade: 'parte', dimensoes: [] },
};

/**
 * Devolve uma cópia da base com o problema plantado e a lista de pedidos afetados.
 * @param {import('./base.js').Base} base
 * @param {Plantio} plantio
 * @returns {{ base: import('./base.js').Base, afetados: number[] }}
 */
export function plantar(base, { nome, semana, filtros, forca, semente = 1 }) {
  const ficha = PROBLEMAS[nome];
  const sorte = sorteador(semente);
  const dentro = filtrar(base, filtros);
  const dia = base[ficha.dia];
  /** @type {number[]} */
  const alvo = [];
  for (let i = 0; i < base.n; i++) if (dia[i] !== N16 && Math.floor(dia[i] / 7) === semana && dentro(i)) alvo.push(i);
  const todas = Array.from({ length: base.n }, (_, i) => i);

  if (nome === 'queda' || nome === 'sem_registro') {
    // terça e os dias seguintes: o buraco cai em dia de semana cheio
    const some = nome === 'queda' ? () => sorte() < forca : /** @param {number} i */ (i) => dia[i] % 7 >= 1 && dia[i] % 7 < 1 + forca;
    const fora = new Set(alvo.filter(some));
    return { base: recortar(base, todas.filter((i) => !fora.has(i))), afetados: [...fora] };
  }
  if (nome === 'repetido') {
    const copias = alvo.filter(() => sorte() < forca);
    return { base: recortar(base, [...todas, ...copias]), afetados: copias };
  }

  const nova = recortar(base, todas);
  const recua = /** @param {number} i @param {string[]} colunas @param {number} d */ (i, colunas, d) => {
    for (const c of colunas) if (nova[c][i] !== N16) nova[c][i] -= d;
  };
  const soma = /** @param {number} i @param {string[]} colunas @param {number} h */ (i, colunas, h) => {
    for (const c of colunas) if (nova[c][i] !== N16) nova[c][i] += h;
  };
  const afetados = [];
  for (const i of alvo) {
    if (ficha.unidade === 'parte' && sorte() >= forca) continue;
    afetados.push(i);
    // o dia do evento fica onde está; o que aconteceu antes dele recua, e a espera cresce
    if (nome === 'transito') {
      recua(i, ['diaCompra', 'diaAprovacao', 'diaPostagem', 'diaPrometido'], forca);
      soma(i, ['hEntrega'], 24 * forca);
    } else if (nome === 'preparo') {
      recua(i, ['diaCompra', 'diaAprovacao', 'diaPrometido'], forca);
      soma(i, ['hPostagem', 'hEntrega'], 24 * forca);
    } else if (nome === 'promessa') {
      nova.diaPrometido[i] -= forca;
    } else if (nome === 'pagamento') {
      recua(i, ['diaCompra', 'diaPrometido'], 2);
      soma(i, ['hAprovacao', 'hPostagem', 'hEntrega'], 48);
    } else if (nome === 'carimbo') {
      nova.hAprovacao[i] += 60;
    } else if (nome === 'produto') {
      nova.nota[i] = 1;
    } else if (nome === 'nao_entregue') {
      nova.diaEntrega[i] = N16;
      nova.hEntrega[i] = N16;
      if (sorte() < 0.8) nova.nota[i] = 1;
    } else if (nome === 'preco') {
      nova.valor[i] = Math.round(nova.valor[i] * 0.2);
    }
  }
  return { base: nova, afetados };
}
