// @ts-check
import { recortar } from './base.js';
import { eventosEntre } from './calendario.js';
import { LARGURA, reler } from './carta.js';
import { linhasPorSemana, serieSemanal } from './catalogo.js';
import { acharComo } from './como.js';
import { conferirDado } from './dado.js';
import { CHAVE, DIMENSOES, FORCA_MINIMA, acharOnde, celulasDe, filtrar, medirRecorte } from './onde.js';

/**
 * As contraprovas. Cada uma é uma pergunta feita para derrubar a explicação.
 *
 * passou: a explicação sobreviveu à pergunta.
 * derrubou: a leitura óbvia caiu aqui, e o parecer mudou por causa disso.
 * ressalva: não dá para responder com estes dados, ou a resposta ficou no meio do caminho.
 * fora: a pergunta não cabe neste caso.
 *
 * @typedef {'dado'|'acaso'|'calendario'|'tamanho'|'sem_ele'|'resto'|'regua'|'repete'} IdProva
 * @typedef {'passou'|'derrubou'|'ressalva'|'fora'} Resultado
 * @typedef {{ id: IdProva, resultado: Resultado, numeros: Record<string, any> }} Prova
 */

/** O que uma pessoa com pressa concluiria: o maior pedaço levou a culpa, pelo motivo de sempre. */
const MOTIVO_DE_SEMPRE = /** @type {Record<import('./catalogo.js').NomeMetrica, import('./como.js').NomeFator>} */ ({
  pedidos: 'venda_por_loja', receita: 'pedidos', aprovacao: 'lentidao', tempo: 'transito', atraso: 'transito', detracao: 'experiencia',
});

/**
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 */
export function leituraObvia(base, metrica, leitura) {
  const linhas = linhasPorSemana(base, metrica);
  const agora = linhas.get(leitura.semana) ?? [], antes = leitura.referencia.map((s) => linhas.get(s) ?? []);
  const dimensao = metrica.nome === 'aprovacao' ? 'pagamento' : 'uf';
  const r = celulasDe(base, metrica, (i) => CHAVE[dimensao](base, i), agora, antes, leitura.esperado);
  const sinal = leitura.sentido === 'acima' ? 1 : -1;
  const ordem = [...(r?.celulas ?? [])].sort((a, b) => sinal * (b.observado - b.esperado - (a.observado - a.esperado)));
  const total = ordem.reduce((s, c) => s + c.observado - c.esperado, 0);
  const topo = ordem[0];
  const volume = metrica.tipo === 'soma';
  return {
    onde: { dimensao, valores: topo ? [topo.valor] : [] },
    como: MOTIVO_DE_SEMPRE[metrica.nome],
    contribui: topo && total ? (topo.observado - topo.esperado) / total : 0,
    peso: topo ? (volume ? topo.esperado / (r?.celulas.reduce((s, c) => s + c.esperado, 0) || 1) : topo.n / agora.length) : 0,
  };
}

/**
 * O calendário explica? Tira da conta os dias sob influência da data, na semana e na
 * referência, e lê a carta de novo. Se o que sobra está na faixa, a data explica.
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 */
export function testarCalendario(base, metrica, leitura) {
  const de = leitura.semana * 7;
  const vale = /** @param {import('./calendario.js').Evento} e */ (e) => {
    if (metrica.tipo !== 'soma') return e.tipo === 'feriado';
    return e.tipo === (leitura.sentido === 'acima' ? 'comercial' : 'feriado');
  };
  const eventos = eventosEntre(de, de + 6).filter(vale);
  if (!eventos.length) return { eventos: [], medido: true, explica: false, semOsDias: null };
  const dias = new Set();
  for (const e of eventos) for (let d = Math.max(de, e.dia - e.antes); d <= Math.min(de + 6, e.dia + e.depois); d++) dias.add(d % 7);
  const ids = [...new Set(eventos.map((e) => e.id))];
  if (dias.size > 5) return { eventos: ids, medido: false, explica: false, semOsDias: null };
  const semOsDias = reler(metrica, serieSemanal(base, metrica, leitura.semana, (i) => !dias.has(base[metrica.dia][i] % 7)), leitura);
  return { eventos: ids, medido: !!semOsDias, explica: voltou(semOsDias, leitura), semOsDias };
}

