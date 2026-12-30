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

  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Filmes dos cases: tocam só enquanto estão na tela. Com movimento reduzido, fica a capa.
  const filmes = todos(".filme");
  if (filmes.length && !calmo && "IntersectionObserver" in window) {
    const vigia = new IntersectionObserver((itens) => itens.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) target.play().catch(() => {});
      else target.pause();
    }), { threshold: .35 });
    filmes.forEach((filme) => vigia.observe(filme));
  }

  // Onde eu atuo: a frente no meio da tela escolhe a peça da cena.
  const atuacao = um(".atuacao");
  if (atuacao && "IntersectionObserver" in window) {
    const cena = um("[data-cena]", atuacao), frentes = todos(".pilares > li", atuacao);
    const largo = matchMedia("(min-width: 941px), (max-height: 500px) and (orientation: landscape)");
    const escolher = (li) => { cena.dataset.etapa = frentes.indexOf(li); frentes.forEach((f) => f.classList.toggle("ativa", f === li)); };
    const vigiar = () => {
      const faixa = largo.matches ? "-50% 0px -49% 0px" : "-70% 0px -29% 0px";
      const vigia = new IntersectionObserver((itens) => itens.forEach((item) => item.isIntersecting && escolher(item.target)), { rootMargin: faixa });
      frentes.forEach((f) => vigia.observe(f));
      return vigia;
    };
    let vigia = vigiar();
    largo.addEventListener("change", () => { vigia.disconnect(); vigia = vigiar(); });
    escolher(frentes[0]);
  }

  // Como eu construo: a lista conduz a cena 3D. Anda sozinha enquanto está na tela e obedece a quem clica.
  const oficina = um(".oficina");
  if (oficina) {
    const cena = um("[data-cena]", oficina), lista = um(".etapas", oficina), etapas = todos("li", lista);
    let atual = 0, relogio = 0, solta = !calmo, visivel = false;
    // A volta inteira dura 11 s: sete etapas de 1,3 s e um respiro no resultado. O mesmo tempo está em site.css.
    const PASSO = 1300, FINAL = 1900;
    const ir = (n) => {
      atual = (n + etapas.length) % etapas.length;
      cena.dataset.etapa = atual;
      etapas.forEach((li, i) => {
        li.classList.toggle("ativa", i === atual);
        um("button", li).setAttribute("aria-pressed", String(i === atual));
      });
    };
    const parar = () => { clearTimeout(relogio); relogio = 0; lista.classList.remove("corre"); };
    const andar = () => {
      if (!solta || !visivel || relogio) return;
      lista.classList.add("corre");
      // A próxima troca conta da hora marcada, não da hora em que a anterior aconteceu: em aparelho lento a volta não estica.
      let marca = performance.now();
      const passo = () => {
        marca = Math.max(marca + (atual === etapas.length - 1 ? FINAL : PASSO), performance.now() - PASSO);
        relogio = setTimeout(() => { ir(atual + 1); passo(); }, Math.max(0, marca - performance.now()));
      };
      passo();
    };
    etapas.forEach((li, i) => {
      um("button", li).addEventListener("click", () => { solta = false; parar(); ir(i); });
      // Com o ponteiro em cima, a etapa fica na tela para ser lida. Ao sair da lista, a volta continua.
      li.addEventListener("pointerenter", (evento) => { if (solta && evento.pointerType === "mouse") { parar(); ir(i); } });
    });
    lista.addEventListener("pointerleave", andar);
    ir(0);
    if ("IntersectionObserver" in window) new IntersectionObserver(([item]) => { visivel = item.isIntersecting; if (visivel) andar(); else parar(); }, { threshold: .3 }).observe(oficina);
  }

  // No celular, a logo e o Bit saem da frente enquanto se desce a página e voltam ao subir. O CSS só usa isto em tela estreita ou de toque.
  let altura = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY, andou = y - altura, fim = y + innerHeight >= document.documentElement.scrollHeight - 2;
    if (Math.abs(andou) < 8 || (andou < 0 && fim)) return;
    altura = y;
    document.documentElement.classList.toggle("desce", andou > 0 && y > 140 && !um(".gaveta[open]"));
  }, { passive: true });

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
