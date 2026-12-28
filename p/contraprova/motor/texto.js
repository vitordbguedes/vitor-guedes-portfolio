// @ts-check
import { data } from './base.js';
import { AREAS, CATEGORIAS, EVENTOS, FATORES, PAGAMENTOS, nome } from './nomes.js';

/**
 * Transforma o laudo em frases com número. Estas frases são as evidências: é só com elas que
 * a IA escreve, e é contra elas que o texto da IA é conferido.
 *
 * @typedef {import('./nomes.js').Idioma} Idioma
 * @typedef {{ id: string, texto: string }} Evidencia
 */

/** @param {import('./nomes.js').Nome | [string, string] | string[]} par @param {Idioma} i */
const n = (par, i) => nome(par, i);
const LOCAL = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };
const MESES = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};
/** @param {Idioma} i @param {string} pt @param {string} en @param {string} es */
const t = (i, pt, en, es) => (i === 'pt' ? pt : i === 'es' ? es : en);
/** @param {number} x @param {Idioma} i @param {number} [casas] */
export const numero = (x, i, casas = 0) => x.toLocaleString(LOCAL[i] ?? 'en-US', { minimumFractionDigits: casas, maximumFractionDigits: casas });
/** @param {number} x @param {Idioma} i @param {number} [casas] */
const pct = (x, i, casas = 1) => `${numero(100 * x, i, casas)}%`;
/** @param {number} dia @param {Idioma} i */
export const dataCurta = (dia, i) => {
  const [a, m, d] = data(dia).split('-');
  if (i === 'en') return `${MESES.en[Number(m) - 1]} ${Number(d)}, ${a}`;
  if (i === 'es') return `${Number(d)} ${MESES.es[Number(m) - 1]} ${a}`;
  return `${d}/${m}/${a}`;
};
/** @param {string[]} v @param {Idioma} i */
export const juntar = (v, i) => {
  if (v.length < 2) return v.join('');
  const ultimo = v[v.length - 1];
  const e = i === 'es' && /^[iíhIÍH]/.test(ultimo) && !/^hi/i.test(ultimo) ? 'e' : t(i, 'e', 'and', 'y');
  return `${v.slice(0, -1).join(', ')} ${e} ${ultimo}`;
};

/** Valor de uma métrica na unidade dela. @param {string} metrica @param {number} v @param {Idioma} i */
export function valor(metrica, v, i) {
  if (metrica === 'pedidos') return numero(v, i);
  if (metrica === 'receita') return `R$ ${numero(v, i)}`;
  if (metrica === 'tempo') return `${numero(v, i, 1)} ${t(i, 'dias', 'days', 'días')}`;
  return pct(v, i);
}

/**
 * Nome de um recorte.
 * @param {import('./onde.js').Filtro[]} filtros
 * @param {import('./base.js').Dicionario} dic
 * @param {Idioma} i
 */
export function lugar(filtros, dic, i) {
  return filtros.filter((f) => f.valores.length).map(({ dimensao, valores }) => {
    if (dimensao === 'rota') return valores.length > 1 ? t(i, 'todas as rotas', 'all routes', 'todas las rutas') : valores[0] ? t(i, 'entregas entre estados', 'deliveries between states', 'entregas entre estados') : t(i, 'entregas dentro do estado', 'deliveries within the state', 'entregas dentro del estado');
    const nomes = valores.map((v) => dic[dimensao][v]);
    if (dimensao === 'uf') return juntar(nomes, i);
    if (dimensao === 'ufLoja') return t(i, `lojas de ${juntar(nomes, i)}`, `stores in ${juntar(nomes, i)}`, `tiendas de ${juntar(nomes, i)}`);
    if (dimensao === 'loja') return `${t(i, nomes.length > 1 ? 'lojas' : 'loja', nomes.length > 1 ? 'stores' : 'store', nomes.length > 1 ? 'tiendas' : 'tienda')} ${juntar(nomes, i)}`;
    const tabela = dimensao === 'categoria' ? CATEGORIAS : PAGAMENTOS;
    return juntar(nomes.map((x) => n(tabela[x] ?? [x, x, x], i)), i);
  }).join(', ');
}

