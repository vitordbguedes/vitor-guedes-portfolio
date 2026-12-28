// @ts-check
import { FORMATO_DO_TEXTO, conferirTexto, pedirTexto } from './conferencia.js';
import { evidencias, fazer, numero, resumir, titulo } from './texto.js';

/** Ações que não corrigem nada: não gastam IA nem a atenção de ninguém. */
const SEM_DECISAO = ['entender_o_ganho', 'guardar_para_o_proximo_ano'];

/**
 * @param {import('./casos.js').Laudo} laudo
 * @param {import('./base.js').Dicionario} dicionario
 * @param {{ tema: string, clientes: number, batem: number }[]} vozes
 * @param {string} modelo
 * @param {import('./nomes.js').Idioma} [idioma]
 */
export function prepararEscrita(laudo, dicionario, vozes, modelo, idioma = 'pt') {
  const lista = evidencias(laudo, dicionario, idioma);
  const lidos = vozes.reduce((s, v) => s + v.clientes, 0), nao = vozes.find((v) => v.tema === 'nao_recebeu');
  if (lidos && nao) {
    const voz = {
      pt: `De ${numero(lidos, 'pt')} comentários lidos, ${numero(nao.clientes, 'pt')} dizem que o pedido não chegou, e em ${numero(nao.batem, 'pt')} deles o banco confirma.`,
      en: `Of ${numero(lidos, 'en')} comments read, ${numero(nao.clientes, 'en')} say the order did not arrive, and in ${numero(nao.batem, 'en')} of them the records confirm it.`,
      es: `De ${numero(lidos, 'es')} comentarios leídos, ${numero(nao.clientes, 'es')} dicen que el pedido no llegó, y en ${numero(nao.batem, 'es')} de ellos el banco lo confirma.`,
    };
    lista.push({ id: `E${lista.length + 1}`, texto: voz[idioma] });
  }
  const inconclusivo = laudo.parecer.firmeza === 'inconclusiva';
  const contexto = { titulo: titulo(laudo, dicionario, idioma), fazer: fazer(laudo, dicionario, idioma), evidencias: lista, inconclusivo, idioma };
  return { contexto, modelo, reserva: resumir(laudo, dicionario, idioma), pede_acao: !SEM_DECISAO.includes(laudo.acao.acao), pedido: montar(modelo, contexto) };
}

/** @param {string} modelo @param {Parameters<typeof pedirTexto>[0]} contexto */
const montar = (modelo, contexto) => ({
  model: modelo, temperature: 0, max_tokens: 500, messages: pedirTexto(contexto),
  response_format: { type: 'json_schema', json_schema: { name: 'laudo', strict: true, schema: FORMATO_DO_TEXTO } },
});

/**
 * @param {ReturnType<typeof prepararEscrita>} inicial
 * @param {any} resposta corpo devolvido pelo serviço de IA, ou o erro dele
 * @param {number} tentativa
 */
export function conferirEscrita({ contexto, modelo }, resposta, tentativa) {
  /** @type {import('./conferencia.js').TextoDaIA} */
  let texto = { frases: [] };
  try { texto = JSON.parse(resposta.choices[0].message.content); } catch { /* resposta vazia ou quebrada conta como reprovada */ }
  const conferencia = conferirTexto(texto, contexto.evidencias, { inconclusivo: contexto.inconclusivo });
  const uso = { entrada: resposta?.usage?.prompt_tokens ?? null, saida: resposta?.usage?.completion_tokens ?? null, ms: resposta?.timings ? Math.round(resposta.timings.prompt_ms + resposta.timings.predicted_ms) : null };
  return { tentativa, texto: texto.frases.map((f) => f.texto).join(' '), frases: texto.frases, conferencia, uso, pedido: montar(modelo, { ...contexto, erros: conferencia.semProva }) };
}
