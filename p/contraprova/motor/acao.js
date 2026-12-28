// @ts-check
import { NULO, ultimoDia } from './base.js';
import { METRICAS, linhasPorSemana } from './catalogo.js';
import { mediana, quantil } from './estatistica.js';
import { filtrar } from './onde.js';

const N16 = NULO.Int16Array;

/**
 * Da causa para a ação: quem é o dono, até quando, e o número que a pessoa precisa para
 * decidir. A recomendação é calculada com os pedidos do caso, não escrita por IA.
 *
 * @typedef {'checkout'|'logistica'|'lojas'|'pagamentos'|'dados'|'catalogo'|'atendimento'|'comercial'|'precos'|'planejamento'} Area
 * @typedef {{ area: Area, acao: string, prazoDias: number, numeros: Record<string, any> }} Acao
 */

/** @type {Record<string, { area: Area, acao: string, prazoDias: number }>} */
const ROTEIRO = {
  promessa: { area: 'checkout', acao: 'rever_prazo', prazoDias: 2 },
  transito: { area: 'logistica', acao: 'cobrar_transporte', prazoDias: 2 },
  preparo: { area: 'lojas', acao: 'destravar_postagem', prazoDias: 2 },
  lentidao: { area: 'pagamentos', acao: 'abrir_chamado_pagamento', prazoDias: 1 },
  meio: { area: 'pagamentos', acao: 'acompanhar_meio', prazoDias: 7 },
  registro: { area: 'dados', acao: 'reprocessar_registro', prazoDias: 1 },
  entrega: { area: 'atendimento', acao: 'procurar_quem_nao_recebeu', prazoDias: 1 },
  experiencia: { area: 'catalogo', acao: 'revisar_produto', prazoDias: 3 },
  ticket: { area: 'precos', acao: 'conferir_preco', prazoDias: 1 },
  pedidos: { area: 'comercial', acao: 'falar_com_lojas', prazoDias: 3 },
  venda_por_loja: { area: 'comercial', acao: 'falar_com_lojas', prazoDias: 3 },
  lojas: { area: 'comercial', acao: 'falar_com_lojas', prazoDias: 3 },
  calendario: { area: 'planejamento', acao: 'guardar_para_o_proximo_ano', prazoDias: 30 },
  mistura: { area: 'comercial', acao: 'acompanhar_mistura', prazoDias: 7 },
  mais_de_uma: { area: 'planejamento', acao: 'investigar_a_mao', prazoDias: 2 },
};

/** O atraso que a operação aceita ao escolher um prazo novo. */
const ATRASO_ACEITO = 0.03;

/**
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {ReturnType<typeof import('./contraprovas.js').investigar>} caso
 * @returns {Acao}
 */
export function propor(base, metrica, caso) {
  const { parecer, leitura, onde } = caso;
  const causa = parecer.firmeza === 'inconclusiva' ? 'mais_de_uma' : parecer.causa;
  // desvio para o lado bom não pede correção: pede entender o que deu certo
  const roteiro = !leitura.ruim && causa !== 'registro' && causa !== 'calendario'
    ? { area: /** @type {Area} */ ('planejamento'), acao: 'entender_o_ganho', prazoDias: 7 }
    : ROTEIRO[causa] ?? ROTEIRO.mais_de_uma;
  const dentro = filtrar(base, onde.filtros.filter((f) => f.valores.length));
  const hoje = ultimoDia(leitura.semana);
  const semana = (linhasPorSemana(base, metrica).get(leitura.semana) ?? []).filter(dentro);
  const conta = CONTAS[roteiro.acao];
  return {
    ...roteiro,
    numeros: {
      expostos: semana.length,
      valorExposto: Math.round(semana.reduce((s, i) => s + base.valor[i], 0) / 100),
      ...(conta ? conta(base, semana, dentro, hoje, caso) : {}),
    },
  };
}

