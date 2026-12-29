// Carrega cada cena 3D só quando o seu quadro chega perto da tela. Sem WebGL, entra a reserva.
const versao = new URL(import.meta.url).search;
const MODULOS = { abertura: "./cena-abertura.js", frentes: "./cena-frentes.js", resultados: "./cena-resultados.js", processo: "./cena-processo.js" };

// Sem a cena, a abertura mostra a foto dela e as outras seções seguem só com o texto e as barras.
function semCena(quadro) {
  quadro.classList.remove("cena-vem");
  quadro.classList.add("cena-sem");
  if (!quadro.dataset.capa) return;
  const capa = Object.assign(new Image(1600, 1000), { src: quadro.dataset.capa, alt: "", className: "capa" });
  quadro.append(capa);
}

const temWebGL = (() => {
  try {
    const tela = document.createElement("canvas");
    return Boolean(tela.getContext("webgl2") || tela.getContext("webgl"));
  } catch { return false; }
})();

const quadros = [...document.querySelectorAll("[data-cena]")].filter((quadro) => MODULOS[quadro.dataset.cena]);
if (!temWebGL) {
  quadros.forEach(semCena);
} else {
  quadros.forEach((quadro) => quadro.classList.add("cena-vem"));
  const carregar = (nome) => import(new URL(MODULOS[nome], import.meta.url).href + versao).catch(() => {
    quadros.filter((quadro) => quadro.dataset.cena === nome).forEach(semCena);
  });
  const pedidos = new Set();
  const pedir = (quadro) => {
    const nome = quadro.dataset.cena;
    if (pedidos.has(nome)) return;
    pedidos.add(nome);
    carregar(nome);
  };
  if ("IntersectionObserver" in window) {
    const vigia = new IntersectionObserver((itens) => itens.forEach((item) => {
      if (!item.isIntersecting) return;
      vigia.unobserve(item.target);
      pedir(item.target);
    }), { rootMargin: "400px 0px" });
    quadros.forEach((quadro) => vigia.observe(quadro));
  } else {
    quadros.forEach(pedir);
  }
}