const FRASE_VALOR = /** @type {Record<string, [(v: string) => string, (v: string) => string, (v: string) => string]>} */ ({
  pedidos: [(v) => `foram ${v} pedidos`, (v) => `there were ${v} orders`, (v) => `hubo ${v} pedidos`],
  receita: [(v) => `a receita foi de ${v}`, (v) => `revenue was ${v}`, (v) => `los ingresos fueron de ${v}`],
  aprovacao: [(v) => `${v} dos pagamentos levaram mais de 24 horas para aprovar`, (v) => `${v} of payments took more than 24 hours to approve`, (v) => `${v} de los pagos tardaron más de 24 horas en aprobarse`],
  tempo: [(v) => `a entrega levou ${v} em média`, (v) => `delivery took ${v} on average`, (v) => `la entrega tardó ${v} de media`],
  atraso: [(v) => `${v} das entregas chegaram depois do prazo`, (v) => `${v} of deliveries arrived after the promised date`, (v) => `${v} de las entregas llegaron después del plazo`],
  detracao: [(v) => `${v} das avaliações foram nota 1 ou 2`, (v) => `${v} of reviews gave 1 or 2 stars`, (v) => `${v} de las evaluaciones fueron nota 1 o 2`],
});
const DO_QUE = /** @type {Record<string, [string, string, string]>} */ ({
  pedidos: ['dos pedidos', 'of orders', 'de los pedidos'], receita: ['da receita', 'of revenue', 'de los ingresos'], aprovacao: ['dos pagamentos', 'of payments', 'de los pagos'],
  tempo: ['das entregas', 'of deliveries', 'de las entregas'], atraso: ['das entregas', 'of deliveries', 'de las entregas'], detracao: ['das avaliações', 'of reviews', 'de las evaluaciones'],
});

/** @param {string} nomeFator @param {number} v @param {Idioma} i */
function medida(nomeFator, v, i) {
  if (['preparo', 'transito', 'promessa'].includes(nomeFator)) return `${numero(v, i, 1)} ${t(i, 'dias', 'days', 'días')}`;
  if (nomeFator === 'ticket') return `R$ ${numero(v, i)}`;
  if (nomeFator === 'pedidos' || nomeFator === 'lojas') return numero(v, i);
  if (nomeFator === 'venda_por_loja') return numero(v, i, 1);
  return pct(v, i);
}

/**
 * As evidências do laudo, em frases curtas.
 * @param {import('./casos.js').Laudo} l
 * @param {import('./base.js').Dicionario} dic
 * @param {Idioma} i
 * @returns {Evidencia[]}
 */