/**
 * alcance: onde o efeito aparece. causaEspalhada: o efeito está num recorte, mas a causa está em todos.
 * @typedef {{ causa: string, alcance: 'localizada'|'geral'|'mistura', causaEspalhada: boolean, firmeza: 'firme'|'ressalva'|'inconclusiva', faltou: IdProva[] }} Parecer
 */

/**
 * Decide se a semana abre caso. Primeiro o total. Se ele está na faixa, procura um recorte
 * que piorou sozinho: São Paulo pode dobrar o atraso sem o país sair da faixa.
 *
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @returns {{ nivel: 'total'|'recorte', leitura: import('./carta.js').Leitura, onde: import('./onde.js').Onde } | null}
 */
export function vigiar(base, metrica, leitura) {
  if (leitura.fora) return { nivel: 'total', leitura, onde: acharOnde(base, metrica, leitura) };
  if (!metrica.recortes) return null;
  /** @type {import('./carta.js').Leitura} */
  const paraRuim = { ...leitura, sentido: metrica.melhor === 'desce' ? 'acima' : 'abaixo', ruim: true };
  const onde = acharOnde(base, metrica, paraRuim);
  if (onde.escopo !== 'localizada') return null;
  // o recorte precisa sair da própria faixa, na própria carta
  const propria = reler(metrica, serieSemanal(base, metrica, leitura.semana, filtrar(base, onde.filtros)), leitura);
  return propria?.fora && propria.ruim ? { nivel: 'recorte', leitura: propria, onde } : null;
}

/** @typedef {NonNullable<ReturnType<typeof vigiar>>} Achado */

/** Pedidos do recorte, nos casos de recorte. Nos de total, todos. @param {import('./base.js').Base} base @param {Achado} achado */
function alvo(base, { nivel, onde }) {
  if (nivel === 'total') return base;
  const dentro = filtrar(base, onde.filtros);
  return recortar(base, Array.from({ length: base.n }, (_, i) => i).filter(dentro));
}

/** Contraprova 1. @param {import('./base.js').Base} base @param {import('./catalogo.js').Metrica} metrica @param {Achado} achado */
export const provarDado = (base, metrica, achado) => conferirDado(alvo(base, achado), metrica, achado.leitura);

/** Contraprova 3. @param {import('./base.js').Base} base @param {import('./catalogo.js').Metrica} metrica @param {Achado} achado */
export const provarCalendario = (base, metrica, achado) => testarCalendario(alvo(base, achado), metrica, achado.leitura);

/** Por qual mecanismo mudou, dentro do recorte e fora dele. @param {import('./base.js').Base} base @param {import('./catalogo.js').Metrica} metrica @param {Achado} achado */
export function provarMecanismo(base, metrica, { leitura, onde }) {
  const dentro = filtrar(base, onde.filtros.filter((f) => f.valores.length));
  return {
    como: acharComo(base, metrica, leitura, dentro),
    comoNoResto: onde.escopo === 'localizada' ? acharComo(base, metrica, leitura, (i) => !dentro(i)) : null,
  };
}

/**
 * Investiga um caso aberto, do dado ao parecer. No n8n, cada linha daqui é um nó.
 *
 * @param {import('./base.js').Base} base o que se sabia no fim da semana, com 30 semanas de histórico
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} total leitura do indicador inteiro
 * @param {Achado} achado
 */
export function investigar(base, metrica, total, achado) {
  return concluir(base, metrica, total, {
    ...achado,
    dado: provarDado(base, metrica, achado),
    calendario: provarCalendario(base, metrica, achado),
    obvia: leituraObvia(base, metrica, { ...total, sentido: achado.leitura.sentido }),
    ...provarMecanismo(base, metrica, achado),
  });
}

/**
 * Aplica as contraprovas ao que foi achado e fecha o parecer.
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} total
 * @param {{ nivel: 'total'|'recorte', leitura: import('./carta.js').Leitura, obvia: ReturnType<typeof leituraObvia>, dado: import('./dado.js').Conferencia, calendario: ReturnType<typeof testarCalendario>, onde: import('./onde.js').Onde, como: import('./como.js').Como, comoNoResto: import('./como.js').Como | null }} achado
 */
