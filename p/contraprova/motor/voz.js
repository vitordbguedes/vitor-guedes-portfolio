// @ts-check
/** O que o cliente escreveu, em temas, e o que o banco diz sobre o mesmo pedido. */

export const TEMAS = /** @type {const} */ (['nao_recebeu', 'atrasou', 'veio_incompleto', 'produto_errado', 'produto_ruim', 'atendimento', 'elogio', 'outro']);

/** @param {string[]} comentarios */
export function pedirTemas(comentarios) {
  return {
    messages: [
      { role: 'system', content: [
        'Você lê comentários de clientes de lojas online e diz o tema principal de cada um.',
        'nao_recebeu: o pedido não chegou. atrasou: chegou, mas depois do prazo. veio_incompleto: faltou item ou parte.',
        'produto_errado: veio outro produto, cor ou tamanho. produto_ruim: defeito, quebrado ou qualidade baixa.',
        'atendimento: queixa da loja, de resposta, troca ou cancelamento. elogio: só elogia. outro: nenhum desses.',
        'Se houver mais de um tema, escolha o que mais incomodou. Responda na mesma ordem.',
      ].join('\n') },
      { role: 'user', content: comentarios.map((c, k) => `${k + 1}. ${c.replace(/\s+/g, ' ').slice(0, 300)}`).join('\n') },
    ],
    max_tokens: 40 * comentarios.length,
    response_format: { type: 'json_schema', json_schema: { name: 'temas', strict: true, schema: {
      type: 'object', additionalProperties: false, required: ['temas'],
      properties: { temas: { type: 'array', minItems: comentarios.length, maxItems: comentarios.length, items: { type: 'string', enum: TEMAS } } },
    } } },
  };
}

/**
 * @param {any} resposta corpo devolvido pelo serviço de IA
 * @param {{ pedido_id: number, recebeu: boolean, atrasou: boolean }[]} lote
 */
export function conferirTemas(resposta, lote) {
  let temas = [];
  try { temas = JSON.parse(resposta.choices[0].message.content).temas; } catch { /* sem resposta útil, o lote fica sem tema */ }
  return lote.map((c, k) => {
    const tema = TEMAS.includes(temas[k]) ? temas[k] : null;
    // só os temas de entrega têm um fato no banco para conferir
    const bate = tema === 'nao_recebeu' ? !c.recebeu : tema === 'atrasou' ? c.atrasou || !c.recebeu : null;
    return { pedido_id: c.pedido_id, tema, bate };
  }).filter((x) => x.tema);
}
