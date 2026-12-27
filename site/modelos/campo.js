// Desenha um quadro para cada unidade (data-campo) na área disponível.
// O gerador põe este código dentro da página, logo depois do elemento, para o desenho já existir na primeira pintura.
window.desenharCampo = function (campo) {
  var area = campo.parentNode;
  var legenda = area.querySelector(".campo-legenda");
  var foto = area.querySelector("img");
  var svg = campo.querySelector("svg");
  var total = +campo.dataset.campo;

  // Procura a grade em que os quadros ficam mais perto de um quadrado perfeito.
  // "reserva" é a largura que precisa sobrar vazia na última linha, onde entra a legenda.
  function grade(largura, altura, reserva) {
    var melhor = null;
    for (var colunas = 8; colunas < 160; colunas++) {
      var minimo = Math.ceil(total / colunas);
      for (var linhas = minimo; linhas < minimo + 3; linhas++) {
        var l = largura / colunas, a = altura / linhas, vazios = colunas * linhas - total;
        var cabe = (vazios % colunas || (vazios ? colunas : 0)) * l >= reserva && (!reserva || a >= 17);
        var erro = Math.abs(Math.log(l / a)) + (cabe ? 0 : 0.5) + (linhas - minimo) * 0.35;
        if (!melhor || erro < melhor.erro) melhor = { colunas: colunas, l: l, a: a, erro: erro, cabe: cabe };
      }
    }
    return melhor;
  }

  var reserva = 0;
  if (foto && legenda) {
    // A legenda só entra na área vazia se também não encostar na foto.
    var espaco = campo.clientWidth - area.clientHeight * 0.93 * (foto.width / foto.height || 0.63) * 0.86;
    var largura = legenda.scrollWidth + 14;
    var cabe = largura <= espaco && grade(campo.clientWidth, area.clientHeight, largura).cabe;
    area.classList.toggle("cabe", cabe);
    if (cabe) reserva = largura;
  }

  var L = campo.clientWidth, A = campo.clientHeight;
  if (!L || !A) return;
  var g = grade(L, A, reserva), folga = Math.max(0.75, g.l * 0.045), traco = "";
  for (var i = 0; i < total; i++) {
    var x = (g.colunas - 1 - (i % g.colunas)) * g.l + folga / 2, y = Math.floor(i / g.colunas) * g.a + folga / 2;
    traco += "M" + x.toFixed(1) + " " + y.toFixed(1) + "h" + (g.l - folga).toFixed(1) + "v" + (g.a - folga).toFixed(1) + "h-" + (g.l - folga).toFixed(1) + "z";
  }
  svg.setAttribute("viewBox", "0 0 " + L + " " + A);
  svg.innerHTML = '<path class="cinza" d="' + traco + '"/><path class="azul" d="' + traco + '"/>';
  campo.style.setProperty("--colunas", g.colunas);
};
