// @ts-check
import { desvioPelaAmplitude, desvioPelaMediana, inclinacao, mediana } from './estatistica.js';
import { valorDe } from './catalogo.js';

/** Semanas normais que formam a linha central. */
export const JANELA = 8;
/** Semanas normais usadas para medir o vaivém. São mais, porque ruído medido em 8 pontos erra muito. */
const JANELA_DO_RUIDO = 16;
/** Até onde voltar para achar semanas normais. */
const ALCANCE = 30;
/** Largura da faixa em desvios, o padrão das cartas de controle desde Shewhart. */
export const LARGURA = 3;
/** Quanto da tendência recente é levado para a frente nas métricas de volume. */
const TENDENCIA = 0.5;
/** A tendência não é projetada por mais que isso quando a referência fica congelada. */
const PROJECAO = 2;
/** Um desvio vira novo patamar quando aparece em 4 das últimas 5 semanas, no mesmo sentido. */
const PATAMAR = { vezes: 4, em: 5 };
/** A mediana de 8 semanas também erra: este fator soma esse erro à largura da faixa. */
const ERRO_DO_CENTRO = Math.sqrt(1 + Math.PI / 2 / JANELA);

/**
 * @typedef {{
 *   semana: number, valor: number, esperado: number, inferior: number, superior: number,
 *   desvios: number, fora: boolean, sentido: 'acima'|'abaixo', ruim: boolean,
 *   referencia: number[], normais: number[]
 * }} Leitura
 *
 * referencia: as 8 semanas da linha central. normais: as até 16 semanas que medem o vaivém.
 */

/**
 * Carta de controle robusta: compara a semana com as 8 semanas normais anteriores.
 * Semana já marcada como fora não entra na referência, porque a crise não pode virar régua.
 *
 * Taxas somam a variação entre semanas ao erro da amostra (p' de Laney). Volumes são
 * medidos em escala logarítmica, com metade da tendência recente.
 *
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./catalogo.js').Ponto[]} serie
 * @param {number} semana
 * @param {Set<number>} [foras]
 * @returns {Leitura | null} null quando ainda não há 8 semanas de referência
 */
export function lerSemana(metrica, serie, semana, foras = new Set()) {
  if (!serie[semana]?.denominador) return null;
  /** @type {number[]} */
  const normais = [];
  for (let s = semana - 1; s >= Math.max(0, semana - ALCANCE) && normais.length < JANELA_DO_RUIDO; s--)
    if (!foras.has(s) && serie[s].denominador >= 30) normais.unshift(s);
  const referencia = normais.slice(-JANELA);
  if (referencia.length < JANELA) return null;

  const escala = ESCALAS[metrica.tipo](metrica, serie, semana, referencia);
  const y = normais.map((s) => escala.ler(s));
  const passo = Math.min(semana, normais[normais.length - 1] + PROJECAO);
  const b = metrica.tipo === 'soma' ? inclinacao(referencia, y.slice(-JANELA)) * TENDENCIA : 0;
  const centro = metrica.tipo === 'soma'
    ? mediana(referencia.map((s) => escala.ler(s) + b * (passo - s)))
    : mediana(referencia.map((s) => escala.ler(s)));
  // cada semana normal em unidades do próprio erro de amostra: 1 é o vaivém do acaso
  const z = normais.map((s, k) => (y[k] - centro - b * (s - passo)) / escala.erro(s, centro));
  const vaivem = Math.max(desvioPelaAmplitude(z), desvioPelaMediana(z.slice(-JANELA)));
  const desvio = escala.erro(semana, centro) * Math.max(escala.minimo, vaivem) * ERRO_DO_CENTRO;

  const valor = valorDe(metrica, serie[semana]);
  const esperado = escala.voltar(centro);
  const desvios = (escala.ler(semana) - centro) / desvio;
  const distancia = metrica.tipo === 'soma' ? Math.abs(valor / esperado - 1) : Math.abs(valor - esperado);
  const sentido = desvios >= 0 ? 'acima' : 'abaixo';
  return {
    semana, valor, esperado,
    inferior: escala.voltar(centro - LARGURA * desvio),
    superior: escala.voltar(centro + LARGURA * desvio),
    desvios, sentido, referencia, normais,
    fora: Math.abs(desvios) > LARGURA && distancia >= metrica.piso,
    ruim: (sentido === 'acima') === (metrica.melhor === 'desce'),
  };
}

