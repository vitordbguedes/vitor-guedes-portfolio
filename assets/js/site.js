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

  // Bit só é baixado quando alguém pergunta. Se não vier, o link leva ao site dele.
  const bit = um("[data-bit]");
  if (bit) {
    const baixar = () => new Promise((pronto, falhou) => {
      const script = document.createElement("script");
      script.src = bit.dataset.bit;
      script.onload = pronto;
      script.onerror = falhou;
      document.head.append(script);
    });
    bit.addEventListener("click", async (evento) => {
      if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
      evento.preventDefault();
      bit.setAttribute("aria-busy", "true");
      try {
        if (!window.BitEmbed) await baixar();
        window.BitEmbed.open({ lang: idioma, origem: "portfolio" });
      } catch { location.href = bit.href; }
      bit.removeAttribute("aria-busy");
    });
  }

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
