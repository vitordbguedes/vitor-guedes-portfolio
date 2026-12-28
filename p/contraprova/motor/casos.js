// @ts-check
import { ateODia, primeiroDia, ultimoDia } from './base.js';
import { lerSemana, reler } from './carta.js';
import { METRICAS, NOMES, serieSemanal } from './catalogo.js';
import { investigar, vigiar } from './contraprovas.js';
import { propor } from './acao.js';
import { filtrar } from './onde.js';

/** Semanas de histórico que o fluxo pede ao banco. */
export const HISTORICO = 30;
/** Um desvio que aparece em 4 das últimas 5 semanas vira novo patamar. */
const PATAMAR = { vezes: 4, em: 5 };
/** Semanas seguidas dentro da faixa para dizer que voltou. */
const VOLTA = 2;

/**
 * O que o fluxo lembra entre uma semana e outra. Cabe em duas tabelas do banco.
 *
 * @typedef {'aberto'|'voltou'|'novo_patamar'} Estado
 * @typedef {ReturnType<typeof investigar> & { acao: import('./acao.js').Acao }} Laudo
 * @typedef {{ id: string, metrica: import('./catalogo.js').NomeMetrica, sentido: string, abriu: number, estado: Estado, fechou: number | null, semanas: number[], dentro: number, laudos: Laudo[], filtros: import('./onde.js').Filtro[], nivel: string }} Caso
 * @typedef {{ foras: Record<string, number[]>, casos: Caso[] }} Memoria
 */

/** @returns {Memoria} */
export const memoriaVazia = () => ({ foras: Object.fromEntries(NOMES.map((n) => [n, []])), casos: [] });

/**
 * Lê as seis cartas da semana e diz quais pedem investigação.
 * @param {import('./base.js').Base} base pedidos como se conhecia no fim da semana
 * @param {number} semana
 * @param {Record<string, number[]>} foras semanas fora da faixa que não entram na referência
 * @returns {Lida[]}
 *
 * @typedef {{ metrica: import('./catalogo.js').NomeMetrica, leitura: import('./carta.js').Leitura, achado: ReturnType<typeof vigiar> }} Lida
 */
export function lerCartas(base, semana, foras) {
  return NOMES.flatMap((nome) => {
    const metrica = METRICAS[nome];
    const leitura = lerSemana(metrica, serieSemanal(base, metrica, semana), semana, new Set(foras[nome]));
    return leitura ? [{ metrica: nome, leitura, achado: vigiar(base, metrica, leitura) }] : [];
  });
}

/**
 * Investiga e propõe a ação.
 * @param {import('./base.js').Base} base
 * @param {Lida} lida
 * @returns {Laudo | null}
 */
export function laudar(base, { metrica, leitura, achado }) {
  if (!achado) return null;
  const investigado = investigar(base, METRICAS[metrica], leitura, achado);
  return { ...investigado, acao: propor(base, METRICAS[metrica], investigado) };
}

/**
 * Atualiza a memória depois da semana: abre, continua ou fecha cada caso.
 * @param {Memoria} memoria é atualizada aqui
 * @param {number} semana
 * @param {Lida[]} lidas
 * @param {(Laudo | null)[]} laudos na mesma ordem das leituras
 * @returns {(Caso | null)[]} o caso de cada métrica nesta semana
 */
export function atualizar(memoria, semana, lidas, laudos) {
  return lidas.map(({ metrica, leitura, achado }, k) => {
    let caso = memoria.casos.find((c) => c.metrica === metrica && c.estado === 'aberto') ?? null;
    if (leitura.fora) memoria.foras[metrica].push(semana);
    if (!achado) {
      if (caso && ++caso.dentro >= VOLTA) fechar(caso, 'voltou', semana);
      return caso;
    }
    if (caso && caso.sentido !== achado.leitura.sentido) {
      fechar(caso, 'voltou', semana);
      caso = null;
    }
    if (!caso) {
      caso = { id: `${metrica}-${semana}`, metrica, sentido: achado.leitura.sentido, abriu: semana, estado: 'aberto', fechou: null, semanas: [], dentro: 0, laudos: [], filtros: [], nivel: '' };
      memoria.casos.push(caso);
    }
    const laudo = laudos[k];
    caso.semanas.push(semana);
    if (laudo) caso.laudos.push(laudo);
    Object.assign(caso, { dentro: 0, filtros: achado.onde.filtros.filter((f) => f.valores.length), nivel: achado.nivel });
    const recentes = caso.semanas.filter((s) => s > semana - PATAMAR.em);
    if (achado.nivel === 'total' && recentes.length >= PATAMAR.vezes) {
      // não é mais desvio: é o novo normal, e as semanas voltam para a referência
      fechar(caso, 'novo_patamar', semana);
      memoria.foras[metrica] = memoria.foras[metrica].filter((s) => !recentes.includes(s));
    }
    return caso;
  });
}

/** @param {Caso} caso @param {Estado} estado @param {number} semana */
const fechar = (caso, estado, semana) => Object.assign(caso, { estado, fechou: semana });

/**
 * Mede o retorno de um caso: o indicador do recorte, na régua de antes do problema.
 * @param {import('./base.js').Base} base
 * @param {Pick<Caso, 'metrica'|'filtros'|'sentido'> & { leitura: import('./carta.js').Leitura }} caso
 * @param {number} semana
 */
export function medirRetorno(base, caso, semana) {
  const metrica = METRICAS[caso.metrica];
  const serie = serieSemanal(base, metrica, semana, filtrar(base, caso.filtros));
  const leitura = reler(metrica, serie, { ...caso.leitura, semana });
  if (!leitura) return null;
  const pior = leitura.fora && leitura.sentido === caso.sentido;
  return { semana, valor: leitura.valor, esperado: leitura.esperado, inferior: leitura.inferior, superior: leitura.superior, desvios: leitura.desvios, voltou: !pior };
}

/**
 * Refaz a história semana a semana, sem olhar o futuro.
 * @param {import('./base.js').Base} base base completa
 * @param {number} de
 * @param {number} ate
 */
export function refazer(base, de, ate) {
  const memoria = memoriaVazia();
  const semanas = [];
  for (let s = de; s <= ate; s++) {
    const sabido = ateODia(base, ultimoDia(s), primeiroDia(Math.max(0, s - HISTORICO)));
    const lidas = lerCartas(sabido, s, memoria.foras);
    const casos = atualizar(memoria, s, lidas, lidas.map((l) => laudar(sabido, l)));
    semanas.push({ semana: s, metricas: lidas.map((l, k) => ({ metrica: l.metrica, leitura: l.leitura, nivel: l.achado?.nivel ?? null, caso: casos[k]?.id ?? null })) });
  }
  return { semanas, casos: memoria.casos };
}