export function concluir(base, metrica, total, { nivel, leitura, obvia, dado, calendario, onde, como, comoNoResto }) {
  const localizada = onde.escopo === 'localizada';
  const dentro = filtrar(base, onde.filtros.filter((f) => f.valores.length));
  const sem = localizada ? reler(metrica, serieSemanal(base, metrica, leitura.semana, (i) => !dentro(i)), leitura) : null;
  const so = localizada ? reler(metrica, serieSemanal(base, metrica, leitura.semana, dentro), leitura) : null;
  const soEle = nivel === 'recorte' ? !!so?.fora && !sem?.fora : voltou(sem, leitura);
  const repete = repetir(base, metrica, { ...total, sentido: leitura.sentido }, onde, como);

  const mesmoLugar = localizada && onde.filtros[0].dimensao === obvia.onde.dimensao
    && onde.filtros[0].valores.length === 1 && onde.filtros[0].valores[0] === obvia.onde.valores[0];
  const espalha = causaNoResto(como, comoNoResto);

  /** @type {Prova[]} */
  const provas = [
    { id: 'dado', resultado: dado.explica ? 'derrubou' : dado.falhas.length ? 'ressalva' : 'passou', numeros: { falhas: dado.falhas, passo: dado.passo, corrigido: resumo(dado.corrigido) } },
    { id: 'acaso', resultado: 'passou', numeros: { desvios: leitura.desvios, limite: LARGURA, valor: leitura.valor, inferior: leitura.inferior, superior: leitura.superior } },
    { id: 'calendario', resultado: calendario.explica ? 'derrubou' : calendario.medido ? 'passou' : 'ressalva', numeros: { eventos: calendario.eventos, semOsDias: resumo(calendario.semOsDias) } },
    { id: 'tamanho', resultado: mesmoLugar ? 'passou' : 'derrubou', numeros: { ...obvia } },
    { id: 'sem_ele', resultado: !localizada ? 'fora' : soEle ? 'passou' : 'ressalva', numeros: { sem: resumo(sem), so: resumo(so) } },
    { id: 'resto', resultado: localizada && !espalha?.tambem ? 'passou' : 'derrubou', numeros: { resto: onde.resto, causa: espalha, amplitude: localizada ? null : amplitude(onde, leitura) } },
    { id: 'regua', resultado: como.principal === 'promessa' || onde.escopo === 'mistura' ? 'derrubou' : 'passou', numeros: { fatores: como.fatores } },
    { id: 'repete', resultado: repete.vezes === 2 ? 'passou' : 'ressalva', numeros: repete },
  ];
  return { metrica: metrica.nome, nivel, total, leitura, obvia, dado, calendario, onde, como, provas, parecer: fechar({ dado, calendario, onde, como, provas, repete, espalha }) };
}

/**
 * A causa também está em quem ficou de fora? O efeito pode aparecer primeiro num lugar e a
 * causa estar em todos: prazo encurtado no país inteiro estoura antes onde a folga é menor.
 * @param {import('./como.js').Como} como
 * @param {import('./como.js').Como | null} noResto
 */
function causaNoResto(como, noResto) {
  if (!noResto || !['preparo', 'transito', 'promessa'].includes(como.principal ?? '')) return null;
  const a = como.fatores.find((f) => f.nome === como.principal), b = noResto.fatores.find((f) => f.nome === como.principal);
  if (!a || !b || a.agora === a.antes) return null;
  const proporcao = (b.agora - b.antes) / (a.agora - a.antes);
  return { fator: a.nome, aqui: { antes: a.antes, agora: a.agora }, resto: { antes: b.antes, agora: b.agora }, proporcao, tambem: proporcao >= 0.5 };
}

