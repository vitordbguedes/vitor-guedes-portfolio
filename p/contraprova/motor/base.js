// @ts-check
/**
 * Base: os pedidos em colunas. Cada coluna é um vetor de números, o que deixa a mesma
 * conta rodar no n8n, nos testes e no navegador em milissegundos.
 *
 * Dia zero: segunda-feira, 02/01/2017. Semana = dia / 7, de segunda a domingo.
 */

export const NULO = { Int16Array: -32768, Int32Array: -2147483648, Uint8Array: 255, Uint16Array: 65535 };
const NULO16 = NULO.Int16Array;

/** Ordem e tipo de cada coluna no arquivo compacto. */
export const COLUNAS = [
  { nome: 'valor', tipo: Int32Array }, // centavos
  { nome: 'pago', tipo: Int32Array }, // centavos
  { nome: 'diaCompra', tipo: Int16Array },
  { nome: 'diaAprovacao', tipo: Int16Array },
  { nome: 'diaPostagem', tipo: Int16Array },
  { nome: 'diaEntrega', tipo: Int16Array },
  { nome: 'diaPrometido', tipo: Int16Array },
  { nome: 'hAprovacao', tipo: Int16Array },
  { nome: 'hPostagem', tipo: Int16Array },
  { nome: 'hEntrega', tipo: Int16Array },
  { nome: 'diaNotaEnviada', tipo: Int16Array },
  { nome: 'diaNota', tipo: Int16Array },
  { nome: 'loja', tipo: Uint16Array },
  { nome: 'uf', tipo: Uint8Array },
  { nome: 'ufLoja', tipo: Uint8Array },
  { nome: 'categoria', tipo: Uint8Array },
  { nome: 'pagamento', tipo: Uint8Array },
  { nome: 'itens', tipo: Uint8Array },
  { nome: 'nota', tipo: Uint8Array },
];

/** Colunas que só existem depois que o evento acontece, e o dia que as revela. */
const REVELADO_POR = {
  diaAprovacao: ['hAprovacao'],
  diaPostagem: ['hPostagem'],
  diaEntrega: ['hEntrega'],
  diaNota: ['nota', 'diaNotaEnviada'],
};

/**
 * @typedef {{ n: number, [coluna: string]: any }} Base
 * @typedef {{ linhas: number, uf: string[], ufLoja: string[], categoria: string[], loja: string[], pagamento: string[] }} Dicionario
 */

/**
 * Lê o arquivo compacto já descompactado.
 * @param {ArrayBuffer} buffer
 * @param {number} linhas
 * @returns {Base}
 */
export function lerBase(buffer, linhas) {
  /** @type {Base} */
  const base = { n: linhas };
  let pos = 0;
  for (const { nome, tipo } of COLUNAS) {
    base[nome] = new tipo(buffer, pos, linhas);
    pos += linhas * tipo.BYTES_PER_ELEMENT;
  }
  return base;
}

/**
 * Lê as colunas que o banco devolve em JSON (negocio.colunas).
 * @param {{ n: number, [coluna: string]: any }} json
 * @returns {Base}
 */
export function lerColunas(json) {
  /** @type {Base} */
  const base = { n: json.n };
  for (const { nome, tipo } of COLUNAS) {
    const coluna = new tipo(json.n), nulo = NULO[/** @type {'Int16Array'} */ (tipo.name)];
    for (let i = 0; i < json.n; i++) coluna[i] = json[nome][i] ?? nulo;
    base[nome] = coluna;
  }
  return base;
}

/**
 * Cópia da base com o que se sabia no fim do dia `ate`. Um pedido entregue depois disso
 * aparece como ainda não entregue. É o que impede o replay de olhar o futuro.
 * @param {Base} base
 * @param {number} ate
 * @param {number} [desde] descarta pedidos sem nenhum evento a partir deste dia
 * @returns {Base}
 */
export function ateODia(base, ate, desde = -10000) {
  const fica = [];
  for (let i = 0; i < base.n; i++) {
    if (base.diaCompra[i] > ate) continue;
    if (desde > -10000) {
      let ultimo = base.diaCompra[i];
      for (const dia of ['diaAprovacao', 'diaEntrega', 'diaNota']) {
        const d = base[dia][i];
        if (d !== NULO16 && d > ultimo) ultimo = d;
      }
      if (ultimo < desde) continue;
    }
    fica.push(i);
  }
  const recorte = recortar(base, fica);
  for (const [dia, colunas] of Object.entries(REVELADO_POR)) {
    const d = recorte[dia];
    for (let i = 0; i < recorte.n; i++) {
      if (d[i] === NULO16 || d[i] <= ate) continue;
      d[i] = NULO16;
      for (const c of colunas) recorte[c][i] = NULO[/** @type {'Int16Array'} */ (recorte[c].constructor.name)];
    }
  }
  return recorte;
}

/**
 * Cópia só das linhas pedidas.
 * @param {Base} base
 * @param {ArrayLike<number>} linhas
 * @returns {Base}
 */
export function recortar(base, linhas) {
  /** @type {Base} */
  const nova = { n: linhas.length };
  for (const { nome, tipo } of COLUNAS) {
    const de = base[nome];
    const para = new tipo(linhas.length);
    for (let i = 0; i < linhas.length; i++) para[i] = de[linhas[i]];
    nova[nome] = para;
  }
  return nova;
}

/** @param {number} semana */
export const primeiroDia = (semana) => semana * 7;
/** @param {number} semana */
export const ultimoDia = (semana) => semana * 7 + 6;

const DIA_ZERO = Date.UTC(2017, 0, 2);
/** @param {number} dia @returns {string} AAAA-MM-DD */
export const data = (dia) => new Date(DIA_ZERO + dia * 864e5).toISOString().slice(0, 10);
/** @param {string} iso */
export const diaDe = (iso) => Math.round((Date.parse(iso + 'T00:00:00Z') - DIA_ZERO) / 864e5);
