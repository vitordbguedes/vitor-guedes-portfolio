// Bit, o robô do canto da tela. Responde sobre a carreira e a formação de Vitor com o banco publicado
// em dados/bit-<idioma>.json: sem API e sem modelo de linguagem, então não inventa nada.
// O que o banco não cobre vira um convite para falar direto com Vitor.
(() => {
  "use strict";
  const script = document.currentScript;
  if (!script || window.Bit) return;
  const { dados: enderecoDados = "", raiz = "", estilo = "", rotulo = "Bit", contato = "#contact" } = script.dataset;
  const CHAVE = "vg-bit";
  const movimento = matchMedia("(prefers-reduced-motion: no-preference)");
  const toque = matchMedia("(hover: none)");
  const celular = matchMedia("(max-width: 600px)");
  const um = (seletor, base = document) => base.querySelector(seletor);

  // ------------------------------------------------------------------ busca

  // Palavras que não dizem do que a pergunta trata, nos cinco idiomas, já sem acento.
  const VAZIAS = new Set(`
    a o as os um uma uns umas de da do das dos em no na nos nas num numa para pra pro por pelo pela pelos pelas com
    sem ou que qual quais quem como onde quando quanto quanta porque pq se ele ela eles elas dele dela deles delas
    seu sua seus suas lhe me mim meu minha voce voces vc tu te ti isso isto esse essa este esta aquele aquela ja tem
    ter teve tinha foi ser sao era estao estava ao aos sobre algum alguma alguns algumas ate mais muito muita bem
    tambem so nao sim entao la aqui mesmo cada todo toda todos todas outro outra faz fez fazer pode posso poderia
    gostaria queria quero saber diga fale fala falar conte mostra mostre pouco favor dizer explicar explique contar detalhes fica
    the an of in on at to for from by with and or but what which who whom whose how where when why is are was were
    be been being am do does did has have had he him his she her they them their it its this that these those there
    here about any some can could would should will may might my mine you your we our us tell show give know please
    just also more most very not no yes than then as if into out up get got let little briefly something anything
    thing things explain
    el los las unas del al con por para cual cuales quien quienes donde cuando cuanto porque su sus le les lo mi mis
    tu tus usted el ella ellos es son fue esta estan ha han hay tiene tener este estos estas ese esa eso aquel muy
    mas ya si algun todo cada otro puede puedo quiero dime cuentame hace hizo poco decir explicar algo
    il lo gli le di dello della dei degli delle dal dalla nel nella con sul sulla per tra fra ed che chi cui dove
    quale quali perche suo suoi sue lui lei loro io noi voi hanno ho hai sono stato stata essere questo questa quello
    quella piu anche gia non ci ne cosa fatto puo vorrei sapere dimmi raccontami parlami po poco favore dire qualcosa
    les un une des du au aux dans sur avec sans et ou qu quoi qui quel quelle quels quelles comment quand combien
    pourquoi est sont etait ete etre ai avons ont il elle ils elles leur leurs son sa ses ce cet cette ces ca cela je
    toi vous nous moi mon ma mes ton ta tes ne pas plus tres aussi deja oui non fait faire peut peux puis voudrais
    savoir dis raconte parle peu plait dire expliquer quelque chose til
    vitor guedes
  `.split(/\s+/).filter(Boolean));

  const normalizar = (texto) => String(texto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim();
  const pedacos = (texto) => normalizar(texto).split(" ").filter(Boolean);
  const conteudo = (palavras) => palavras.filter((p) => p.length > 1 && !VAZIAS.has(p));

  // Distância de edição com troca de letras vizinhas, parando cedo quando passa do limite.
  function distancia(a, b, limite) {
    if (Math.abs(a.length - b.length) > limite) return limite + 1;
    let antes = null;
    let linha = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const nova = [i];
      let menor = i;
      for (let j = 1; j <= b.length; j++) {
        const custo = a[i - 1] === b[j - 1] ? 0 : 1;
        let valor = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + custo);
        if (antes && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) valor = Math.min(valor, antes[j - 2] + 1);
        nova.push(valor);
        menor = Math.min(menor, valor);
      }
      if (menor > limite) return limite + 1;
      antes = linha;
      linha = nova;
    }
    return linha[b.length];
  }

  // 1 para a mesma palavra, 0,9 para começo de palavra, 0,8 para erro de digitação. Palavra curta só vale igual.
  function parecida(a, b) {
    if (a === b) return 1;
    if (a.length <= 3 || b.length <= 3) return 0;
    const [curta, longa] = a.length <= b.length ? [a, b] : [b, a];
    if (longa.startsWith(curta) && curta.length >= Math.max(4, longa.length / 2)) return 0.9;
    return distancia(a, b, curta.length >= 8 ? 2 : 1) <= (curta.length >= 8 ? 2 : 1) ? 0.8 : 0;
  }

  // Erro de digitação numa palavra vazia ("wher", "qaul") também não diz nada.
  const LONGAS_VAZIAS = [...VAZIAS].filter((p) => p.length >= 4);
  const quaseVazia = (p) => p.length >= 4 && LONGAS_VAZIAS.some((vazia) => parecida(p, vazia) >= 0.8);

  const melhor = (palavra, lista) => lista.reduce((maior, outra) => Math.max(maior, parecida(palavra, outra)), 0);

  function trigramas(palavras) {
    const texto = ` ${palavras.join(" ")} `;
    const grupo = new Set();
    for (let i = 0; i < texto.length - 2; i++) grupo.add(texto.slice(i, i + 3));
    return grupo;
  }

  function dice(a, b) {
    if (!a.size || !b.size) return 0;
    let comum = 0;
    a.forEach((g) => { if (b.has(g)) comum++; });
    return (2 * comum) / (a.size + b.size);
  }

  // Quanto um termo encaixa na pergunta: 0 se falta alguma palavra, senão a média da semelhança.
  // Palavra curta só vale igual; `minimo` é o tamanho a partir do qual se aceita erro de digitação.
  function encaixe(palavras, termo, minimo) {
    if (!termo.length) return 0;
    let soma = 0;
    for (const p of termo) {
      const nota = palavras.reduce((maior, q) => Math.max(maior, q === p ? 1 : p.length >= minimo ? parecida(q, p) : 0), 0);
      if (nota < 0.8) return 0;
      soma += nota;
    }
    return soma / termo.length;
  }

  function indexar(banco) {
    const itens = banco.itens.map((item) => {
      const frases = [item.q, ...item.variantes].map((frase) => {
        const cheias = pedacos(frase).filter((p) => p.length > 1);
        const palavras = conteudo(cheias);
        return { palavras, cheias, gramas: trigramas(palavras), gramasCheias: trigramas(cheias) };
      });
      const chaves = item.chaves.map(pedacos).filter((p) => p.length);
      const vocabulario = [...new Set([...frases.flatMap((f) => f.cheias), ...chaves.flat()])];
      return { item, frases, chaves, vocabulario };
    });
    const presenca = new Map();
    itens.forEach((i) => {
      new Set([...i.frases.flatMap((f) => f.palavras), ...conteudo(i.chaves.flat())])
        .forEach((p) => presenca.set(p, (presenca.get(p) || 0) + 1));
    });
    const total = itens.length;
    const raro = Math.log(1 + total);
    const conhecidas = [...presenca.keys()];
    const pesoDe = (p) => {
      if (presenca.has(p)) return Math.log(1 + total / presenca.get(p));
      let perto = null;
      for (const outra of conhecidas) if (parecida(p, outra) >= 0.8 && (!perto || presenca.get(outra) < presenca.get(perto))) perto = outra;
      return perto ? Math.log(1 + total / presenca.get(perto)) : raro * 0.75;
    };
    const grupos = (lista) => (lista || []).map(pedacos).filter((p) => p.length);
    const conhecida = (p) => presenca.has(p) || conhecidas.some((outra) => parecida(p, outra) >= 0.8);
    return {
      itens, pesoDe, raro, conhecida,
      fora: grupos(banco.termos.fora),
      oi: grupos(banco.termos.oi),
      obrigado: grupos(banco.termos.obrigado),
    };
  }

  // Nota de 0 a 1 para cada item. Junta três sinais: palavras-chave encontradas, semelhança com as formas
  // de perguntar (palavras com peso pela raridade, mais trigramas) e quanto da pergunta o item reconhece.
  function pontuar(indice, todas, palavras) {
    const vazia = !palavras.length;
    const base = vazia ? todas.filter((p) => p.length > 1) : palavras;
    const pesoDe = vazia ? () => 1 : indice.pesoDe;
    const pesos = new Map(base.map((p) => [p, pesoDe(p)]));
    const somaPergunta = base.reduce((soma, p) => soma + pesos.get(p), 0) || 1;
    const gramas = trigramas(base);
    const gramasCheias = trigramas(todas.filter((p) => p.length > 1));
    return indice.itens.map(({ item, frases, chaves, vocabulario }) => {
      let frase = 0;
      let literal = 0;
      for (const f of frases) {
        literal = Math.max(literal, dice(gramasCheias, f.gramasCheias));
        const alvo = vazia ? f.cheias : f.palavras;
        if (!alvo.length || !base.length) continue;
        const cobre = base.reduce((soma, p) => soma + pesos.get(p) * melhor(p, alvo), 0) / somaPergunta;
        const pesoFrase = alvo.reduce((soma, p) => soma + pesoDe(p), 0) || 1;
        const precisa = alvo.reduce((soma, p) => soma + pesoDe(p) * melhor(p, base), 0) / pesoFrase;
        const f1 = cobre + precisa ? (2 * cobre * precisa) / (cobre + precisa) : 0;
        frase = Math.max(frase, 0.6 * f1 + 0.4 * dice(gramas, vazia ? f.gramasCheias : f.gramas));
      }
      let especifica = 0;
      const cobertas = new Set();
      for (const chave of chaves) {
        const qualidade = encaixe(todas, chave, 4);
        if (!qualidade) continue;
        const peso = chave.reduce((soma, p) => soma + (VAZIAS.has(p) || p.length < 2 ? 0.25 : indice.pesoDe(p)), 0);
        especifica = Math.max(especifica, (0.6 + 0.35 * Math.min(1, peso / (1.6 * indice.raro))) * qualidade);
        base.forEach((p) => { if (chave.some((c) => parecida(p, c) >= 0.8)) cobertas.add(p); });
      }
      const cobertura = [...cobertas].reduce((soma, p) => soma + pesos.get(p), 0) / somaPergunta;
      const chave = especifica ? especifica * (0.5 + 0.5 * cobertura) : 0;
      const reconhecida = base.length
        ? base.reduce((soma, p) => soma + (melhor(p, vocabulario) >= 0.8 ? pesos.get(p) : 0), 0) / somaPergunta : 0;
      // A semelhança literal, com as palavras vazias, desempata perguntas que só diferem nelas.
      const nota = (0.88 * (1 - (1 - chave) * (1 - frase)) + 0.12 * literal) * (0.35 + 0.65 * reconhecida);
      return { id: item.id, nota, reconhecida };
    }).sort((a, b) => b.nota - a.nota);
  }

  // Devolve o que fazer com um texto livre: responder, sugerir, recusar ou cumprimentar.
  function interpretar(indice, texto) {
    const todas = pedacos(texto);
    if (!todas.length) return { tipo: "vazio" };
    if (indice.fora.some((t) => encaixe(todas, t, 6))) return { tipo: "fora" };
    const cortesia = new Set();
    let oi = false;
    let obrigado = false;
    indice.oi.forEach((t) => { if (encaixe(todas, t, 99)) { oi = true; t.forEach((p) => cortesia.add(p)); } });
    indice.obrigado.forEach((t) => { if (encaixe(todas, t, 99)) { obrigado = true; t.forEach((p) => cortesia.add(p)); } });
    const restantes = todas.filter((p) => !cortesia.has(p));
    const palavras = conteudo(restantes).filter((p) => indice.conhecida(p) || !quaseVazia(p));
    if (!palavras.length && (oi || obrigado)) return { tipo: obrigado ? "obrigado" : "oi" };
    const notas = pontuar(indice, restantes, palavras);
    const [primeira, segunda] = notas;
    const resultado = { notas: notas.slice(0, 5) };
    if (primeira.nota >= 0.55 && primeira.reconhecida >= 0.6 && (primeira.nota >= 0.8 || primeira.nota - segunda.nota >= 0.08)) {
      return { ...resultado, tipo: "item", id: primeira.id };
    }
    if (primeira.nota >= 0.3 && primeira.reconhecida >= 0.4) {
      const ids = notas.filter((n) => n.nota >= Math.max(0.25, primeira.nota - 0.2)).slice(0, 3).map((n) => n.id);
      return { ...resultado, tipo: "talvez", ids };
    }
    return { ...resultado, tipo: "sem" };
  }

  // ------------------------------------------------------------------ desenho

  const ROBO = `<svg class="bit-robo" viewBox="0 0 64 68" aria-hidden="true" focusable="false">
    <ellipse class="bit-sombra" cx="32" cy="64.5" rx="15" ry="2.5"/>
    <g class="bit-corpo"><g class="bit-cabeca">
      <path class="bit-antena" d="M32 13V6.5"/><circle class="bit-luz" cx="32" cy="5" r="3.2"/>
      <rect class="bit-orelha" x="4" y="27" width="6" height="14" rx="2"/><rect class="bit-orelha" x="54" y="27" width="6" height="14" rx="2"/>
      <rect class="bit-pescoco" x="25" y="52" width="14" height="7" rx="2"/>
      <rect class="bit-rosto" x="9" y="13" width="46" height="40" rx="13"/>
      <rect class="bit-visor" x="15" y="20.5" width="34" height="23" rx="8"/>
      <g class="bit-olhos"><g class="bit-pisca">
        <rect x="22.5" y="26.5" width="5.5" height="9" rx="2.75"/><rect x="36" y="26.5" width="5.5" height="9" rx="2.75"/>
      </g></g>
      <g class="bit-feliz"><path d="M22.5 33q2.75-4.5 5.5 0"/><path d="M36 33q2.75-4.5 5.5 0"/></g>
      <g class="bit-pontos"><circle cx="25" cy="32" r="2"/><circle cx="32" cy="32" r="2"/><circle cx="39" cy="32" r="2"/></g>
      <path class="bit-boca" d="M29 39q3 2 6 0"/>
      <g class="bit-fala"><rect x="27.5" y="37.5" width="2" height="4" rx="1"/><rect x="31" y="36.5" width="2" height="6" rx="1"/><rect x="34.5" y="37.5" width="2" height="4" rx="1"/></g>
    </g></g>
  </svg>`;
  const ICONES = {
    fechar: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    recomecar: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4"/></svg>',
    enviar: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  };

  if (estilo && !um(`link[href="${estilo}"]`)) {
    const folha = document.createElement("link");
    folha.rel = "stylesheet";
    folha.href = estilo;
    document.head.append(folha);
  }

  const raizBit = document.createElement("div");
  raizBit.className = "bit";
  raizBit.dataset.estado = "";
  raizBit.innerHTML = `
    <button type="button" class="bit-lancar" aria-haspopup="dialog" aria-expanded="false" aria-controls="bit-painel">
      <span class="bit-rotulo" aria-hidden="true"></span>${ROBO}
    </button>
    <section class="bit-painel" id="bit-painel" role="dialog" aria-modal="false" aria-labelledby="bit-nome" aria-describedby="bit-papel">
      <header class="bit-topo">
        <span class="bit-avatar">${ROBO}</span>
        <div class="bit-quem"><h2 id="bit-nome">Bit</h2><p id="bit-papel"></p></div>
        <button type="button" class="bit-botao" data-acao="recomecar">${ICONES.recomecar}</button>
        <button type="button" class="bit-botao" data-acao="fechar">${ICONES.fechar}</button>
      </header>
      <div class="bit-conversa" role="log" aria-live="polite" aria-relevant="additions" tabindex="-1"></div>
      <div class="bit-sugestoes">
        <div class="bit-temas" role="group"></div>
        <div class="bit-chips" role="group"></div>
      </div>
      <form class="bit-campo" autocomplete="off">
        <label class="bit-oculto" for="bit-pergunta"></label>
        <input id="bit-pergunta" type="text" maxlength="300" enterkeyhint="send" spellcheck="true">
        <button type="submit" class="bit-enviar">${ICONES.enviar}</button>
      </form>
      <p class="bit-nota"></p>
    </section>`;
  const lancar = um(".bit-lancar", raizBit);
  const painel = um(".bit-painel", raizBit);
  const conversa = um(".bit-conversa", raizBit);
  const temas = um(".bit-temas", raizBit);
  const chips = um(".bit-chips", raizBit);
  const formulario = um(".bit-campo", raizBit);
  const campo = um("input", formulario);
  lancar.setAttribute("aria-label", rotulo);
  um(".bit-rotulo", lancar).textContent = rotulo;
  painel.inert = true;
  document.body.append(raizBit);

  // ------------------------------------------------------------------ estado

  let banco = null;
  let indice = null;
  let carregando = null;
  let enderecoAtual = "";
  let aberto = false;
  let ocupado = false;
  const estado = { tema: "", mensagens: [] };

  const idiomaDaPagina = () => document.body.dataset.idioma || "pt";
  const enderecoDoIdioma = (idioma) => enderecoDados.replace(/bit-[a-z]{2}\.json/, `bit-${idioma}.json`);

  function lerConversa() {
    try {
      const salvo = JSON.parse(sessionStorage.getItem(CHAVE) || "null");
      if (salvo && Array.isArray(salvo.mensagens)) Object.assign(estado, salvo);
    } catch { /* sessão indisponível */ }
  }
  function guardarConversa() {
    estado.mensagens = estado.mensagens.slice(-40);
    try { sessionStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sessão indisponível */ }
  }

  function carregar() {
    const endereco = enderecoDoIdioma(idiomaDaPagina());
    if (carregando && endereco === enderecoAtual) return carregando;
    enderecoAtual = endereco;
    carregando = fetch(endereco)
      .then((resposta) => { if (!resposta.ok) throw new Error(String(resposta.status)); return resposta.json(); })
      .then((json) => {
        banco = json;
        banco.porId = new Map(banco.itens.map((item) => [item.id, item]));
        banco.bancoDe = new Map(banco.bancos.flatMap((b) => b.itens.map((id) => [id, b.id])));
        indice = indexar(banco);
        aplicarTextos();
        return banco;
      })
      .catch((erro) => { carregando = null; throw erro; });
    return carregando;
  }

  // ------------------------------------------------------------------ humor e olhar

  let relogio = 0;
  function humor(nome, duracao) {
    clearTimeout(relogio);
    raizBit.dataset.estado = nome;
    if (duracao) relogio = setTimeout(() => { raizBit.dataset.estado = ""; }, duracao);
  }

  let ponteiro = null;
  let quadro = 0;
  function olhar() {
    quadro = 0;
    if (!ponteiro) return;
    const alvo = aberto ? um(".bit-avatar", raizBit) : lancar;
    const caixa = alvo.getBoundingClientRect();
    const dx = ponteiro[0] - (caixa.left + caixa.width / 2);
    const dy = ponteiro[1] - (caixa.top + caixa.height * 0.45);
    const longe = Math.hypot(dx, dy) || 1;
    const forca = Math.min(1, longe / 240);
    raizBit.style.setProperty("--bit-olhar-x", `${((dx / longe) * 2.6 * forca).toFixed(2)}px`);
    raizBit.style.setProperty("--bit-olhar-y", `${((dy / longe) * 1.8 * forca).toFixed(2)}px`);
  }
  document.addEventListener("pointermove", (evento) => {
    if (!movimento.matches || evento.pointerType === "touch") return;
    ponteiro = [evento.clientX, evento.clientY];
    quadro ||= requestAnimationFrame(olhar);
  }, { passive: true });
  setInterval(() => {
    if (!aberto && !raizBit.dataset.estado && !document.hidden && movimento.matches) humor("acena", 1200);
  }, 16000);

  // ------------------------------------------------------------------ textos

  const ui = () => banco.ui;
  const elemento = (tag, classe, texto) => {
    const novo = document.createElement(tag);
    if (classe) novo.className = classe;
    if (texto !== undefined) novo.textContent = texto;
    return novo;
  };
  const externo = (href) => /^(?:[a-z]+:)?\/\//i.test(href) || href.startsWith("mailto:");
  const destino = (href) => (externo(href) ? href : raiz + href);

  function aplicarTextos() {
    const textos = ui();
    um("#bit-nome", raizBit).textContent = textos.nome;
    um("#bit-papel", raizBit).textContent = textos.papel;
    for (const [acao, nome] of [["recomecar", textos.recomecar], ["fechar", textos.fechar]]) {
      const botao = um(`[data-acao="${acao}"]`, raizBit);
      botao.setAttribute("aria-label", nome);
      botao.title = nome;
    }
    um("label", formulario).textContent = textos.campo;
    campo.placeholder = textos.exemplo;
    um(".bit-enviar", formulario).setAttribute("aria-label", textos.enviar);
    um(".bit-nota", raizBit).textContent = textos.nota;
    temas.setAttribute("aria-label", textos.temas);
    chips.setAttribute("aria-label", textos.sugestoes);
    desenharTemas();
    desenharConversa();
  }

  function desenharTemas() {
    if (!banco.bancos.some((b) => b.id === estado.tema)) estado.tema = banco.bancos[0].id;
    temas.replaceChildren(...banco.bancos.map((b) => {
      const botao = elemento("button", "bit-tema", b.nome);
      botao.type = "button";
      botao.dataset.tema = b.id;
      botao.setAttribute("aria-pressed", String(b.id === estado.tema));
      return botao;
    }));
    const ativo = um('[aria-pressed="true"]', temas);
    const inicio = ativo.offsetLeft - temas.offsetLeft;
    if (inicio < temas.scrollLeft || inicio + ativo.offsetWidth > temas.scrollLeft + temas.clientWidth) {
      temas.scrollLeft = inicio - 12;
    }
    desenharChips();
  }

  function desenharChips() {
    const perguntadas = new Set(estado.mensagens.filter((m) => m.tipo === "item").map((m) => m.id));
    const tema = banco.bancos.find((b) => b.id === estado.tema);
    chips.replaceChildren(...tema.itens.map((id, n) => {
      const botao = elemento("button", "bit-chip", banco.porId.get(id).q);
      botao.type = "button";
      botao.dataset.item = id;
      botao.style.setProperty("--n", n);
      if (perguntadas.has(id)) botao.classList.add("bit-feita");
      return botao;
    }));
  }

  function listaDeLinks(links) {
    const lista = elemento("ul", "bit-links");
    links.forEach((link) => {
      const item = elemento("li");
      const a = elemento("a", "", link.texto);
      a.href = destino(link.href);
      if (externo(link.href) && !link.href.startsWith("mailto:")) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      item.append(a);
      lista.append(item);
    });
    return lista;
  }

  // Cada mensagem guardada é só um tipo e um id; o texto vem do banco do idioma da página.
  function montar(mensagem) {
    const textos = ui();
    if (mensagem.tipo === "voce") {
      const balao = elemento("div", "bit-msg bit-voce");
      balao.append(elemento("span", "bit-oculto", `${textos.voce}: `), mensagem.id ? banco.porId.get(mensagem.id)?.q || "" : mensagem.texto);
      return balao;
    }
    const balao = elemento("div", "bit-msg bit-ele");
    balao.append(elemento("span", "bit-oculto", `${textos.nome}: `));
    const paragrafo = (texto) => balao.append(elemento("p", "", texto));
    if (mensagem.tipo === "item") {
      const item = banco.porId.get(mensagem.id);
      if (!item) return null;
      paragrafo(item.a);
      if (item.links.length) balao.append(listaDeLinks(item.links));
    } else if (mensagem.tipo === "talvez") {
      paragrafo(textos.talvez);
      const opcoes = elemento("div", "bit-opcoes");
      mensagem.ids.filter((id) => banco.porId.has(id)).forEach((id) => {
        const botao = elemento("button", "bit-chip", banco.porId.get(id).q);
        botao.type = "button";
        botao.dataset.item = id;
        opcoes.append(botao);
      });
      balao.append(opcoes);
    } else if (mensagem.tipo === "fora" || mensagem.tipo === "sem") {
      paragrafo(mensagem.tipo === "fora" ? textos.fora : textos.sem_resposta);
      balao.append(listaDeLinks(banco.redirecionar.contato));
      paragrafo(textos.ver_tambem);
      balao.append(listaDeLinks(banco.redirecionar.secoes));
    } else if (mensagem.tipo === "obrigado") {
      paragrafo(textos.obrigado);
      balao.append(listaDeLinks(banco.redirecionar.contato));
    } else if (mensagem.tipo === "oi") {
      paragrafo(textos.oi);
    } else {
      paragrafo(textos.ola);
    }
    return balao;
  }

  function desenharConversa() {
    if (!estado.mensagens.length) estado.mensagens.push({ tipo: "ola" });
    conversa.replaceChildren(...estado.mensagens.map(montar).filter(Boolean));
    conversa.scrollTop = conversa.scrollHeight;
  }

  // As palavras entram uma a uma; o texto inteiro já está no DOM para quem usa leitor de tela.
  function revelar(balao) {
    if (!movimento.matches) return 0;
    const andarilho = document.createTreeWalker(balao, NodeFilter.SHOW_TEXT);
    const nos = [];
    while (andarilho.nextNode()) if (!andarilho.currentNode.parentElement.closest(".bit-oculto")) nos.push(andarilho.currentNode);
    const total = nos.reduce((soma, no) => soma + no.nodeValue.split(/\s+/).filter(Boolean).length, 0);
    const passo = Math.min(22, 1100 / Math.max(1, total));
    let n = 0;
    nos.forEach((no) => {
      const pedaco = document.createDocumentFragment();
      no.nodeValue.split(/(\s+)/).forEach((parte) => {
        if (!parte) return;
        if (/^\s+$/.test(parte)) { pedaco.append(parte); return; }
        const palavra = elemento("span", "bit-palavra", parte);
        palavra.style.animationDelay = `${Math.round(n++ * passo)}ms`;
        pedaco.append(palavra);
      });
      no.replaceWith(pedaco);
    });
    return n * passo + 280;
  }

  const descer = () => { conversa.scrollTop = conversa.scrollHeight; };

  function acrescentar(mensagem, animar) {
    estado.mensagens.push(mensagem);
    guardarConversa();
    const balao = montar(mensagem);
    if (!balao) return 0;
    conversa.append(balao);
    const duracao = animar ? revelar(balao) : 0;
    requestAnimationFrame(descer);
    return duracao;
  }

  const espera = (ms) => new Promise((pronto) => setTimeout(pronto, ms));

  async function responder(pedido) {
    if (ocupado || !banco) return;
    ocupado = true;
    formulario.setAttribute("aria-busy", "true");
    acrescentar(pedido.id ? { tipo: "voce", id: pedido.id } : { tipo: "voce", texto: pedido.texto });
    const resposta = pedido.id ? { tipo: "item", id: pedido.id } : interpretar(indice, pedido.texto);
    const digitando = elemento("div", "bit-msg bit-ele bit-digitando");
    digitando.setAttribute("aria-label", ui().digitando);
    digitando.setAttribute("role", "status");
    digitando.append(elemento("i"), elemento("i"), elemento("i"));
    conversa.append(digitando);
    requestAnimationFrame(descer);
    humor("pensa");
    const tamanho = resposta.tipo === "item" ? banco.porId.get(resposta.id).a.length : 120;
    await espera(movimento.matches ? 420 + Math.min(480, tamanho * 1.2) : 200);
    digitando.remove();
    const mensagem = { tipo: resposta.tipo };
    if (resposta.id) mensagem.id = resposta.id;
    if (resposta.ids) mensagem.ids = resposta.ids;
    if (resposta.tipo === "vazio") mensagem.tipo = "sem";
    humor("fala");
    const duracao = acrescentar(mensagem, true);
    const final = { item: "feliz", obrigado: "feliz", oi: "feliz", talvez: "pensa", fora: "nao", sem: "nao" }[mensagem.tipo];
    setTimeout(() => humor(final, 1300), Math.max(400, duracao));
    if (mensagem.tipo === "item") {
      estado.tema = banco.bancoDe.get(mensagem.id);
      guardarConversa();
      desenharTemas();
    } else {
      desenharChips();
    }
    formulario.removeAttribute("aria-busy");
    ocupado = false;
  }

  // ------------------------------------------------------------------ abrir e fechar

  const focaveis = () => [...painel.querySelectorAll("button, a[href], input")].filter((e) => !e.disabled && e.offsetParent);
  let travado = false;

  function ajustarModo() {
    const modal = aberto && celular.matches;
    painel.setAttribute("aria-modal", String(modal));
    document.documentElement.classList.toggle("bit-tela-cheia", modal);
    travado = modal;
  }

  async function abrir() {
    if (aberto) { campo.focus(); return; }
    lancar.setAttribute("aria-busy", "true");
    try {
      await carregar();
    } catch {
      location.href = contato;
      return;
    } finally {
      lancar.removeAttribute("aria-busy");
    }
    aberto = true;
    painel.inert = false;
    raizBit.classList.add("bit-aberto");
    lancar.setAttribute("aria-expanded", "true");
    ajustarModo();
    descer();
    humor("acena", 1000);
    if (toque.matches) painel.focus({ preventScroll: true });
    else campo.focus({ preventScroll: true });
  }

  function fechar() {
    if (!aberto) return;
    aberto = false;
    raizBit.classList.remove("bit-aberto");
    lancar.setAttribute("aria-expanded", "false");
    ajustarModo();
    painel.inert = true;
    lancar.focus({ preventScroll: true });
  }

  function recomecar() {
    estado.mensagens = [];
    estado.tema = "";
    guardarConversa();
    desenharTemas();
    desenharConversa();
    campo.value = "";
    campo.focus({ preventScroll: true });
  }

  painel.tabIndex = -1;
  lancar.addEventListener("click", abrir);
  for (const evento of ["pointerenter", "focus", "touchstart"]) {
    lancar.addEventListener(evento, () => { carregar().catch(() => {}); }, { once: true, passive: true });
  }
  painel.addEventListener("click", (evento) => {
    const botao = evento.target.closest("button");
    if (botao?.dataset.acao === "fechar") fechar();
    else if (botao?.dataset.acao === "recomecar") recomecar();
    else if (botao?.dataset.tema) {
      estado.tema = botao.dataset.tema;
      guardarConversa();
      desenharTemas();
    } else if (botao?.dataset.item) responder({ id: botao.dataset.item });
    const link = evento.target.closest("a[href]");
    if (link && celular.matches && !link.target) fechar();
  });
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const texto = campo.value.trim();
    if (!texto || ocupado) return;
    campo.value = "";
    responder({ texto });
  });
  document.addEventListener("keydown", (evento) => {
    if (!aberto) return;
    if (evento.key === "Escape") {
      evento.preventDefault();
      fechar();
    } else if (evento.key === "Tab" && travado) {
      const lista = focaveis();
      if (!lista.length) return;
      const [primeiro, ultimo] = [lista[0], lista[lista.length - 1]];
      if (evento.shiftKey && (document.activeElement === primeiro || document.activeElement === painel)) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    }
  });
  celular.addEventListener("change", ajustarModo);
  document.addEventListener("click", (evento) => {
    const gatilho = evento.target.closest("[data-abrir-bit]");
    if (!gatilho) return;
    evento.preventDefault();
    abrir();
  });

  // No celular, o painel acompanha a parte da tela que o teclado deixa livre.
  if (window.visualViewport) {
    const tela = window.visualViewport;
    const ajustar = () => {
      raizBit.style.setProperty("--bit-altura", `${tela.height}px`);
      raizBit.style.setProperty("--bit-topo", `${tela.offsetTop}px`);
      if (aberto) requestAnimationFrame(descer);
    };
    tela.addEventListener("resize", ajustar);
    tela.addEventListener("scroll", ajustar);
    ajustar();
  }

  // Se a página trocar de idioma sem recarregar, Bit troca junto.
  new MutationObserver(() => {
    if (!banco || banco.idioma === idiomaDaPagina()) return;
    carregar().catch(() => {});
  }).observe(document.body, { attributes: true, attributeFilter: ["data-idioma"] });

  lerConversa();

  window.Bit = {
    abrir,
    fechar,
    async buscar(texto) {
      await carregar();
      return interpretar(indice, texto);
    },
  };
})();
