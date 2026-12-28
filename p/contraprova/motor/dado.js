// @ts-check
import { NULO } from './base.js';
import { ehFeriado } from './calendario.js';
import { LARGURA, reler } from './carta.js';
import { linhasPorSemana, serieSemanal, valorDe } from './catalogo.js';
import { mediana } from './estatistica.js';

const N16 = NULO.Int16Array;
/** Um dia com menos disto do volume normal para o mesmo dia da semana é um buraco no registro. */
const BURACO = 0.2;
/** Só procura buraco onde o normal é ter volume. */
const VOLUME_MINIMO = 20;
/** Prazo, em dias corridos, em que a maior parte dos pedidos já foi postada. */
const PRAZO_DE_POSTAGEM = 3;
/** Diferença mínima para uma inconsistência contar. Coincidência acontece: em dia de promoção, dois clientes levam o mesmo item na mesma hora. */
const PISO = 0.03;

/**
 * @typedef {{ dia: number, observado: number, esperado: number }} Buraco
 * @typedef {{ tipo: 'buraco'|'cronologia'|'repetidos'|'conciliacao', observado: number, esperado: number, desvios: number, dias?: Buraco[], pedidos?: number }} Falha
 * @typedef {{ medido: boolean, observado: number, esperado: number, desvios: number, mudou: boolean }} PassoSeguinte
 * @typedef {{ falhas: Falha[], passo: PassoSeguinte | null, corrigido: import('./carta.js').Leitura | null, explica: boolean }} Conferencia
 */

/**
 * Inconsistências do registro que mexem no indicador sem que o negócio tenha mudado.
 * Cada uma tem o dia em que aparece e as métricas que estraga.
 * @type {{ tipo: 'cronologia'|'conciliacao', dia: string, afeta: string[], vale: (b: import('./base.js').Base, i: number) => boolean, errado: (b: import('./base.js').Base, i: number) => boolean }[]}
 */
const REGRAS = [
  {
    // a loja só posta depois do pagamento aprovado: postar antes diz que a aprovação foi carimbada tarde
    tipo: 'cronologia', dia: 'diaAprovacao', afeta: ['aprovacao'],
    vale: (b, i) => b.hPostagem[i] !== N16 && b.hAprovacao[i] !== N16,
    errado: (b, i) => b.hPostagem[i] < b.hAprovacao[i],
  },
  {
    tipo: 'cronologia', dia: 'diaEntrega', afeta: ['tempo', 'atraso'],
    vale: (b, i) => b.hPostagem[i] !== N16 && b.hEntrega[i] !== N16,
    errado: (b, i) => b.hEntrega[i] < b.hPostagem[i],
  },
  {
    tipo: 'conciliacao', dia: 'diaCompra', afeta: ['receita'],
    vale: () => true,
    errado: (b, i) => Math.abs(b.valor[i] - b.pago[i]) > 100,
  },
];

/** @param {ArrayLike<number>} coluna @param {number} de @param {number} ate */
function porDia(coluna, de, ate) {
  const conta = new Int32Array(ate - de + 1);
  for (let i = 0; i < coluna.length; i++) if (coluna[i] >= de && coluna[i] <= ate) conta[coluna[i] - de]++;
  return conta;
}

/**
 * Dias da semana em que o evento quase não foi registrado.
 * @param {import('./base.js').Base} base
 * @param {string} coluna
 * @param {number} semana
 * @returns {Buraco[]}
 */
export function buracos(base, coluna, semana) {
  const de = Math.max(0, (semana - 8) * 7);
  const conta = porDia(base[coluna], de, semana * 7 + 6);
  // compra acontece em feriado; aprovação, postagem e entrega não
  const parado = /** @param {number} d */ (d) => coluna !== 'diaCompra' && ehFeriado(d);
  const achados = [];
  for (let dia = semana * 7; dia < semana * 7 + 7; dia++) {
    if (parado(dia)) continue;
    const iguais = [];
    for (let d = dia - 7; d >= de; d -= 7) if (!parado(d)) iguais.push(conta[d - de]);
    const esperado = mediana(iguais);
    if (esperado >= VOLUME_MINIMO && conta[dia - de] < BURACO * esperado) achados.push({ dia, observado: conta[dia - de], esperado });
  }
  return achados;
}

/**
 * Pedidos idênticos em tudo: valor, loja, destino, dia e todos os tempos.
 * @param {import('./base.js').Base} base
 * @param {number[]} linhas
 * @returns {number[]} as cópias, sem a primeira de cada grupo
 */
function copias(base, linhas) {
  const vistos = new Set();
  return linhas.filter((i) => {
    const chave = `${base.valor[i]}|${base.loja[i]}|${base.uf[i]}|${base.diaCompra[i]}|${base.hAprovacao[i]}|${base.hPostagem[i]}|${base.hEntrega[i]}|${base.pagamento[i]}`;
    if (vistos.has(chave)) return true;
    vistos.add(chave);
    return false;
  });
}

/**
 * Confere se o indicador saiu da faixa porque o registro falhou.
 *
 * Três perguntas: há dia sem registro, há registro impossível, e o passo seguinte da
 * operação sentiu? Depois refaz a leitura sem as falhas. Se ela volta para a faixa, o
 * negócio não mudou.
 *
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @returns {Conferencia}
 */