/** @param {{ dado: import('./dado.js').Conferencia, calendario: ReturnType<typeof testarCalendario>, onde: import('./onde.js').Onde, como: import('./como.js').Como, provas: Prova[], repete: { vezes: number }, espalha: ReturnType<typeof causaNoResto> }} a @returns {Parecer} */
function fechar({ dado, calendario, onde, como, provas, repete, espalha }) {
  const faltou = provas.filter((p) => p.resultado === 'ressalva').map((p) => p.id);
  if (dado.explica) return { causa: 'registro', alcance: onde.escopo, firmeza: 'firme', causaEspalhada: false, faltou: [] };
  if (calendario.explica) return { causa: 'calendario', alcance: 'geral', firmeza: 'firme', causaEspalhada: false, faltou: [] };
  const causa = onde.escopo === 'mistura' ? 'mistura' : como.principal ?? 'mais_de_uma';
  // sem repetir em nenhuma das metades, ou sem lugar e sem mecanismo, não há o que afirmar
  const sozinha = onde.escopo === 'geral' && !como.principal;
  const firmeza = repete.vezes === 0 || sozinha ? 'inconclusiva' : faltou.includes('repete') || faltou.includes('sem_ele') && onde.escopo === 'localizada' ? 'ressalva' : 'firme';
  return { causa, alcance: onde.escopo, causaEspalhada: !!espalha?.tambem, firmeza, faltou };
}

/**
 * A conta se repete? Procura a explicação com metade dos pedidos e confirma na outra metade,
 * nos dois sentidos. Explicação que só existe em uma metade é sorte.
 * @param {import('./base.js').Base} base
 * @param {import('./catalogo.js').Metrica} metrica
 * @param {import('./carta.js').Leitura} leitura
 * @param {import('./onde.js').Onde} onde
 * @param {import('./como.js').Como} como
 */
function repetir(base, metrica, leitura, onde, como) {
  let vezes = 0;
  const explicado = [];
  for (const metade of [0, 1]) {
    const aqui = /** @param {number} i */ (i) => (i & 1) === metade, la = /** @param {number} i */ (i) => (i & 1) !== metade;
    const meia = metrica.tipo === 'soma' ? { ...leitura, valor: leitura.valor / 2, esperado: leitura.esperado / 2 } : leitura;
    const achado = acharOnde(base, metrica, meia, { so: aqui, minimo: FORCA_MINIMA / 2 });
    let igual;
    if (onde.escopo === 'localizada') {
      // o recorte achado aqui precisa explicar o desvio lá, com o resto parado
      const filtros = achado.escopo === 'localizada' ? achado.filtros.slice(0, 1) : [];
      const m = filtros.length ? medirRecorte(base, metrica, leitura, filtros, la) : null;
      igual = !!m && (!leitura.fora || m.explica >= 0.5) && m.passo * (leitura.sentido === 'acima' ? 1 : -1) > 0 && m.contagio <= 0.5 && filtros[0].dimensao === onde.filtros[0].dimensao;
      explicado.push(m?.explica ?? 0);
    } else {
      igual = achado.escopo === onde.escopo;
    }
    const f = filtrar(base, onde.filtros.filter((x) => x.valores.length));
    const c = acharComo(base, metrica, leitura, (i) => aqui(i) && f(i));
    if (igual && c.principal === como.principal) vezes++;
  }
  return { vezes, explicado };
}

/** Em quantos lugares o indicador andou para o mesmo lado, entre os que têm volume. @param {import('./onde.js').Onde} onde @param {import('./carta.js').Leitura} leitura */
function amplitude(onde, leitura) {
  const sobe = leitura.sentido === 'acima';
  return Object.fromEntries(DIMENSOES.filter((d) => d === 'uf' || d === 'categoria').map((d) => {
    const v = onde.varreduras.find((x) => x.dimensao === d);
    const c = (v?.celulas ?? []).filter((x) => x.n >= 10 || x.n0 >= 80);
    return [d, { total: c.length, mesmoLado: c.filter((x) => (sobe ? x.observado > x.esperado : x.observado < x.esperado)).length }];
  }));
}

/**
 * A releitura voltou ao normal: está na faixa e perdeu pelo menos metade do desvio.
 * @param {import('./carta.js').Leitura | null} nova
 * @param {import('./carta.js').Leitura} antiga
 */
export const voltou = (nova, antiga) => !!nova && !nova.fora && Math.abs(nova.desvios) <= Math.abs(antiga.desvios) / 2;

/** @param {import('./carta.js').Leitura | null} l */
const resumo = (l) => l && { valor: l.valor, esperado: l.esperado, inferior: l.inferior, superior: l.superior, desvios: l.desvios, fora: l.fora };
