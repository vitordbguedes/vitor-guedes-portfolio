// @ts-check
import { ateODia, data, lerBase, primeiroDia, ultimoDia } from '../motor/base.js';
import { lerSemana, reler } from '../motor/carta.js';
import { METRICAS, linhasPorSemana, serieSemanal } from '../motor/catalogo.js';
import { laudar, refazer } from '../motor/casos.js';
import { vigiar } from '../motor/contraprovas.js';
import { AREAS, METRICAS_NOMES, nome } from '../motor/nomes.js';
import { CHAVE } from '../motor/onde.js';
import { PROBLEMAS, plantar } from '../motor/plantar.js';
import { evidencias, fazer, titulo } from '../motor/texto.js';
import { COPIA } from './copia.js';
import { criarMaquete } from './maquete.js';

/** @typedef {'pt'|'en'|'es'} Idioma */

const FORCA = /** @type {Record<string, number[]>} */ ({
  transito: [4, 8, 12], promessa: [5, 9, 13], preparo: [4, 8, 12], pagamento: [0.2, 0.4, 0.7], carimbo: [0.2, 0.4, 0.7],
  produto: [0.3, 0.5, 0.8], nao_entregue: [0.1, 0.2, 0.4], queda: [0.5, 0.75, 1], preco: [0.6, 0.8, 1], sem_registro: [2, 3, 3], repetido: [0.25, 0.4, 0.6],
});

const $ = (/** @type {string} */ s) => /** @type {HTMLElement} */ (document.querySelector(s));

function idiomaInicial() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'pt' || q === 'en' || q === 'es') {
    try { localStorage.setItem('vg-lang', q); } catch { /* armazenamento bloqueado */ }
    return q;
  }
  try {
    const s = localStorage.getItem('vg-lang');
    if (s === 'pt' || s === 'en' || s === 'es') return s;
  } catch { /* armazenamento bloqueado */ }
  return 'pt';
}

/** @type {Idioma} */
let lang = idiomaInicial();
/** @type {import('../motor/base.js').Base | null} */
let base = null;
/** @type {import('../motor/base.js').Dicionario | null} */
let dicionario = null;
/** @type {ReturnType<typeof refazer> | null} */
let historia = null;
let casoAtual = '';
/** @type {ReturnType<typeof criarMaquete> | null} */
let maquete = null;

function copia() { return COPIA[lang]; }

function aplicarCopia() {
  const c = copia();
  document.documentElement.lang = c.html;
  document.title = c.title;
  document.querySelectorAll('[data-t]').forEach((el) => {
    const k = el.getAttribute('data-t');
    if (k && k in c) el.textContent = /** @type {any} */ (c)[k];
  });
  document.querySelectorAll('[data-aria]').forEach((el) => {
    const k = el.getAttribute('data-aria');
    if (k && k in c) el.setAttribute('aria-label', /** @type {any} */ (c)[k]);
  });
  document.querySelectorAll('.lang button').forEach((b) => {
    b.setAttribute('aria-current', b.getAttribute('data-lang') === lang ? 'true' : 'false');
  });
  const sel = /** @type {HTMLSelectElement} */ ($('#tipo'));
  const atual = sel.value;
  sel.innerHTML = Object.keys(PROBLEMAS).map((k) => `<option value="${k}">${c.problemas[/** @type {keyof typeof c.problemas} */ (k)]}</option>`).join('');
  if (atual) sel.value = atual;
  $('#conteudo').classList.remove('esperando');
}

function guardarLingua(/** @type {Idioma} */ l) {
  lang = l;
  try { localStorage.setItem('vg-lang', l); } catch { /* armazenamento bloqueado */ }
  const u = new URL(location.href);
  u.searchParams.set('lang', l);
  history.replaceState(null, '', u);
  aplicarCopia();
  maquete?.idioma(l);
  if (historia) desenharHistoria();
}