export function evidencias(l, dic, i) {
  const m = l.metrica, onde = lugar(l.onde.filtros, dic, i);
  const v = /** @param {number} x */ (x) => valor(m, x, i);
  const semana = dataCurta(l.leitura.semana * 7, i);
  const prova = Object.fromEntries(l.provas.map((p) => [p.id, p]));
  /** @type {string[]} */
  const f = [];
  const diz = /** @param {string} a @param {string} b @param {string} c */ (a, b, c) => f.push(t(i, a, b, c));
  const em = l.nivel === 'recorte' ? t(i, `, em ${onde}`, `, for ${onde}`, `, en ${onde}`) : '';
  diz(`Na semana de ${semana}${em}, ${FRASE_VALOR[m][0](v(l.leitura.valor))}. O esperado era ${v(l.leitura.esperado)}, com faixa de ${v(l.leitura.inferior)} a ${v(l.leitura.superior)}.`,
    `In the week of ${semana}${em}, ${FRASE_VALOR[m][1](v(l.leitura.valor))}. The expected value was ${v(l.leitura.esperado)}, with a range of ${v(l.leitura.inferior)} to ${v(l.leitura.superior)}.`,
    `En la semana de ${semana}${em}, ${FRASE_VALOR[m][2](v(l.leitura.valor))}. Lo esperado era ${v(l.leitura.esperado)}, con un rango de ${v(l.leitura.inferior)} a ${v(l.leitura.superior)}.`);
  if (l.nivel === 'recorte') diz(`O total do país ficou na faixa: ${v(l.total.valor)}, para ${v(l.total.esperado)} esperado.`, `The national total stayed in range: ${v(l.total.valor)}, against ${v(l.total.esperado)} expected.`, `El total del país se quedó en el rango: ${v(l.total.valor)}, frente a ${v(l.total.esperado)} esperado.`);

  if (l.onde.escopo === 'localizada') {
    const sem = prova.sem_ele.numeros.sem;
    if (l.nivel === 'total') diz(`O grupo ${onde} concentra ${pct(Math.min(1, l.onde.explica), i, 0)} do desvio, com ${pct(l.onde.peso, i, 0)} ${n(DO_QUE[m], i)}.`, `The group ${onde} holds ${pct(Math.min(1, l.onde.explica), i, 0)} of the deviation, with ${pct(l.onde.peso, i, 0)} ${n(DO_QUE[m], i)}.`, `El grupo ${onde} concentra ${pct(Math.min(1, l.onde.explica), i, 0)} del desvío, con ${pct(l.onde.peso, i, 0)} ${n(DO_QUE[m], i)}.`);
    if (sem) diz(`Sem esse grupo, o indicador fica em ${v(sem.valor)}, com faixa de ${v(sem.inferior)} a ${v(sem.superior)}.`, `Without that group, the indicator is ${v(sem.valor)}, with a range of ${v(sem.inferior)} to ${v(sem.superior)}.`, `Sin ese grupo, el indicador queda en ${v(sem.valor)}, con un rango de ${v(sem.inferior)} a ${v(sem.superior)}.`);
  } else if (l.onde.escopo === 'geral') {
    const a = prova.resto.numeros.amplitude;
    diz(`A mudança aparece em ${a.uf.mesmoLado} de ${a.uf.total} estados e em ${a.categoria.mesmoLado} de ${a.categoria.total} categorias com volume, então não há um lugar só para apontar.`,
      `The change shows up in ${a.uf.mesmoLado} of ${a.uf.total} states and ${a.categoria.mesmoLado} of ${a.categoria.total} categories with volume, so there is no single place to point at.`,
      `El cambio aparece en ${a.uf.mesmoLado} de ${a.uf.total} estados y en ${a.categoria.mesmoLado} de ${a.categoria.total} categorías con volumen, así que no hay un solo lugar que señalar.`);
  } else diz('Nenhum grupo mudou por conta própria: o que mudou foi o peso de cada grupo no total.', 'No group changed on its own: what changed was the weight of each group in the total.', 'Ningún grupo cambió por su cuenta: lo que cambió fue el peso de cada grupo en el total.');

  if (l.onde.escopo !== 'mistura') for (const x of l.como.fatores.slice(0, 3)) {
    const nomeFator = n(FATORES[x.nome], i), de = medida(x.nome, x.antes, i), para = medida(x.nome, x.agora, i), quanto = pct(x.fracao, i, 0);
    if (x.fracao <= -0.02) diz(`${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: de ${de} para ${para}, o que puxou ${pct(-x.fracao, i, 0)} para o lado contrário.`, `${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: from ${de} to ${para}, which pulled ${pct(-x.fracao, i, 0)} the other way.`, `${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: de ${de} a ${para}, lo que empujó ${pct(-x.fracao, i, 0)} hacia el lado contrario.`);
    else if (x.fracao >= 0.02) diz(`${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: de ${de} para ${para}, o que responde por ${quanto} da mudança.`, `${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: from ${de} to ${para}, which accounts for ${quanto} of the change.`, `${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: de ${de} a ${para}, lo que explica ${quanto} del cambio.`);
    else diz(`${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: de ${de} para ${para}, quase sem efeito.`, `${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: from ${de} to ${para}, with almost no effect.`, `${nomeFator[0].toUpperCase()}${nomeFator.slice(1)}: de ${de} a ${para}, casi sin efecto.`);
  }
  const causa = prova.resto.numeros.causa;
  if (causa?.tambem) {
    const nomeFator = n(FATORES[causa.fator], i);
    diz(`Fora desse grupo o ${nomeFator} também mudou, de ${medida(causa.fator, causa.resto.antes, i)} para ${medida(causa.fator, causa.resto.agora, i)}. O efeito apareceu primeiro em ${onde}, mas a causa está em todos.`,
      `Outside that group the ${nomeFator} also changed, from ${medida(causa.fator, causa.resto.antes, i)} to ${medida(causa.fator, causa.resto.agora, i)}. The effect showed up first in ${onde}, but the cause is everywhere.`,
      `Fuera de ese grupo el ${nomeFator} también cambió, de ${medida(causa.fator, causa.resto.antes, i)} a ${medida(causa.fator, causa.resto.agora, i)}. El efecto apareció primero en ${onde}, pero la causa está en todos.`);
  }

  for (const x of l.dado.falhas) {
    if (x.tipo === 'buraco') {
      const dias = juntar((x.dias ?? []).map((d) => dataCurta(d.dia, i)), i);
      diz(`Quase não houve registro em ${dias}: ${numero(x.observado, i)} eventos, para ${numero(x.esperado, i)} esperados.`, `There was almost no record on ${dias}: ${numero(x.observado, i)} events, against ${numero(x.esperado, i)} expected.`, `Casi no hubo registro el ${dias}: ${numero(x.observado, i)} eventos, frente a ${numero(x.esperado, i)} esperados.`);
    } else if (x.tipo === 'cronologia') diz(`${numero(x.pedidos ?? 0, i)} pedidos têm datas impossíveis, com a postagem antes da aprovação do pagamento: ${pct(x.observado, i)} da semana, para ${pct(x.esperado, i)} no normal.`, `${numero(x.pedidos ?? 0, i)} orders have impossible dates, shipped before the payment was approved: ${pct(x.observado, i)} of the week, against ${pct(x.esperado, i)} normally.`, `${numero(x.pedidos ?? 0, i)} pedidos tienen fechas imposibles, con el envío antes de la aprobación del pago: ${pct(x.observado, i)} de la semana, frente a ${pct(x.esperado, i)} en lo normal.`);
    else if (x.tipo === 'repetidos') diz(`${numero(x.pedidos ?? 0, i)} pedidos estão gravados em dobro: ${pct(x.observado, i)} da semana.`, `${numero(x.pedidos ?? 0, i)} orders are recorded twice: ${pct(x.observado, i)} of the week.`, `${numero(x.pedidos ?? 0, i)} pedidos están grabados por duplicado: ${pct(x.observado, i)} de la semana.`);
    else diz(`Em ${pct(x.observado, i)} dos pedidos o valor pago não bate com o valor vendido, para ${pct(x.esperado, i)} no normal.`, `In ${pct(x.observado, i)} of orders the amount paid does not match the amount sold, against ${pct(x.esperado, i)} normally.`, `En ${pct(x.observado, i)} de los pedidos el valor pagado no coincide con el valor vendido, frente a ${pct(x.esperado, i)} en lo normal.`);
  }
  if (l.dado.passo?.medido) diz(`Na etapa seguinte, ${pct(l.dado.passo.observado, i)} dos pedidos foram postados em até 3 dias, para ${pct(l.dado.passo.esperado, i)} esperado: a operação ${l.dado.passo.mudou ? 'sentiu' : 'não sentiu'}.`, `In the next step, ${pct(l.dado.passo.observado, i)} of orders shipped within 3 days, against ${pct(l.dado.passo.esperado, i)} expected: the operation ${l.dado.passo.mudou ? 'felt it' : 'did not feel it'}.`, `En la etapa siguiente, ${pct(l.dado.passo.observado, i)} de los pedidos se enviaron en hasta 3 días, frente a ${pct(l.dado.passo.esperado, i)} esperado: la operación ${l.dado.passo.mudou ? 'lo notó' : 'no lo notó'}.`);
  if (!l.dado.falhas.length) diz('O registro da semana está inteiro: nenhum dia vazio e nenhuma data impossível.', 'The records for the week are complete: no empty day and no impossible date.', 'El registro de la semana está completo: ningún día vacío y ninguna fecha imposible.');

  const eventos = juntar(l.calendario.eventos.map((e) => n(EVENTOS[e], i)), i);
  if (l.calendario.explica) diz(`A semana tem ${eventos}. Sem os dias da data, o indicador volta para a faixa.`, `The week has ${eventos}. Without those days, the indicator returns to the range.`, `La semana tiene ${eventos}. Sin los días de la fecha, el indicador vuelve al rango.`);
  else if (eventos) diz(l.calendario.medido ? `A semana tem ${eventos}, mas sem os dias da data o desvio continua.` : `A semana está perto de ${eventos}. Sem um ano anterior para comparar, não dá para medir quanto a data pesa.`, l.calendario.medido ? `The week has ${eventos}, but without those days the deviation remains.` : `The week is close to ${eventos}. Without a previous year to compare, its weight cannot be measured.`, l.calendario.medido ? `La semana tiene ${eventos}, pero sin los días de la fecha el desvío continúa.` : `La semana está cerca de ${eventos}. Sin un año anterior para comparar, no se puede medir cuánto pesa la fecha.`);

  const a = l.acao.numeros;
  if (l.acao.acao === 'rever_prazo') {
    diz(`Com prazo de ${a.prazoSugerido} dias no lugar de ${numero(a.prazoAgora, i)}, ${pct(a.atrasoComSugerido, i)} dessas mesmas entregas atrasariam, e não ${pct(a.atrasoAgora, i)}.`, `With a promise of ${a.prazoSugerido} days instead of ${numero(a.prazoAgora, i)}, ${pct(a.atrasoComSugerido, i)} of these same deliveries would be late, not ${pct(a.atrasoAgora, i)}.`, `Con un plazo de ${a.prazoSugerido} días en lugar de ${numero(a.prazoAgora, i)}, ${pct(a.atrasoComSugerido, i)} de esas mismas entregas se retrasarían, y no ${pct(a.atrasoAgora, i)}.`);
    if (a.proximos?.length) diz(`Já não cabem no prazo atual: ${juntar(a.proximos.slice(0, 4).map((/** @type {any} */ x) => dic.uf[x.uf]), i)}.`, `Already too tight for the current promise: ${juntar(a.proximos.slice(0, 4).map((/** @type {any} */ x) => dic.uf[x.uf]), i)}.`, `Ya no caben en el plazo actual: ${juntar(a.proximos.slice(0, 4).map((/** @type {any} */ x) => dic.uf[x.uf]), i)}.`);
  } else if (l.acao.acao === 'cobrar_transporte') diz(`Há ${numero(a.naRua, i)} pedidos na rua: ${numero(a.vencidos, i)} já passaram do prazo e ${numero(a.vencendo, i)} vencem em até 3 dias.`, `There are ${numero(a.naRua, i)} orders in transit: ${numero(a.vencidos, i)} are already late and ${numero(a.vencendo, i)} are due within 3 days.`, `Hay ${numero(a.naRua, i)} pedidos en camino: ${numero(a.vencidos, i)} ya pasaron el plazo y ${numero(a.vencendo, i)} vencen en hasta 3 días.`);
  else if (l.acao.acao === 'destravar_postagem') diz(`Há ${numero(a.parados, i)} pedidos pagos há 4 dias ou mais sem postagem.`, `There are ${numero(a.parados, i)} orders paid for 4 days or more and not shipped.`, `Hay ${numero(a.parados, i)} pedidos pagados hace 4 días o más sin envío.`);
  else if (l.acao.acao === 'procurar_quem_nao_recebeu') diz(`Dos ${numero(a.detratores, i)} clientes que deram nota 1 ou 2, ${numero(a.semReceber, i)} ainda não tinham recebido o pedido.`, `Of the ${numero(a.detratores, i)} customers who gave 1 or 2 stars, ${numero(a.semReceber, i)} had not received the order yet.`, `De los ${numero(a.detratores, i)} clientes que dieron nota 1 o 2, ${numero(a.semReceber, i)} aún no habían recibido el pedido.`);
  else if (l.acao.acao === 'falar_com_lojas' && a.pararam) diz(`${numero(a.pararam, i)} lojas que vendiam toda semana não venderam nada. Juntas faziam ${numero(a.vendiam, i)} pedidos por semana.`, `${numero(a.pararam, i)} stores that sold every week sold nothing. Together they made ${numero(a.vendiam, i)} orders a week.`, `${numero(a.pararam, i)} tiendas que vendían cada semana no vendieron nada. Juntas hacían ${numero(a.vendiam, i)} pedidos por semana.`);

  const vezes = prova.repete.numeros.vezes;
  diz(['A explicação não se repetiu quando os pedidos foram divididos em duas metades.', 'A explicação se repetiu em só uma das duas metades dos pedidos.', 'A mesma explicação apareceu nas duas metades dos pedidos, separadas ao meio.'][vezes],
    ['The explanation did not repeat when the orders were split in two halves.', 'The explanation repeated in only one of the two halves of the orders.', 'The same explanation showed up in both halves of the orders.'][vezes],
    ['La explicación no se repitió cuando los pedidos se dividieron en dos mitades.', 'La explicación se repitió en solo una de las dos mitades de los pedidos.', 'La misma explicación apareció en las dos mitades de los pedidos, separadas por la mitad.'][vezes]);
  return f.map((texto, k) => ({ id: `E${k + 1}`, texto }));
}

