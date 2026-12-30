// Resultados: cinco pares de antes e depois numa bancada de medir. A altura de cada peça segue o dado, na escala
// do próprio indicador, sempre a partir do zero. O texto de cada par fica na página, logo abaixo da sua coluna.
// No celular em pé a bancada vira estante: uma prateleira por par, na altura do texto ao lado.
import { THREE, CALMO, palco, luzes, bloco, malha, gravado, halo, tela, textura, encaixa, suave } from "./cena-base.js";

const ALTO = 3.1, PASSO = 3.5;

function regua() {
  return textura(tela(64, 1024, (ctx, l, a) => {
    ctx.clearRect(0, 0, l, a); ctx.fillStyle = "#f4f2ee";
    for (let i = 0; i <= 50; i++) { const g = i % 10 === 0; ctx.globalAlpha = g ? .95 : .4; ctx.fillRect(0, i * (a - 4) / 50, g ? l : i % 5 ? l * .4 : l * .65, 4); }
  }), { cor: true });
}

async function criar({ cena, camera, mat, dados, quadro }) {
  const { chave, brasa } = luzes(cena, { sombra: 24 });
  chave.position.set(-6, 10, 7); brasa.position.set(9, 3, 2); brasa.intensity = 1.6;
  const N = dados.paineis.length, largura = N * PASSO;
  const mesa = new THREE.Group(); cena.add(mesa);
  const longa = new THREE.Group(); mesa.add(longa);
  longa.add(malha(bloco(largura + 8, 3.6, .5, { raio: .3, quina: .07, deitado: true }), mat.ceramica, 0, -.25, 0));
  longa.add(malha(bloco(largura + 8, 3.8, .1, { raio: .34, quina: .03, deitado: true }), mat.metalEscuro, 0, -.55, 0));
  const tRegua = regua();
  const matRegua = new THREE.MeshStandardMaterial({ map: tRegua, transparent: true, roughness: .5, emissive: "#fff", emissiveMap: tRegua, emissiveIntensity: .35 });
  const gCaixa = (alt) => bloco(.92, .92, alt, { raio: .1, quina: .05, deitado: true });
  const gTampo = bloco(3.5, 3, .3, { raio: .3, quina: .07, deitado: true }), gFundo = bloco(3.55, 3.1, .08, { raio: .34, quina: .03, deitado: true });
  const pares = dados.paineis.map((p, i) => {
    const g = new THREE.Group(); mesa.add(g);
    const prateleira = new THREE.Group(); prateleira.add(malha(gTampo, mat.ceramica, -.05, -.15, 0), malha(gFundo, mat.metalEscuro, -.05, -.34, 0)); g.add(prateleira);
    // Encaixe rebaixado, régua de aço e as duas peças.
    g.add(malha(bloco(2.9, 2, .05, { raio: .16, quina: .02, deitado: true }), mat.grafite, 0, .02, .1));
    const haste = malha(bloco(.26, ALTO + .5, .1, { raio: .04, quina: .02 }), mat.metalEscuro, -1.32, (ALTO + .5) / 2, -.55); g.add(haste);
    const marcas = new THREE.Mesh(new THREE.PlaneGeometry(.17, ALTO), matRegua); marcas.position.set(-1.32, ALTO / 2 + .05, -.485); g.add(marcas);
    const hA = Math.max(.12, p.antes / p.teto * ALTO), hD = Math.max(.12, p.depois / p.teto * ALTO);
    const antes = malha(gCaixa(hA), mat.pedra, -.5, .05 + hA / 2, .1);
    const depois = new THREE.Group(); depois.position.set(.68, .05, .1);
    // A peça do depois é uma pilha de lâminas usinadas: cada camada é um ciclo de trabalho sobre a anterior.
    const laminas = Math.max(2, Math.round(hD / .235)), e = hD / laminas;
    const gLamina = bloco(.92, .92, e * .8, { raio: .1, quina: .03, deitado: true }), gJunta = bloco(.84, .84, e * .2, { raio: .08, quina: .005, deitado: true, passos: 1 });
    for (let k = 0; k < laminas; k++) {
      depois.add(malha(gJunta, mat.cobre, 0, (k + .1) * e, 0, { sombra: false }));
      const m = malha(gLamina, mat.laranja, 0, (k + .6) * e, 0); m.rotation.y = ((k * 37) % 5 - 2) * .008; depois.add(m);
    }
    depois.add(malha(bloco(.5, .5, .05, { raio: .1, quina: .02, deitado: true }), mat.cobre, 0, hD + .02, 0));
    g.add(antes, depois);
    const rA = gravado(p.rotulo_antes, { altura: .27, largura: 1.7, cor: "#b9b2a6", brilho: .7, alinhar: "center", peso: 600 });
    const rD = gravado(p.rotulo_depois, { altura: .32, largura: 1.7, cor: "#ff8a52", brilho: 1, alinhar: "center", peso: 700 });
    g.add(rA, rD);
    // Cursor que corre a régua e para na medida nova.
    const cursor = malha(bloco(.42, .09, .2, { raio: .03, quina: .015 }), mat.laranja, -1.32, 0, -.47); g.add(cursor);
    const mira = malha(new THREE.BoxGeometry(2.1, .012, .012), mat.brasa, -.25, 0, -.47, { sombra: false }); g.add(mira);
    const luz = halo("#ff5a1f", 2.6, .28); luz.position.set(.68, .2, .8); g.add(luz);
    return { g, prateleira, antes, depois, rA, rD, hA, hD, cursor, mira, luz, tomba: p.depois < p.antes };
  });
  let foco = -1;
  const irmaos = quadro.nextElementSibling ? [...quadro.nextElementSibling.children] : [];
  irmaos.forEach((el, i) => { el.addEventListener("pointerenter", () => { foco = i; }); el.addEventListener("pointerleave", () => { foco = -1; }); });

  return ({ t, dt, ponteiro, l, a }) => {
    const emPe = a > l * 1.6, linha = emPe ? Math.max(5, 3.7 * a / N / l) : 0;
    longa.visible = !emPe;
    pares.forEach((p, i) => {
      p.g.position.x = emPe ? 0 : (i - (N - 1) / 2) * PASSO; p.g.position.y = ((N - 1) / 2 - i) * linha; p.prateleira.visible = emPe;
      // Na estante, cada par só começa quando a prateleira dele chega à tela.
      if (emPe && p.desde === undefined && irmaos[i] && irmaos[i].getBoundingClientRect().top < innerHeight * .8) p.desde = t;
      const t0 = CALMO ? 9 : emPe ? (p.desde === undefined ? 0 : t - p.desde) : t - .2 - i * .22;
      const kA = encaixa(t0 / .8), kD = encaixa((t0 - .9) / 1.1);
      // Quando o indicador cai, a peça nova começa na altura antiga e desce até a medida.
      const inicio = p.tomba ? p.hA / p.hD : .001;
      const escala = t0 < .9 && !CALMO ? .001 : p.tomba ? inicio + (1 - inicio) * suave((t0 - 1) / 1.1) : Math.max(.001, kD);
      p.antes.scale.y = Math.max(.001, kA); p.antes.position.y = .05 + p.hA * kA / 2;
      p.depois.scale.y = escala; p.depois.visible = escala > .002;
      const topo = p.hD * escala + .05;
      p.rA.position.set(-.5, p.hA * kA + .3, .1); p.rD.position.set(p.tomba ? .8 : .68, topo + .32, .1);
      p.rA.material.opacity = suave(t0 / .6); p.rD.material.opacity = suave((t0 - 1.2) / .6);
      p.cursor.position.y = p.mira.position.y = topo; p.mira.material = mat.brasa; p.mira.visible = t0 > .9;
      const alvo = foco === i ? 1 : 0; p.vivo = (p.vivo || 0) + (alvo - (p.vivo || 0)) * Math.min(1, dt * 7);
      p.g.position.z = p.vivo * .45; p.luz.material.opacity = (.2 + .35 * p.vivo) * suave((t0 - 1) / .8);
      p.rA.quaternion.copy(camera.quaternion); p.rD.quaternion.copy(camera.quaternion);
    });
    if (emPe) {
      const dist = N * linha / (2 * Math.tan(camera.fov * Math.PI / 360));
      camera.position.set(0, 1.5 + dist * .2, dist * .98); camera.lookAt(0, 1.5, 0);
      return;
    }
    // Enquadramento: cada par cai exatamente sobre a sua coluna de texto.
    const meio = Math.tan(camera.fov * Math.PI / 360);
    const dist = largura / (2 * meio * camera.aspect) + .4;
    camera.position.set(ponteiro.x * 1.4, 7.4 + ponteiro.y * .6, dist * .985); camera.lookAt(0, 1.38, 0);
  };
}

document.querySelectorAll('[data-cena="resultados"]').forEach((quadro) => palco(quadro, criar, { campo: 16, parado: 9, exposicao: 1.05 }));