/**
 * Lê de novo a mesma semana, com as mesmas semanas de referência, sobre outra série: sem um
 * recorte, sem um dia, sem os registros suspeitos. É a base das contraprovas.
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./catalogo.js').Ponto[]} serie
 * @param {Leitura} leitura
 */
export function reler(metrica, serie, leitura) {
  const normais = new Set(leitura.normais);
  const foras = new Set(serie.map((_, s) => s).filter((s) => !normais.has(s)));
  return lerSemana(metrica, serie, leitura.semana, foras);
}

/**
 * Como cada tipo de métrica é lido: a escala em que a conta é feita, o caminho de volta e
 * o erro que a amostra da semana teria se nada além do acaso variasse.
 *
 * @typedef {{ ler: (s: number) => number, voltar: (y: number) => number, erro: (s: number, centro: number) => number, minimo: number }} Escala
 * @type {Record<'soma'|'taxa'|'media', (m: import('./catalogo.js').Metrica, serie: import('./catalogo.js').Ponto[], semana: number, ref: number[]) => Escala>}
 */
const ESCALAS = {
  soma: (_, serie, _s, ref) => {
    const porUnidade = mediana(ref.map((s) => serie[s].quadrados / serie[s].numerador));
    return {
      ler: (s) => Math.log(serie[s].numerador),
      voltar: Math.exp,
      erro: (s) => Math.sqrt(porUnidade / serie[s].numerador),
      minimo: 1,
    };
  },
  taxa: (m, serie) => ({
    ler: (s) => valorDe(m, serie[s]),
    voltar: (y) => Math.min(1, Math.max(0, y)),
    erro: (s, centro) => {
      const p = Math.min(0.995, Math.max(centro, 0.005));
      return Math.sqrt((p * (1 - p)) / serie[s].denominador);
    },
    minimo: 1,
  }),
  media: (m, serie, _s, ref) => {
    const espalhamento = mediana(ref.map((s) => {
      const p = serie[s], media = p.numerador / p.denominador;
      return Math.sqrt(Math.max(0, p.quadrados / p.denominador - media * media));
    }));
    return {
      ler: (s) => valorDe(m, serie[s]),
      voltar: (y) => Math.max(0, y),
      erro: (s) => espalhamento / Math.sqrt(serie[s].denominador),
      minimo: 1,
    };
  },
};

/**
 * Lê as semanas em ordem, como o fluxo faz a cada segunda-feira.
 *
 * Quando o desvio se repete em 4 de 5 semanas, ele deixou de ser desvio: as semanas voltam
 * para a referência e a leitura sai marcada como novo patamar, que é um pedido de decisão.
 *
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./catalogo.js').Ponto[]} serie
 * @param {number} de
 * @param {number} ate
 * @returns {(Leitura & { patamar: boolean })[]}
 */
export function lerTodas(metrica, serie, de, ate) {
  const foras = new Set();
  /** @type {(Leitura & { patamar: boolean })[]} */
  const leituras = [];
  for (let s = de; s <= ate; s++) {
    const l = lerSemana(metrica, serie, s, foras);
    if (!l) continue;
    let patamar = false;
    if (l.fora) {
      foras.add(s);
      const iguais = [...foras].filter((x) => x > s - PATAMAR.em && (x === s || leituras.find((y) => y.semana === x)?.sentido === l.sentido));
      if (iguais.length >= PATAMAR.vezes) {
        iguais.forEach((x) => foras.delete(x));
        patamar = true;
      }
    }
    leituras.push({ ...l, patamar });
  }
  return leituras;
}