/** O parecer em uma linha. @param {import('./casos.js').Laudo} l @param {import('./base.js').Dicionario} dic @param {Idioma} i */
export function titulo(l, dic, i) {
  const onde = lugar(l.onde.filtros, dic, i), local = l.onde.escopo === 'localizada', subiu = l.leitura.sentido === 'acima';
  const varios = l.onde.filtros.length === 1 && l.onde.filtros[0].valores.length > 1;
  const em = local ? t(i, ` em ${onde}`, ` in ${onde}`, ` en ${onde}`) : t(i, ' no país todo', ' nationwide', ' en todo el país');
  if (l.parecer.firmeza === 'inconclusiva') return t(i, 'Ainda não dá para afirmar a causa', 'The cause cannot be stated yet', 'Aún no se puede afirmar la causa');
  const eventos = juntar(l.calendario.eventos.map((e) => n(EVENTOS[e], i)), i);
  const tab = /** @type {Record<string, [string, string, string]>} */ ({
    registro: ['O registro falhou, o negócio não mudou', 'The records failed, the business did not change', 'Falló el registro, el negocio no cambió'],
    calendario: [`Pico de ${eventos}, já esperado`, `${eventos} peak, as expected`, `Pico de ${eventos}, ya esperado`],
    promessa: l.parecer.causaEspalhada ? [`O prazo prometido encurtou no país todo e ${onde} ${varios ? 'sentiram' : 'sentiu'} primeiro`, `The promised time got shorter nationwide and ${onde} felt it first`, `El plazo prometido se acortó en todo el país y ${onde} ${varios ? 'lo notaron' : 'lo notó'} primero`] : [`O prazo prometido encurtou${em}`, `The promised time got shorter${em}`, `El plazo prometido se acortó${em}`],
    transito: subiu ? [`O transporte ficou mais lento${em}`, `Transport got slower${em}`, `El transporte se volvió más lento${em}`] : [`O transporte ficou mais rápido${em}`, `Transport got faster${em}`, `El transporte se volvió más rápido${em}`],
    preparo: subiu ? [`As lojas demoraram mais para postar${local ? `: ${onde}` : ''}`, `Stores took longer to ship${local ? `: ${onde}` : ''}`, `Las tiendas tardaron más en enviar${local ? `: ${onde}` : ''}`] : ['As lojas postaram mais rápido', 'Stores shipped faster', 'Las tiendas enviaron más rápido'],
    entrega: subiu ? [`A nota caiu porque o pedido não chegou${local ? ` (${onde})` : ''}`, `Scores fell because orders did not arrive${local ? ` (${onde})` : ''}`, `La nota bajó porque el pedido no llegó${local ? ` (${onde})` : ''}`] : ['A nota subiu porque o pedido chegou', 'Scores rose because orders arrived', 'La nota subió porque el pedido llegó'],
    experiencia: subiu ? [`A nota caiu sem culpa da entrega${em}`, `Scores fell and delivery is not to blame${em}`, `La nota bajó sin culpa de la entrega${em}`] : ['A nota subiu com a mesma entrega', 'Scores rose with the same delivery', 'La nota subió con la misma entrega'],
    lentidao: subiu ? [`A aprovação do pagamento ficou mais lenta: ${onde || 'todos os meios'}`, `Payment approval got slower: ${onde || 'all methods'}`, `La aprobación del pago se volvió más lenta: ${onde || 'todos los medios'}`] : ['A aprovação do pagamento ficou mais rápida', 'Payment approval got faster', 'La aprobación del pago se volvió más rápida'],
    meio: ['Mudou o meio de pagamento, não a aprovação', 'The payment mix changed, not the approval', 'Cambió el medio de pago, no la aprobación'],
    mistura: ['Mudou o peso de cada grupo, não o desempenho', 'The mix changed, not the performance', 'Cambió el peso de cada grupo, no el desempeño'],
    ticket: subiu ? [`O valor médio do pedido subiu${em}`, `Average order value went up${em}`, `El valor medio del pedido subió${em}`] : [`O valor médio do pedido caiu${em}`, `Average order value fell${em}`, `El valor medio del pedido bajó${em}`],
    pedidos: subiu ? [local ? `Venda nova: ${onde}` : 'Vieram mais pedidos no país todo', local ? `New sales: ${onde}` : 'More orders nationwide', local ? `Venta nueva: ${onde}` : 'Llegaron más pedidos en todo el país'] : [`Vieram menos pedidos${em}`, `Fewer orders${em}`, `Llegaron menos pedidos${em}`],
    lojas: subiu ? [`Mais lojas venderam${em}`, `More stores made sales${em}`, `Más tiendas vendieron${em}`] : [`Menos lojas venderam${em}`, `Fewer stores made sales${em}`, `Menos tiendas vendieron${em}`],
    venda_por_loja: subiu ? [`Cada loja vendeu mais${em}`, `Each store sold more${em}`, `Cada tienda vendió más${em}`] : [`Cada loja vendeu menos${em}`, `Each store sold less${em}`, `Cada tienda vendió menos${em}`],
    mais_de_uma: ['Mais de uma causa ao mesmo tempo', 'More than one cause at once', 'Más de una causa al mismo tiempo'],
  });
  return n(tab[l.parecer.causa] ?? tab.mais_de_uma, i);
}

