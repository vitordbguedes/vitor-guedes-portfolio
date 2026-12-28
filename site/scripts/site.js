// Tudo aqui é acréscimo: a página é lida e navegada por inteiro sem este arquivo.
(() => {
  "use strict";
  const um = (seletor, base = document) => base.querySelector(seletor);
  const todos = (seletor, base = document) => [...base.querySelectorAll(seletor)];

  // O desenho dos 762 quadros é refeito quando a área muda de tamanho.
  if (window.desenharCampo && "ResizeObserver" in window) {
    const observador = new ResizeObserver((itens) => itens.forEach((item) => window.desenharCampo(item.target)));
    todos("[data-campo]").forEach((campo) => observador.observe(campo));
  }

  // Idioma escolhido fica guardado. Os sites dos projetos, no mesmo endereço, leem a mesma chave.
  const idioma = document.body.dataset.idioma;
  const guardar = (valor) => {
    try { localStorage.setItem("vg-lang", valor); } catch { /* navegação privada */ }
  };
  if (idioma !== "pt") guardar(idioma);
  todos("[data-idioma-alvo]").forEach((link) => {
    link.addEventListener("click", () => {
      guardar(link.dataset.idiomaAlvo);
      if (location.hash) link.hash = location.hash;
    });
  });

  // Títulos: a seleção cresce com a rolagem, como o cursor arrastado sobre o texto num editor.
  const titulos = todos("main h2");
  if (titulos.length && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    titulos.forEach((titulo) => {
      const selecao = document.createElement("span");
      selecao.className = "selecao";
      selecao.append(...titulo.childNodes);
      titulo.append(selecao);
    });
    let pedido = 0;
    const medir = () => {
      pedido = 0;
      const altura = window.innerHeight;
      titulos.forEach((titulo) => {
        const topo = titulo.getBoundingClientRect().top;
        const parte = Math.min(1, Math.max(0, (altura * 0.92 - topo) / (altura * 0.45)));
        titulo.style.setProperty("--selecao", parte.toFixed(3));
      });
    };
    const agendar = () => { pedido ||= requestAnimationFrame(medir); };
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    medir();
  }

  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ponteiroFino = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Blocos entram ao rolar. Sem observador, tudo já aparece.
  const revelar = todos(".revelar");
  if (revelar.length && !calmo && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-revelar");
    const vigia = new IntersectionObserver((itens) => itens.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add("visto");
      vigia.unobserve(item.target);
    }), { rootMargin: "0px 0px -8% 0px" });
    revelar.forEach((bloco) => vigia.observe(bloco));
    addEventListener("beforeprint", () => revelar.forEach((bloco) => bloco.classList.add("visto")));
  }

  // Números sobem do zero quando aparecem. O texto final é sempre o original.
  const contar = todos("[data-contar]");
  if (contar.length && !calmo && "IntersectionObserver" in window) {
    const animar = (alvo) => {
      const no = [...alvo.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.nodeValue));
      if (!no) return;
      const original = no.nodeValue;
      const achado = original.match(/\d+(?:[.,]\d+)?/);
      const decimal = achado[0].match(/[.,](\d+)$/);
      const casas = decimal ? decimal[1].length : 0;
      const valor = parseFloat(achado[0].replace(",", "."));
      const inicio = performance.now();
      const passo = (agora) => {
        const t = Math.min(1, (agora - inicio) / 1100);
        const atual = (valor * (1 - Math.pow(1 - t, 3))).toFixed(casas);
        no.nodeValue = original.replace(achado[0], decimal ? atual.replace(".", decimal[0][0]) : atual);
        if (t < 1) requestAnimationFrame(passo);
        else no.nodeValue = original;
      };
      requestAnimationFrame(passo);
    };
    const vigia = new IntersectionObserver((itens) => itens.forEach((item) => {
      if (!item.isIntersecting) return;
      vigia.unobserve(item.target);
      animar(item.target);
    }), { threshold: .6 });
    contar.forEach((alvo) => vigia.observe(alvo));
  }

  // A luz dos painéis segue o ponteiro, e o que é clicável mostra uma bolha discreta ao lado do cursor.
  if (ponteiroFino) {
    const luz = ".pilares > li, .paineis article, .fatos li, .camadas article, .metodo > div, .projeto, .cargos > li, .lideranca article, .competencias > div, .formacao > div, .case-linha, .proximo";
    document.addEventListener("pointermove", (evento) => {
      const painel = evento.target.closest && evento.target.closest(luz);
      if (!painel) return;
      const caixa = painel.getBoundingClientRect();
      painel.style.setProperty("--mx", `${evento.clientX - caixa.left}px`);
      painel.style.setProperty("--my", `${evento.clientY - caixa.top}px`);
    }, { passive: true });

    const bolha = document.createElement("div");
    bolha.className = "cta-cursor";
    bolha.setAttribute("aria-hidden", "true");
    document.body.append(bolha);
    let ativo = null;
    document.addEventListener("pointermove", (evento) => {
      const alvo = evento.target.closest && evento.target.closest("[data-cta]");
      bolha.style.setProperty("--cx", `${evento.clientX}px`);
      bolha.style.setProperty("--cy", `${evento.clientY}px`);
      if (alvo !== ativo) {
        ativo = alvo;
        if (alvo) bolha.textContent = alvo.dataset.cta;
        bolha.classList.toggle("ativo", Boolean(alvo));
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => { ativo = null; bolha.classList.remove("ativo"); });
  }

  // Menu do celular: fecha ao escolher uma seção, ao tocar fora e com Esc.
  const gaveta = um(".gaveta");
  if (gaveta) {
    const fechar = () => { gaveta.open = false; };
    todos("a", gaveta).forEach((link) => link.addEventListener("click", fechar));
    document.addEventListener("click", (evento) => { if (!gaveta.contains(evento.target)) fechar(); });
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape" && gaveta.open) { fechar(); um("summary", gaveta).focus(); }
    });
  }

  // O menu marca a seção que está na tela.
  const links = new Map(todos('.secoes a[href^="#"]').map((link) => [link.hash.slice(1), link]));
  if (links.size && "IntersectionObserver" in window) {
    const alvos = todos(".secao").filter((secao) => secao.id);
    let marcado = null;
    const vigia = new IntersectionObserver(() => {
      const linha = innerHeight * 0.35;
      const atual = alvos.filter((secao) => secao.getBoundingClientRect().top <= linha).pop();
      const link = atual ? links.get(atual.id) || null : null;
      if (link === marcado) return;
      if (marcado) marcado.removeAttribute("aria-current");
      if (link) link.setAttribute("aria-current", "location");
      marcado = link;
    }, { rootMargin: "-35% 0px -64% 0px" });
    alvos.forEach((secao) => vigia.observe(secao));
  }

  // Copiar o e-mail.
  todos("[data-copiar]").forEach((botao) => {
    if (!navigator.clipboard) { botao.hidden = true; return; }
    const texto = botao.textContent;
    botao.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(botao.dataset.copiar);
        botao.textContent = botao.dataset.feito;
        setTimeout(() => { botao.textContent = texto; }, 2000);
      } catch { botao.hidden = true; }
    });
  });

  // Formulário de contato.
  const formulario = um("#form");
  if (formulario) {
    const retorno = um(".retorno", formulario);
    const campos = ["email", "assunto", "mensagem"].map((nome) => formulario.elements[nome]);
    const app = um("[data-app]", formulario);

    const avisar = (texto, falhou) => {
      retorno.textContent = texto;
      retorno.classList.toggle("falhou", Boolean(falhou));
    };
    const rascunho = () => {
      const [, assunto, mensagem] = campos.map((campo) => campo.value.trim());
      const partes = [];
      if (assunto) partes.push("subject=" + encodeURIComponent(assunto));
      if (mensagem) partes.push("body=" + encodeURIComponent(mensagem));
      app.href = app.href.split("?")[0] + (partes.length ? "?" + partes.join("&") : "");
    };
    campos.forEach((campo) => campo.addEventListener("input", () => {
      campo.removeAttribute("aria-invalid");
      rascunho();
    }));

    formulario.addEventListener("submit", async (evento) => {
      evento.preventDefault();
      const errado = campos.find((campo) => !campo.value.trim() || !campo.checkValidity());
      if (errado) {
        errado.setAttribute("aria-invalid", "true");
        errado.focus();
        avisar(formulario.dataset[errado.name], true);
        return;
      }
      if (formulario.elements._honey.value) return;
      const [email, assunto, mensagem] = campos.map((campo) => campo.value.trim());
      const botao = um("button[type=submit]", formulario);
      botao.disabled = true;
      avisar(formulario.dataset.enviando);
      try {
        const resposta = await fetch(formulario.action, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ email, assunto, mensagem, _subject: assunto, _template: "table" }),
        });
        const dados = await resposta.json();
        if (!resposta.ok || String(dados.success) !== "true") throw new Error("recusado");
        formulario.reset();
        rascunho();
        avisar(formulario.dataset.ok);
      } catch {
        avisar(formulario.dataset.erro, true);
      } finally {
        botao.disabled = false;
      }
    });
  }
})();
