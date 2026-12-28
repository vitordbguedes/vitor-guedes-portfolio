// @ts-check
import { data, diaDe } from './base.js';

/**
 * Datas que mudam venda, postagem, entrega e pagamento sem que nada tenha quebrado.
 * Tudo é calculado, então vale para qualquer ano.
 *
 * feriado: banco, loja e transportadora param. Explica buraco de postagem, entrega e aprovação.
 * comercial: a compra sobe perto da data. Explica pico de pedido e de receita.
 *
 * @typedef {{ dia: number, id: string, tipo: 'feriado'|'comercial', antes: number, depois: number }} Evento
 */

/** Domingo de Páscoa pelo algoritmo de Meeus. @param {number} ano */
function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return diaDe(`${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`);
}

/** O n-ésimo dia da semana de um mês (0 = segunda). @param {number} ano @param {number} mes @param {number} semana @param {number} n */
function enesimo(ano, mes, semana, n) {
  const primeiro = diaDe(`${ano}-${String(mes).padStart(2, '0')}-01`);
  const desloca = (semana - (((primeiro % 7) + 7) % 7) + 7) % 7;
  return primeiro + desloca + 7 * (n - 1);
}

/** @param {number} ano @returns {Evento[]} */
export function eventosDoAno(ano) {
  const p = pascoa(ano);
  const fixo = /** @param {string} md */ (md) => diaDe(`${ano}-${md}`);
  /** @type {[number, string][]} */
  const feriados = [
    [fixo('01-01'), 'confraternizacao'], [p - 48, 'carnaval'], [p - 47, 'carnaval'], [p - 46, 'cinzas'],
    [p - 2, 'sexta_santa'], [fixo('04-21'), 'tiradentes'], [fixo('05-01'), 'trabalho'], [p + 60, 'corpus_christi'],
    [fixo('09-07'), 'independencia'], [fixo('10-12'), 'aparecida'], [fixo('11-02'), 'finados'],
    [fixo('11-15'), 'republica'], [fixo('12-25'), 'natal'],
  ];
  // Black Friday: sexta depois da quarta quinta de novembro
  const blackFriday = enesimo(ano, 11, 3, 4) + 1;
  /** @type {[number, string, number, number][]} */
  const comerciais = [
    [enesimo(ano, 5, 6, 2), 'dia_das_maes', 14, 0], [fixo('06-12'), 'dia_dos_namorados', 10, 0],
    [enesimo(ano, 8, 6, 2), 'dia_dos_pais', 10, 0], [fixo('10-12'), 'dia_das_criancas', 10, 0],
    [blackFriday, 'black_friday', 1, 4], [fixo('12-25'), 'natal', 18, 0],
  ];
  return [
    ...feriados.map(([dia, id]) => ({ dia, id, tipo: /** @type {const} */ ('feriado'), antes: 0, depois: 0 })),
    ...comerciais.map(([dia, id, antes, depois]) => ({ dia, id, tipo: /** @type {const} */ ('comercial'), antes, depois })),
  ].sort((a, b) => a.dia - b.dia);
}

/**
 * Eventos cuja janela de influência toca o intervalo.
 * @param {number} de
 * @param {number} ate
 * @returns {Evento[]}
 */
export function eventosEntre(de, ate) {
  const anos = new Set([data(de - 1), data(ate + 20)].map((d) => Number(d.slice(0, 4))));
  return [...anos].flatMap(eventosDoAno).filter((e) => e.dia - e.antes <= ate && e.dia + e.depois >= de);
}

/** @param {number} dia */
export const ehFeriado = (dia) => eventosEntre(dia, dia).some((e) => e.tipo === 'feriado' && e.dia === dia);