/** @type {Record<string, (b: import('./base.js').Base, semana: number[], dentro: (i: number) => boolean, hoje: number, caso: any) => Record<string, any>>} */
const CONTAS = {
  /** Menor prazo que deixaria o atraso no nível aceito, e quem está perto de estourar. */
  rever_prazo(b, semana, dentro, _hoje, caso) {
    const dias = /** @param {number[]} l */ (l) => l.map((i) => b.diaEntrega[i] - b.diaCompra[i]).sort((x, y) => x - y);
    const prazo = /** @param {number[]} l */ (l) => mediana(l.map((i) => b.diaPrometido[i] - b.diaCompra[i]));
    const d = dias(semana);
    const sugerido = Math.ceil(quantil(d, 1 - ATRASO_ACEITO));
    const daSemana = (linhasPorSemana(b, METRICAS.atraso).get(caso.leitura.semana) ?? []);
    /** @type {Map<number, number[]>} */
    const porUf = new Map();
    for (const i of daSemana) if (!dentro(i)) porUf.set(b.uf[i], [...(porUf.get(b.uf[i]) ?? []), i]);
    const proximos = [...porUf].filter(([, l]) => l.length >= 30)
      .map(([uf, l]) => ({ uf, prazo: prazo(l), precisa: Math.ceil(quantil(dias(l), 1 - ATRASO_ACEITO)) }))
      .filter((x) => x.precisa > x.prazo).sort((x, y) => y.precisa - y.prazo - (x.precisa - x.prazo));
    return {
      prazoAntes: caso.como.fatores.find((/** @type {any} */ f) => f.nome === 'promessa')?.antes,
      prazoAgora: prazo(semana), prazoSugerido: sugerido,
      atrasoAgora: caso.nivel === 'recorte' ? caso.leitura.valor : semana.filter((i) => b.diaEntrega[i] > b.diaPrometido[i]).length / semana.length,
      atrasoComSugerido: d.filter((x) => x > sugerido).length / d.length, aceito: ATRASO_ACEITO, proximos,
    };
  },
  /** Pedidos na rua agora que já passaram ou vão passar do prazo: são os clientes a avisar. */
  cobrar_transporte(b, _semana, dentro, hoje) {
    let naRua = 0, vencidos = 0, vencendo = 0;
    for (let i = 0; i < b.n; i++) {
      if (!dentro(i) || b.diaPostagem[i] === N16 || b.diaEntrega[i] !== N16 || b.diaPostagem[i] > hoje || hoje - b.diaPostagem[i] > 60) continue;
      naRua++;
      if (b.diaPrometido[i] < hoje) vencidos++;
      else if (b.diaPrometido[i] <= hoje + 3) vencendo++;
    }
    return { naRua, vencidos, vencendo };
  },
  /** Pedidos pagos e parados na loja, e as lojas que concentram a fila. */
  destravar_postagem(b, _semana, dentro, hoje) {
    /** @type {Map<number, number>} */
    const fila = new Map();
    let parados = 0;
    for (let i = 0; i < b.n; i++) {
      if (!dentro(i) || b.diaAprovacao[i] === N16 || b.diaPostagem[i] !== N16 || b.diaEntrega[i] !== N16) continue;
      if (hoje - b.diaAprovacao[i] < 4 || hoje - b.diaAprovacao[i] > 45) continue;
      parados++;
      fila.set(b.loja[i], (fila.get(b.loja[i]) ?? 0) + 1);
    }
    return { parados, lojas: [...fila].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([loja, pedidos]) => ({ loja, pedidos })) };
  },
  /** Clientes que deram nota 1 ou 2 e ainda não receberam. */
  procurar_quem_nao_recebeu(b, semana) {
    const semReceber = semana.filter((i) => b.nota[i] <= 2 && (b.diaEntrega[i] === N16 || b.diaEntrega[i] > b.diaNota[i]));
    return { detratores: semana.filter((i) => b.nota[i] <= 2).length, semReceber: semReceber.length };
  },
  /** Lojas que vendiam toda semana e pararam. */
  falar_com_lojas(b, semana, dentro, _hoje, caso) {
    const vendeu = new Set(semana.map((i) => b.loja[i]));
    /** @type {Map<number, number>} */
    const antes = new Map();
    const ref = new Set(caso.leitura.referencia);
    for (let i = 0; i < b.n; i++) if (dentro(i) && ref.has(Math.floor(b.diaCompra[i] / 7))) antes.set(b.loja[i], (antes.get(b.loja[i]) ?? 0) + 1);
    const pararam = [...antes].filter(([l, n]) => n / ref.size >= 2 && !vendeu.has(l)).sort((x, y) => y[1] - x[1]);
    return { pararam: pararam.length, vendiam: Math.round(pararam.reduce((s, [, n]) => s + n, 0) / ref.size), lojas: pararam.slice(0, 3).map(([loja, n]) => ({ loja, pedidos: Math.round(n / ref.size) })) };
  },
  reprocessar_registro: (_b, _s, _d, _h, caso) => ({ dias: caso.dado.falhas.flatMap((/** @type {any} */ f) => f.dias ?? []), pedidos: Math.max(0, ...caso.dado.falhas.map((/** @type {any} */ f) => f.pedidos ?? 0)) }),
  conferir_preco: (_b, _s, _d, _h, caso) => ({ ticket: caso.como.fatores.find((/** @type {any} */ f) => f.nome === 'ticket') ?? null }),
};