/** O que fazer, em uma frase. @param {import('./casos.js').Laudo} l @param {import('./base.js').Dicionario} dic @param {Idioma} i */
export function fazer(l, dic, i) {
  const a = l.acao.numeros, onde = lugar(l.onde.filtros, dic, i);
  const x = /** @param {number} v */ (v) => numero(v ?? 0, i);
  const tab = /** @type {Record<string, [string, string, string]>} */ ({
    rever_prazo: [`Voltar o prazo de ${onde} para ${a.prazoSugerido} dias e parar de encurtar nos outros estados.`, `Set the promise for ${onde} back to ${a.prazoSugerido} days and stop shortening it in the other states.`, `Devolver el plazo de ${onde} a ${a.prazoSugerido} días y dejar de acortarlo en los otros estados.`],
    cobrar_transporte: [`Avisar os ${x(a.vencidos + a.vencendo)} clientes fora ou perto do prazo e abrir ocorrência com a transportadora.`, `Warn the ${x(a.vencidos + a.vencendo)} customers past or near the promised date and open a case with the carrier.`, `Avisar a los ${x(a.vencidos + a.vencendo)} clientes fuera o cerca del plazo y abrir una incidencia con el transportista.`],
    destravar_postagem: [`Cobrar a postagem dos ${x(a.parados)} pedidos parados, começando pelas lojas com mais fila.`, `Chase the ${x(a.parados)} orders waiting to ship, starting with the stores with the longest queue.`, `Reclamar el envío de los ${x(a.parados)} pedidos parados, empezando por las tiendas con más cola.`],
    abrir_chamado_pagamento: ['Abrir chamado com a operadora de pagamento, com os horários da demora.', 'Open a ticket with the payment provider, with the times of the delay.', 'Abrir un ticket con el operador de pago, con los horarios de la demora.'],
    acompanhar_meio: ['Acompanhar a troca de meio de pagamento por mais uma semana.', 'Follow the payment mix for one more week.', 'Seguir el cambio de medio de pago durante una semana más.'],
    reprocessar_registro: ['Não mexer na operação. Corrigir o registro e refazer o indicador.', 'Leave the operation alone. Fix the records and recompute the indicator.', 'No tocar la operación. Corregir el registro y rehacer el indicador.'],
    procurar_quem_nao_recebeu: [`Procurar os ${x(a.semReceber)} clientes que avaliaram mal e ainda esperam o pedido.`, `Contact the ${x(a.semReceber)} customers who scored low and are still waiting.`, `Buscar a los ${x(a.semReceber)} clientes que evaluaron mal y aún esperan el pedido.`],
    revisar_produto: [`Revisar anúncio e qualidade: ${onde || 'categorias com mais notas baixas'}.`, `Review listing and quality: ${onde || 'categories with the most low scores'}.`, `Revisar el anuncio y la calidad: ${onde || 'categorías con más notas bajas'}.`],
    conferir_preco: [`Conferir o preço cadastrado: ${onde || 'todas as categorias'}.`, `Check the listed price: ${onde || 'all categories'}.`, `Revisar el precio registrado: ${onde || 'todas las categorías'}.`],
    falar_com_lojas: [a.pararam ? `Falar com as ${x(a.pararam)} lojas que pararam de vender e procurar uma causa de fora.` : 'Falar com as maiores lojas e procurar uma causa de fora.', a.pararam ? `Talk to the ${x(a.pararam)} stores that stopped selling and look for an outside cause.` : 'Talk to the largest stores and look for an outside cause.', a.pararam ? `Hablar con las ${x(a.pararam)} tiendas que dejaron de vender y buscar una causa de fuera.` : 'Hablar con las tiendas más grandes y buscar una causa de fuera.'],
    guardar_para_o_proximo_ano: ['Nada a corrigir. Guardar a curva para planejar a próxima data.', 'Nothing to fix. Keep the curve to plan the next date.', 'Nada que corregir. Guardar la curva para planificar la próxima fecha.'],
    acompanhar_mistura: ['Acompanhar o peso de cada grupo por mais uma semana.', 'Follow the weight of each group for one more week.', 'Seguir el peso de cada grupo durante una semana más.'],
    investigar_a_mao: ['Investigar à mão, a partir do que já foi descartado.', 'Investigate by hand, starting from what has been ruled out.', 'Investigar a mano, a partir de lo que ya se descartó.'],
    entender_o_ganho: ['Nada a corrigir. Registrar o que melhorou e ver se dá para manter.', 'Nothing to fix. Record what improved and see if it can be kept.', 'Nada que corregir. Registrar lo que mejoró y ver si se puede mantener.'],
  });
  return n(tab[l.acao.acao], i);
}

/** Resumo pronto, sem IA. É o que vai para a pessoa quando o texto da IA não passa na conferência. @param {import('./casos.js').Laudo} l @param {import('./base.js').Dicionario} dic @param {Idioma} i */
export function resumir(l, dic, i) {
  const e = evidencias(l, dic, i);
  const prazo = l.acao.prazoDias;
  const unidade = t(i, prazo > 1 ? 'dias' : 'dia', prazo > 1 ? 'days' : 'day', prazo > 1 ? 'días' : 'día');
  return `${titulo(l, dic, i)}. ${e[0].texto} ${fazer(l, dic, i)} ${t(i, 'Responsável', 'Owner', 'Responsable')}: ${n(AREAS[l.acao.area], i)}, ${t(i, 'prazo de', 'due in', 'plazo de')} ${prazo} ${unidade}.`;
}