async function abrirBase() {
  const pasta = new URL('../dados/', import.meta.url);
  const dic = await fetch(new URL('dicionario.json', pasta)).then((r) => r.json());
  const gz = await fetch(new URL('pedidos.bin.gz', pasta)).then((r) => r.blob());
  const buf = await new Response(gz.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return { base: lerBase(buf, dic.linhas), dicionario: dic, buf };
}

/** @param {ArrayBuffer} buf @param {number} linhas @returns {Promise<ReturnType<typeof refazer>>} */
function refazerFora(buf, linhas) {
  return new Promise((resolve, reject) => {
    const trabalho = new Worker(new URL('./historia.js', import.meta.url), { type: 'module' });
    trabalho.addEventListener('message', (ev) => { resolve(ev.data); trabalho.terminate(); });
    trabalho.addEventListener('error', (ev) => { reject(ev); trabalho.terminate(); });
    const copiaBase = buf.slice(0);
    trabalho.postMessage({ buffer: copiaBase, linhas, de: 26, ate: 84 }, [copiaBase]);
  });
}

function abrirMaquete() {
  const figura = document.getElementById('maquete');
  const fonte = document.getElementById('maquete-dados');
  if (!figura || !fonte?.textContent) { if (figura) figura.hidden = true; return; }
  try {
    maquete = criarMaquete({ figura, dados: JSON.parse(fonte.textContent), textos: (l) => /** @type {any} */ (COPIA[l]), idioma: lang });
  } catch (e) {
    figura.hidden = true;
    console.error(e);
  }
}

function mostrarLaudo(/** @type {HTMLElement} */ alvo, /** @type {import('../motor/casos.js').Laudo} */ laudo, extra = '') {
  if (!dicionario) return;
  const c = copia();
  const ev = evidencias(laudo, dicionario, lang);
  alvo.innerHTML = `
    ${extra}
    <h2>${titulo(laudo, dicionario, lang)}</h2>
    <p class="meta">${nome(METRICAS_NOMES[laudo.metrica], lang)} · ${data(laudo.leitura.semana * 7)} · ${c[laudo.parecer.firmeza]}</p>
    <h3>${c.evidencias}</h3>
    <ol>${ev.map((e) => `<li><strong>${e.id}</strong> ${e.texto}</li>`).join('')}</ol>
    <p><strong>${c.acao}:</strong> ${fazer(laudo, dicionario, lang)}</p>
    <p class="meta">${c.area}: ${nome(AREAS[laudo.acao.area], lang)} · ${c.prazo}: ${laudo.acao.prazoDias} ${c.dias}</p>
  `;
}

function desenharHistoria() {
  if (!historia || !dicionario) return;
  const c = copia();
  const leituras = historia.semanas.reduce((s, x) => s + x.metricas.length, 0);
  $('#resumo').textContent = `${historia.semanas.length} ${c.semanas}, ${leituras} ${c.leituras}, ${historia.casos.length} ${c.casos}`;
  const lista = $('#lista');
  lista.innerHTML = historia.casos.map((caso) => {
    const ultimo = caso.laudos[caso.laudos.length - 1];
    return `<li><button type="button" data-caso="${caso.id}" aria-current="${caso.id === casoAtual}">
      ${nome(METRICAS_NOMES[caso.metrica], lang)}
      <small>${c.semana} ${data(caso.abriu * 7)} · ${c[caso.estado]} · ${c[ultimo.parecer.firmeza]}</small>
    </button></li>`;
  }).join('');
  const caso = historia.casos.find((x) => x.id === casoAtual) ?? historia.casos[0];
  if (!caso) {
    $('#laudo').innerHTML = `<p>${c.escolher}</p>`;
    return;
  }
  casoAtual = caso.id;
  lista.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', b.getAttribute('data-caso') === casoAtual ? 'true' : 'false'));
  mostrarLaudo($('#laudo'), caso.laudos[caso.laudos.length - 1]);
}

function semanaNormal(/** @type {import('../motor/catalogo.js').Metrica} */ metrica) {
  if (!base) return null;
  const serie = serieSemanal(base, metrica, 84);
  for (let semana = 40; semana <= 70; semana++) {
    const leitura = lerSemana(metrica, serie, semana, new Set());
    if (leitura && !leitura.fora && Math.abs(leitura.desvios) < 2) return leitura;
  }
  return null;
}

function plantarEInvestigar() {
  if (!base || !dicionario) return;
  const c = copia();
  const nomeProblema = /** @type {import('../motor/plantar.js').NomeProblema} */ (/** @type {HTMLSelectElement} */ ($('#tipo')).value);
  const ficha = PROBLEMAS[nomeProblema];
  const metrica = METRICAS[ficha.metrica];
  const leitura0 = semanaNormal(metrica);
  const alvo = $('#laudo-plantado');
  if (!leitura0) { alvo.innerHTML = `<p>${c.semDesvio}</p>`; return; }
  $('#status').textContent = c.plantando;
  const semana = leitura0.semana;
  const sabido = ateODia(base, ultimoDia(semana), primeiroDia(Math.max(0, semana - 30)));
  const linhas = linhasPorSemana(sabido, metrica).get(semana) ?? [];
  /** @type {import('../motor/onde.js').Filtro[]} */
  let filtros = [];
  if (ficha.dimensoes.length) {
    const dimensao = ficha.dimensoes[0];
    /** @type {Map<number, number>} */
    const conta = new Map();
    for (const i of linhas) {
      const v = CHAVE[dimensao](sabido, i);
      conta.set(v, (conta.get(v) ?? 0) + 1);
    }
    const possiveis = [...conta].filter(([, n]) => n / linhas.length >= 0.04 && n / linhas.length <= 0.85).map(([v]) => v);
    if (possiveis.length) filtros = [{ dimensao, valores: [possiveis[0]] }];
  }
  if (ficha.metrica === 'aprovacao') filtros = [{ dimensao: 'pagamento', valores: [dicionario.pagamento.indexOf('credit_card')] }];
  const passo = Number(/** @type {HTMLInputElement} */ ($('#forca')).value) - 1;
  const forca = FORCA[nomeProblema][passo];
  const { base: plantada } = plantar(sabido, { nome: nomeProblema, semana, filtros, forca, semente: 7 });
  const leitura = reler(metrica, serieSemanal(plantada, metrica, semana), leitura0);
  const aberto = leitura ? vigiar(plantada, metrica, leitura) : null;
  $('#status').textContent = '';
  if (!leitura || !aberto) { alvo.innerHTML = `<p>${c.semDesvio}</p>`; return; }
  const laudo = laudar(plantada, { metrica: ficha.metrica, leitura, achado: aberto });
  if (!laudo) { alvo.innerHTML = `<p>${c.semDesvio}</p>`; return; }
  mostrarLaudo(alvo, laudo, `<p class="meta">${c.visto} ${c.tipo}: ${c.problemas[nomeProblema]}.</p>`);
}

function trocarAba(/** @type {string} */ id) {
  $('#historia').hidden = id !== 'historia';
  $('#plantar').hidden = id !== 'plantar';
  $('#aba-historia').setAttribute('aria-selected', id === 'historia' ? 'true' : 'false');
  $('#aba-plantar').setAttribute('aria-selected', id === 'plantar' ? 'true' : 'false');
}

async function iniciar() {
  aplicarCopia();
  abrirMaquete();
  $('#status').textContent = copia().carregar;
  try {
    const aberto = await abrirBase();
    base = aberto.base;
    dicionario = aberto.dicionario;
    const sabida = base;
    historia = await refazerFora(aberto.buf, aberto.dicionario.linhas).catch(() => refazer(sabida, 26, 84));
    $('#status').textContent = '';
    desenharHistoria();
  } catch (e) {
    $('#status').textContent = copia().erro;
    console.error(e);
  }
}

document.querySelectorAll('.lang button').forEach((b) => {
  b.addEventListener('click', () => {
    const l = b.getAttribute('data-lang');
    if (l === 'pt' || l === 'en' || l === 'es') guardarLingua(l);
  });
});
document.querySelectorAll('[data-aba]').forEach((b) => b.addEventListener('click', () => trocarAba(b.getAttribute('data-aba') || 'historia')));
$('#lista').addEventListener('click', (ev) => {
  const b = ev.target instanceof Element ? ev.target.closest('[data-caso]') : null;
  if (!b) return;
  casoAtual = b.getAttribute('data-caso') || '';
  desenharHistoria();
});
$('#forma-plantar').addEventListener('submit', (ev) => { ev.preventDefault(); plantarEInvestigar(); });

iniciar();
