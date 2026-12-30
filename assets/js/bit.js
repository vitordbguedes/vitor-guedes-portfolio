// Bit, o robô do canto da tela. Aqui ficam o desenho, o painel e o humor dele. A conversa vem do projeto Bit,
// publicado em p/bit/: p/bit/motor.js escolhe o que dizer, só com fatos do portfólio e sem modelo de linguagem.
// Os textos do painel vêm de dados/bit-<idioma>.json.
(() => {
  "use strict";
  const script = document.currentScript;
  if (!script || window.Bit) return;
  const { dados: enderecoDados = "", raiz = "", estilo = "", rotulo = "Bit", contato = "#contact", motor: enderecoMotor = `${raiz}p/bit/motor.js` } = script.dataset;
  const CHAVE = "vg-bit-conversa-3";
  const movimento = matchMedia("(prefers-reduced-motion: no-preference)");
  const toque = matchMedia("(hover: none)");
  const celular = matchMedia("(max-width: 600px), (max-width: 960px) and (max-height: 500px)");
  const um = (seletor, base = document) => base.querySelector(seletor);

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
    <section class="bit-painel" id="bit-painel" role="dialog" aria-modal="false" aria-labelledby="bit-nome">
      <header class="bit-topo">
        <span class="bit-avatar">${ROBO}</span>
        <div class="bit-quem"><h2 id="bit-nome">Bit</h2></div>
        <button type="button" class="bit-botao" data-acao="recomecar">${ICONES.recomecar}</button>
        <button type="button" class="bit-botao" data-acao="fechar">${ICONES.fechar}</button>
      </header>
      <div class="bit-conversa" role="log" aria-live="polite" aria-relevant="additions" tabindex="-1"></div>
      <form class="bit-campo" autocomplete="off">
        <label class="bit-oculto" for="bit-pergunta"></label>
        <input id="bit-pergunta" type="text" maxlength="300" enterkeyhint="send" spellcheck="true">
        <button type="submit" class="bit-enviar">${ICONES.enviar}</button>
      </form>
    </section>`;
  const lancar = um(".bit-lancar", raizBit);
  const painel = um(".bit-painel", raizBit);
  const conversa = um(".bit-conversa", raizBit);
  const formulario = um(".bit-campo", raizBit);
  const campo = um("input", formulario);
  lancar.setAttribute("aria-label", rotulo);
  um(".bit-rotulo", lancar).textContent = rotulo;
  painel.inert = true;
  document.body.append(raizBit);

  // ------------------------------------------------------------------ estado

  let banco = null;
  let motor = null;
  let carregando = null;
  let enderecoAtual = "";
  let aberto = false;
  let ocupado = false;
  const estado = { idioma: "", memoria: null, mensagens: [] };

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
    if (motor) estado.memoria = motor.memory();
    try { sessionStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sessão indisponível */ }
  }

  let scriptDoMotor = null;
  function carregarMotor() {
    if (window.BitMotor) return Promise.resolve(window.BitMotor);
    scriptDoMotor ||= new Promise((pronto, falhou) => {
      const novo = document.createElement("script");
      novo.src = enderecoMotor;
      novo.onload = () => pronto(window.BitMotor);
      novo.onerror = () => { scriptDoMotor = null; novo.remove(); falhou(new Error("motor")); };
      document.head.append(novo);
    });
    return scriptDoMotor;
  }

  // Nome completo só no rodapé do site: na conversa, Bit diz "Vitor".
  const curto = (texto) => texto && texto.replaceAll("Vitor Guedes", "Vitor");
  const falaDele = (fala) => ({
    de: "bit", desfecho: fala.outcome, texto: curto(fala.text), convite: curto(fala.next),
    sugestoes: fala.asks, ir: fala.go, links: fala.links, fontes: fala.sources.map((fonte) => ({ ...fonte, text: curto(fonte.text) })),
  });

  // Saudação curta, do banco do site, e o convite que o motor abriu.
  function comecar(idioma, textos) {
    estado.idioma = idioma;
    estado.mensagens = [{ ...falaDele(motor.open()), texto: textos.ola, ir: undefined, links: [], fontes: [] }];
    guardarConversa();
  }

  function carregar() {
    const endereco = enderecoDoIdioma(idiomaDaPagina());
    if (carregando && endereco === enderecoAtual) return carregando;
    enderecoAtual = endereco;
    const idioma = idiomaDaPagina();
    carregando = Promise.all([
      fetch(endereco).then((resposta) => { if (!resposta.ok) throw new Error(String(resposta.status)); return resposta.json(); }),
      carregarMotor(),
    ])
      .then(async ([json, fabrica]) => {
        // A conversa guardada só continua no idioma em que começou.
        const continua = estado.idioma === idioma && estado.memoria && estado.mensagens.length;
        motor = await fabrica.criar(idioma, continua ? estado.memoria : undefined);
        if (!continua) comecar(idioma, json.ui);
        banco = json;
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
  // Página do próprio portfólio abre na mesma aba, no caminho relativo desta página.
  const CASA = "https://vitordbguedes.github.io/vitor-guedes-portfolio/";
  function destino(href) {
    if (!href.startsWith(CASA)) return href;
    const caminho = href.slice(CASA.length);
    const idioma = idiomaDaPagina();
    // Seções e cases têm página em cada idioma; os projetos em p/ e a página do WhatsApp têm uma só.
    const pasta = idioma === "pt" || /^(p|whatsapp)\//.test(caminho) ? "" : `${idioma}/`;
    return `${raiz}${pasta}${caminho}`.replace(/^#/, "./#") || "./";
  }

  function aplicarTextos() {
    const textos = ui();
    um("#bit-nome", raizBit).textContent = textos.nome;
    for (const [acao, nome] of [["recomecar", textos.recomecar], ["fechar", textos.fechar]]) {
      const botao = um(`[data-acao="${acao}"]`, raizBit);
      botao.setAttribute("aria-label", nome);
      botao.title = nome;
    }
    um("label", formulario).textContent = textos.campo;
    campo.placeholder = textos.exemplo;
    um(".bit-enviar", formulario).setAttribute("aria-label", textos.enviar);
    desenharConversa();
  }

  function listaDeLinks(links) {
    const lista = elemento("ul", "bit-links");
    links.forEach((link) => {
      const item = elemento("li");
      const a = elemento("a", "", link.text);
      a.href = destino(link.href);
      if ((externo(destino(link.href)) && !link.href.startsWith("mailto:")) || link.href.endsWith("/whatsapp/")) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      item.append(a);
      lista.append(item);
    });
    return lista;
  }

  function montar(mensagem) {
    const textos = ui();
    const dele = mensagem.de === "bit";
    const balao = elemento("div", `bit-msg ${dele ? "bit-ele" : "bit-voce"}`);
    balao.append(elemento("span", "bit-oculto", `${dele ? textos.nome : textos.voce}: `));
    if (!dele) {
      balao.append(mensagem.texto);
      return balao;
    }
    balao.append(elemento("p", "", mensagem.texto));
    const links = [...mensagem.links, ...mensagem.fontes];
    if (links.length) balao.append(listaDeLinks(links));
    if (mensagem.ir && !estaAqui(mensagem.ir.href)) {
      const ir = elemento("a", "bit-ir", mensagem.ir.text);
      ir.href = destino(mensagem.ir.href);
      if (externo(ir.getAttribute("href"))) {
        ir.target = "_blank";
        ir.rel = "noopener";
      }
      balao.append(ir);
    }
    if (mensagem.convite) balao.append(elemento("p", "", mensagem.convite));
    return balao;
  }

  // A página do case ou projeto que já está aberta não vira botão.
  function estaAqui(href) {
    const alvo = new URL(destino(href), location.href);
    return !alvo.hash && alvo.origin === location.origin && alvo.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "");
  }

  // Perguntas prontas depois da última fala: um clique envia.
  function sugerir() {
    um(".bit-sugestoes", conversa)?.remove();
    const ultima = estado.mensagens[estado.mensagens.length - 1];
    if (ultima?.de !== "bit" || !ultima.sugestoes?.length) return;
    const grupo = elemento("div", "bit-sugestoes");
    ultima.sugestoes.forEach((pergunta) => {
      const botao = elemento("button", "", pergunta);
      botao.type = "button";
      botao.dataset.pergunta = pergunta;
      grupo.append(botao);
    });
    conversa.append(grupo);
  }

  function desenharConversa() {
    conversa.replaceChildren(...estado.mensagens.map(montar).filter(Boolean));
    sugerir();
    descer();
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

  // Desce até o fim, mas sem passar da última pergunta: resposta maior que a tela começa a ser lida pelo começo.
  const descer = () => {
    const perguntas = conversa.querySelectorAll(".bit-voce");
    const ultima = perguntas[perguntas.length - 1];
    conversa.scrollTop = ultima ? ultima.offsetTop - conversa.offsetTop - 12 : conversa.scrollHeight;
  };

  function acrescentar(mensagem, animar) {
    estado.mensagens.push(mensagem);
    guardarConversa();
    const balao = montar(mensagem);
    if (!balao) return 0;
    conversa.append(balao);
    const duracao = animar ? revelar(balao) : 0;
    sugerir();
    requestAnimationFrame(descer);
    return duracao;
  }

  const espera = (ms) => new Promise((pronto) => setTimeout(pronto, ms));

  async function responder(texto) {
    if (ocupado || !motor) return;
    ocupado = true;
    formulario.setAttribute("aria-busy", "true");
    acrescentar({ de: "voce", texto });
    const digitando = elemento("div", "bit-msg bit-ele bit-digitando");
    digitando.setAttribute("aria-label", ui().digitando);
    digitando.setAttribute("role", "status");
    digitando.append(elemento("i"), elemento("i"), elemento("i"));
    conversa.append(digitando);
    requestAnimationFrame(descer);
    humor("pensa");
    const [fala] = await Promise.all([motor.ask(texto), espera(movimento.matches ? 650 : 200)]);
    digitando.remove();
    humor("fala");
    const mensagem = falaDele(fala);
    const duracao = acrescentar(mensagem, true);
    const final = { answer: "feliz", social: "feliz", partial: "pensa", clarify: "pensa" }[mensagem.desfecho] || "nao";
    setTimeout(() => humor(final, 1300), Math.max(400, duracao));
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
    if (!motor || ocupado) return;
    comecar(estado.idioma, ui());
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
    else if (botao?.dataset.pergunta && !ocupado) {
      // O botão some com o clique; o foco vai para o campo, menos no toque, onde o teclado cobriria a resposta.
      (toque.matches ? painel : campo).focus({ preventScroll: true });
      responder(botao.dataset.pergunta);
    }
    const link = evento.target.closest("a[href]");
    if (link && celular.matches && !link.target) fechar();
  });
  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const texto = campo.value.trim();
    if (!texto || ocupado) return;
    campo.value = "";
    responder(texto);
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

  window.Bit = { abrir, fechar };
})();