export function conferirDado(base, metrica, leitura) {
  const { semana, referencia } = leitura;
  const linhas = linhasPorSemana(base, metrica);
  /** @type {Falha[]} */
  const falhas = [];
  /** @type {Set<number>} */
  const suspeitas = new Set();

  const vazios = buracos(base, metrica.dia, semana);
  if (vazios.length) {
    const observado = vazios.reduce((s, d) => s + d.observado, 0), esperado = vazios.reduce((s, d) => s + d.esperado, 0);
    falhas.push({ tipo: 'buraco', dias: vazios, observado, esperado, desvios: (observado - esperado) / Math.sqrt(Math.max(1, esperado)) });
  }

  if (metrica.tipo === 'soma') {
    const taxas = referencia.map((s) => copias(base, linhas.get(s) ?? []).length / Math.max(1, linhas.get(s)?.length ?? 0));
    const agora = linhas.get(semana) ?? [];
    const repetidos = copias(base, agora);
    const f = compararTaxa(repetidos.length, agora.length, mediana(taxas));
    if (f.fora) {
      repetidos.forEach((i) => suspeitas.add(i));
      falhas.push({ tipo: 'repetidos', observado: repetidos.length / agora.length, esperado: mediana(taxas), desvios: f.desvios, pedidos: repetidos.length });
    }
  }

  for (const regra of REGRAS.filter((r) => r.afeta.includes(metrica.nome))) {
    const conta = /** @param {number} s */ (s) => {
      const l = (linhas.get(s) ?? []).filter((i) => regra.vale(base, i));
      return { n: l.length, erradas: l.filter((i) => regra.errado(base, i)) };
    };
    const antes = referencia.map(conta).filter((x) => x.n > 0).map((x) => x.erradas.length / x.n);
    const agora = conta(semana);
    const esperado = antes.length ? mediana(antes) : 0;
    const f = compararTaxa(agora.erradas.length, agora.n, esperado);
    if (!f.fora) continue;
    agora.erradas.forEach((i) => suspeitas.add(i));
    falhas.push({ tipo: regra.tipo, observado: agora.erradas.length / agora.n, esperado, desvios: f.desvios, pedidos: agora.erradas.length });
  }

  const passo = metrica.nome === 'aprovacao' ? passoSeguinte(base, leitura) : null;
  const corrigido = falhas.length ? semFalhas(base, metrica, leitura, vazios, suspeitas) : null;
  // a aprovação tem prova própria: se foi mesmo o pagamento, a postagem teria atrasado junto
  const explica = falhas.length > 0 && (passo?.medido ? !passo.mudou : !!corrigido && !corrigido.fora && Math.abs(corrigido.desvios) <= Math.abs(leitura.desvios) / 2);
  return { falhas, passo, corrigido, explica };
}

/** @param {number} casos @param {number} n @param {number} esperada */
function compararTaxa(casos, n, esperada) {
  const p = Math.max(esperada, 0.002);
  const desvios = n ? (casos / n - p) / Math.sqrt((p * (1 - p)) / n) : 0;
  return { desvios, fora: desvios > LARGURA && casos / n - esperada > PISO };
}

/**
 * O passo seguinte da operação sentiu? Compara a parte dos pedidos postada em até 3 dias
 * da compra, só para compras que já tiveram esses 3 dias.
 * @param {import('./base.js').Base} base
 * @param {import('./carta.js').Leitura} leitura
 * @returns {PassoSeguinte}
 */
function passoSeguinte(base, leitura) {
  const serie = Array.from({ length: leitura.semana + 1 }, (_, s) => ({ semana: s, numerador: 0, denominador: 0, quadrados: 0 }));
  for (let i = 0; i < base.n; i++) {
    const p = serie[Math.floor((base.diaCompra[i] + PRAZO_DE_POSTAGEM) / 7)];
    if (!p) continue;
    p.denominador++;
    if (base.diaPostagem[i] !== N16 && base.diaPostagem[i] - base.diaCompra[i] <= PRAZO_DE_POSTAGEM) p.numerador++;
  }
  const l = reler(POSTADOS, serie, leitura);
  if (!l) return { medido: false, observado: NaN, esperado: NaN, desvios: 0, mudou: false };
  return { medido: true, observado: l.valor, esperado: l.esperado, desvios: l.desvios, mudou: l.fora && l.ruim };
}

/** @type {import('./catalogo.js').Metrica} */
const POSTADOS = { nome: 'aprovacao', tipo: 'taxa', frente: 'entrega', dia: '', melhor: 'sobe', piso: 0.05, parcela: () => 0 };

/**
 * Refaz a leitura da semana sem as falhas: dia sem registro recebe o volume normal, e
 * pedido repetido ou impossível sai da conta.
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @param {Buraco[]} vazios
 * @param {Set<number>} suspeitas
 */
function semFalhas(base, metrica, leitura, vazios, suspeitas) {
  const dias = new Set(vazios.map((v) => v.dia));
  const serie = serieSemanal(base, metrica, leitura.semana, (i) => !suspeitas.has(i) && !dias.has(base[metrica.dia][i]));
  if (metrica.tipo === 'soma') {
    const agora = serie[leitura.semana];
    const porPedido = valorDe(metrica, agora) / Math.max(1, agora.denominador);
    agora.numerador += vazios.reduce((t, v) => t + v.esperado, 0) * porPedido;
  }
  return reler(metrica, serie, leitura);
}
