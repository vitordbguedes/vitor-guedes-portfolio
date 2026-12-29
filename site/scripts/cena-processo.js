// Como eu construo: os mesmos 216 cubos formam, em cada etapa, a figura do que ela faz: alerta, barras com um dado que
// falta, limite, código, balão de fala, teste com visto, foguete e seta de resultado.
// A etapa vem de data-etapa, que a lista ao lado (site.js) muda por tempo, ponteiro, clique ou teclado.
import { THREE, CALMO, palco, luzes, bloco, malha, halo, tela, textura, relevo, sorteio, limitar, mistura, suave } from "./cena-base.js";

const CUBOS = 216, U = .37, BASE = -2.02;

function placaDeCodigo(semente) {
  const r = sorteio(semente);
  const cores = ["#f4f2ee", "#ff7a3d", "#7fc9d1", "#d9c9a4", "#8d877d"];
  const linhas = [];
  for (let i = 0; i < 15; i++) {
    const recuo = [0, 1, 1, 2, 2, 1, 1, 0][i % 8]; let x = .07 + recuo * .06; const partes = [];
    for (let k = 0, n = 2 + Math.floor(r() * 4); k < n && x < .9; k++) { const w = Math.min(.93 - x, .05 + r() * .2); partes.push([x, w, cores[Math.floor(r() * 5)]]); x += w + .02; }
    linhas.push(partes);
  }
  const riscar = (ctx, l, cor) => linhas.forEach((partes, i) => partes.forEach(([x, w, c]) => {
    ctx.fillStyle = cor || c; ctx.beginPath(); ctx.roundRect(x * l, (.07 + i * .058) * l, w * l, .026 * l, .012 * l); ctx.fill();
  }));
  const luz = tela(512, 512, (ctx, l) => { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, l, l); riscar(ctx, l); });
  const alt = tela(512, 512, (ctx, l) => { ctx.fillStyle = "#666"; ctx.fillRect(0, 0, l, l); riscar(ctx, l, "#fff"); });
  return new THREE.MeshStandardMaterial({ color: "#1a1a1d", roughness: .4, metalness: .6, normalMap: textura(relevo(alt, 3)), emissive: "#fff", emissiveMap: textura(luz, { cor: true }), emissiveIntensity: .55 });
}

/* ------------------------------------------------------------ figuras: cada letra é um cubo, com a cor dela */

const CODIGO = [
  "....oo....pp..aa....",
  "...oo.....pp...aa...",
  "..oo.....pp.....aa..",
  ".oo......pp......aa.",
  "oo......pp........aa",
  ".oo.....pp.......aa.",
  "..oo...pp.......aa..",
  "...oo..pp......aa...",
  "....oo.pp.....aa....",
];
const FOGUETE = [
  "....o....",
  "...ooo...",
  "...aaa...",
  "..aaaaa..",
  "..aapaa..",
  "..apppa..",
  "..aapaa..",
  "..aaaaa..",
  "..aaaaa..",
  ".oaaaaao.",
  "ooaaaaaoo",
  "oo.eee.oo",
  "o..eee..o",
];
const VISTO = [
  "..........oo",
  ".........ooo",
  "........ooo.",
  "oo.....ooo..",
  "ooo...ooo...",
  ".ooo.ooo....",
  "..ooooo.....",
  "...ooo......",
  "....o.......",
];

// Pontos {x, y, z, c, e, m} em unidades de cubo, com x centrado e y a partir da base. `m` marca o papel do cubo na animação.
function deLetras(linhas, fundo, extra = {}) {
  const l = Math.max(...linhas.map((s) => s.length)), saida = [];
  for (let z = 0; z < fundo; z++) linhas.forEach((s, i) => [...s].forEach((c, x) => {
    if (c !== ".") saida.push({ x: x - (l - 1) / 2, y: linhas.length - 1 - i, z: z - (fundo - 1) / 2, c, ...extra });
  }));
  return saida;
}
const ALTURAS = [4, 8, 6, 11, 7], LIMITE = 7;
function barras(alturas, cor) {
  const saida = [];
  alturas.forEach((h, b) => { for (let y = 0; y < h; y++) for (let k = 0; k < 2; k++) for (let z = 0; z < 3; z++) saida.push({ x: b * 3 + k - 6.5, y, z: z - 1, ...cor(b, y, h) }); });
  return saida;
}
function figuras() {
  const alerta = [];
  [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6, 7].forEach((meia, i) => { for (let x = -meia; x <= meia; x++) for (const z of [-.5, .5]) {
    const sinal = x === 0 && ((i >= 4 && i <= 8) || i === 10);
    alerta.push({ x, y: 12 - i, z: sinal && z > 0 ? .75 : z, c: sinal ? "b" : (x * 7 + i * 5) % 4 ? "o" : "v" });
  } });
  const balao = [];
  for (let z = -1; z <= 1; z++) for (let x = -7; x <= 7; x++) for (let y = 0; y < 10; y++) {
    const borda = x === -7 || x === 7 || y === 0 || y === 9, canto = Math.abs(x) === 7 && (y === 0 || y === 9);
    if (borda && !canto) balao.push({ x, y: y + 3, z, c: "a" });
  }
  for (let z = -1; z <= 1; z++) for (const [x, y] of [[-4, 2], [-3, 2], [-4, 1]]) balao.push({ x, y, z, c: "a" });
  [[9.7, 6], [7.9, 7], [6.1, 4]].forEach(([y, n], i) => { for (let k = 0; k < n; k++) balao.push({ x: -.4 + k, y, z: 0, c: i === 1 ? "p" : "o", e: .66, m: "texto", n: i * 7 + k }); });
  const teste = [];
  for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) teste.push({ x: x - 5.5, y, z: 0, c: "e", e: .84, m: "caso", n: (x * 5 + y * 11) % 17 === 0 ? 1 : 0 });
  deLetras(VISTO, 1).forEach((p) => teste.push({ ...p, y: p.y + 1.5, z: 1.05, m: "visto" }));
  const seta = barras([2, 4, 5, 7], (b) => ({ c: ["e", "p", "p", "a"][b], m: "barra", n: b }));
  for (let z = -1; z <= 1; z++) {
    for (let y = 0; y < 9; y++) for (const x of [5.5, 6.5]) seta.push({ x, y, z, c: "o", m: "barra", n: 4 });
    [6, 4, 2].forEach((n, i) => { for (let k = 0; k < n; k++) seta.push({ x: 6 - (n - 1) / 2 + k, y: 9 + i, z, c: "o", m: "barra", n: 4 }); });
  }
  seta.forEach((p) => { p.x -= .8; });
  return [
    alerta,
    barras(ALTURAS, (b) => (b === 2 ? { c: "b", e: .42, m: "falta" } : { c: ["p", "a", "", "o", "p"][b] })),
    barras(ALTURAS, (b, y) => (y < LIMITE ? { c: "p" } : { c: "v", m: "passou" })),
    deLetras(CODIGO, 3).map((p) => ({ ...p, x: p.x * .8, y: p.y + 2, z: p.z + 1.2 })),
    balao, teste, deLetras(FOGUETE, 3), seta,
  ];
}

async function criar({ cena, camera, mat, quadro }) {
  luzes(cena, { sombra: 13 });
  const r = sorteio(17), obra = new THREE.Group(); cena.add(obra);
  const chao = malha(new THREE.CylinderGeometry(3.7, 3.85, .4, 96), mat.grafite, 0, -2.55, 0);
  const aro = malha(new THREE.TorusGeometry(3.72, .05, 14, 140), mat.cobre, 0, -2.35, 0); aro.rotation.x = Math.PI / 2;
  const prato = malha(new THREE.CylinderGeometry(2.5, 2.6, .12, 80), mat.metalEscuro, 0, -2.3, 0);
  cena.add(chao, aro, prato);

  const cubos = new THREE.InstancedMesh(bloco(U * .94, U * .94, U * .94, { raio: .045, quina: .03, passos: 2 }),
    new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: .44, clearcoat: .55, clearcoatRoughness: .3, normalMap: mat.ceramica.normalMap, normalScale: new THREE.Vector2(.4, .4) }), CUBOS);
  cubos.castShadow = cubos.receiveShadow = true; cubos.frustumCulled = false; obra.add(cubos);
  const C = (h) => new THREE.Color(h), cor = { e: C("#2b2b30"), p: C("#1c7f92"), a: C("#d9c9a4"), o: C("#ee430a"), v: C("#a3120b"), b: C("#f4f2ee") };
  const mudas = Array.from({ length: CUBOS }, () => [r(), r(), r()]);

  // Cada cubo tem um lugar em cada figura; os que sobram somem dentro de outro. Da esquerda para a direita, para não cruzar.
  const F = figuras().map((pontos) => {
    const ordem = pontos.slice(0, CUBOS).sort((a, b) => a.x - b.x || a.y - b.y || a.z - b.z);
    return Array.from({ length: CUBOS }, (_, i) => {
      const p = ordem[Math.floor(i * ordem.length / CUBOS)], repete = i > 0 && Math.floor((i - 1) * ordem.length / CUBOS) === Math.floor(i * ordem.length / CUBOS);
      return { ...p, p: [p.x * U, BASE + p.y * U, p.z * U], e: repete ? .001 : p.e ?? 1, c: cor[p.c] };
    });
  });
  const agora = F[0].map((f) => ({ p: [...f.p], e: f.e, c: f.c.clone(), g: 0 }));

  /* ---- o que cada etapa traz além dos cubos */
  const alarme = halo("#ff2a10", 8, 0), luzA = new THREE.PointLight("#ff3010", 0, 10, 1.5); luzA.position.set(0, 0, 2.4); alarme.position.set(0, .1, -1); obra.add(alarme, luzA);
  const limite = new THREE.Group(); obra.add(limite);
  limite.add(malha(bloco(6.1, 1.9, .05, { raio: .16, quina: .02, deitado: true }), mat.vidro, 0, 0, 0, { sombra: false }), malha(bloco(6.2, 2, .09, { raio: .2, quina: .03, deitado: true, furo: [6, 1.8, .14] }), mat.brasa, 0, 0, 0, { sombra: false }));
  const painel = malha(bloco(6.3, 4.7, .14, { raio: .2, quina: .04 }), mat.metalEscuro, 0, 0, -.75), codigo = malha(new THREE.PlaneGeometry(6.1, 4.5), placaDeCodigo(33), 0, 0, .075, { sombra: false }); painel.add(codigo); obra.add(painel);
  const nuc = new THREE.Group(); nuc.add(malha(new THREE.IcosahedronGeometry(.56, 4), mat.brasa, 0, 0, 0, { sombra: false }), malha(new THREE.IcosahedronGeometry(.74, 1), new THREE.MeshStandardMaterial({ color: "#e08a4a", metalness: 1, roughness: .25, wireframe: true }), 0, 0, 0, { sombra: false }), halo("#ff5a1f", 3.6, .6));
  const luzN = new THREE.PointLight("#ff6a2a", 0, 8, 1.6); nuc.add(luzN); nuc.position.set(-1.35, BASE + 7.7 * U, .1); obra.add(nuc);
  const leitor = malha(bloco(5.2, 1.7, .1, { raio: .2, quina: .03, deitado: true, furo: [4.75, 1.25, .12] }), mat.gelo, 0, 0, .18, { sombra: false }); obra.add(leitor);
  const fogo = new THREE.Group(); fogo.add(malha(new THREE.ConeGeometry(.34, 1.5, 24).rotateX(Math.PI).translate(0, -.75, 0), mat.brasa, 0, 0, 0, { sombra: false }), halo("#ff5a1f", 3.4, .9)); obra.add(fogo);
  const medidor = new THREE.Group(); cena.add(medidor);
  const Q = 44, dentes = new THREE.InstancedMesh(bloco(.13, .3, 1, { raio: .03, quina: .015, passos: 1 }).rotateX(-Math.PI / 2).translate(0, .5, 0), new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: .4, clearcoat: .6 }), Q);
  dentes.castShadow = true; medidor.add(dentes);

  const o = new THREE.Object3D(), c0 = new THREE.Color(), peso = F.map(() => 0);
  let etapa = 0, desde = 0;
  return ({ t, dt, ponteiro, l, a }) => {
    const parado = dt === 0 || CALMO, alvo = Number(quadro.dataset.etapa || 0);
    if (alvo !== etapa) { etapa = alvo; desde = t; }
    const s = parado ? 9 : Math.max(0, t - desde);   // segundos nesta etapa: a animação dela não depende da barra ao lado
    peso.forEach((v, k) => { const fim = k === etapa ? 1 : 0; peso[k] = parado ? fim : mistura(v, fim, 1 - Math.exp(-dt * 13)); });
    const varre = parado ? 12.6 : s < .55 ? mistura(-.8, 12.6, suave(s / .5)) : 5.9 + 6.7 * Math.cos((s - .55) * 2.2);

    for (let i = 0; i < CUBOS; i++) {
      const f = F[etapa][i], v = agora[i], m = mudas[i];
      let [x, y, z] = f.p, e = f.e; c0.copy(f.c);
      if (f.m === "falta") e *= 1 + .35 * Math.sin(s * 9 - f.y);
      if (f.m === "passou") y += U * (.55 + .2 * Math.sin(s * 5));
      if (f.m === "texto") e *= limitar((s - .12) * 34 - f.n * .8, .001);
      if (f.m === "caso" && f.y < varre) c0.copy(f.n ? cor.v : cor.p).lerp(cor.e, f.n ? 0 : .35);
      if (f.m === "visto") { const k = suave((varre - f.y) / 1.5); e = Math.max(.001, k * f.e); z += (1 - k) * .8; }
      if (f.m === "barra") y = BASE + f.y * U * mistura(.15, 1, suave(s * 3.4 - f.n * .22));
      const k = parado ? 1 : 1 - Math.exp(-dt * (11 + m[0] * 9));
      v.p[0] = mistura(v.p[0], x, k); v.p[1] = mistura(v.p[1], y, k); v.p[2] = mistura(v.p[2], z, k); v.e = mistura(v.e, e, k); v.c.lerp(c0, k);
      const longe = Math.min(1, Math.hypot(x - v.p[0], y - v.p[1]) * .7);
      o.position.set(v.p[0], v.p[1], v.p[2] + longe * (m[1] - .3) * .9); o.rotation.set(longe * m[1] * 2, longe * m[2] * 2, 0);
      o.scale.setScalar(Math.max(.001, v.e)); o.updateMatrix(); cubos.setMatrixAt(i, o.matrix); cubos.setColorAt(i, v.c);
    }
    cubos.instanceMatrix.needsUpdate = true; cubos.instanceColor.needsUpdate = true; o.rotation.set(0, 0, 0);

    const [w1, , w3, w4, w5, w6, w7, w8] = peso, pulso = .5 + .5 * Math.cos(s * 9), ver = (m, w) => { m.visible = w > .02; };
    alarme.material.opacity = w1 * (.25 + .4 * pulso); luzA.intensity = w1 * (8 + 26 * pulso);
    ver(limite, w3); limite.position.y = BASE + (LIMITE - .28) * U + (1 - w3) * 3; limite.scale.setScalar(mistura(.8, 1, w3));
    ver(painel, w4); painel.position.y = .25 - (1 - w4) * .6; painel.scale.setScalar(Math.max(.001, w4));
    ver(nuc, w5); nuc.scale.setScalar(Math.max(.001, w5) * (1 + .07 * Math.sin(s * 7))); nuc.children[1].rotation.set(t * .8, t * 1.2, 0); luzN.intensity = 16 * w5;
    ver(leitor, w6); leitor.position.y = BASE + varre * U; leitor.scale.setScalar(Math.max(.001, w6));
    const sobe = w7 * (parado ? .75 : mistura(-.1, .75, suave(s / .5)) + .07 * Math.sin(s * 6));
    ver(fogo, w7); fogo.position.set(0, BASE - .15, 0); fogo.scale.set(w7, Math.max(.001, w7 * (.85 + .15 * Math.sin(t * 38))), w7);
    ver(medidor, w8); medidor.rotation.y = t * .1;
    for (let i = 0; i < Q; i++) {
      const u = i / Q, ang = u * 6.2832, h = .16 + 1.3 * Math.pow(u, 1.5) + .06 * Math.sin(t * 3 + i);
      o.position.set(Math.cos(ang) * 3.1, -2.35, Math.sin(ang) * 3.1); o.rotation.set(0, -ang + Math.PI / 2, 0); o.scale.set(1, Math.max(.001, h * suave(w8 * 2.2 - u * 1.2)), 1); o.updateMatrix(); dentes.setMatrixAt(i, o.matrix);
      dentes.setColorAt(i, c0.copy(cor.p).lerp(cor.a, limitar(u * 2)).lerp(cor.o, limitar(u * 2 - 1)));
    }
    dentes.instanceMatrix.needsUpdate = true; if (dentes.instanceColor) dentes.instanceColor.needsUpdate = true; o.rotation.set(0, 0, 0);

    const treme = parado ? 0 : w1 * Math.exp(-s * 3) * .09 * Math.sin(s * 70);
    obra.position.set(treme, sobe, 0);
    obra.rotation.y = .42 + (parado ? 0 : .1 * Math.sin(t * .8)) + ponteiro.x * .3; prato.rotation.y = t * .1;
    const meio = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(7.3 / (2 * meio), 8.4 / (2 * meio * (l / a)));
    camera.position.set(dist * .52, dist * (.26 + ponteiro.y * .05), dist * .82); camera.lookAt(0, -.2, 0);
  };
}

document.querySelectorAll('[data-cena="processo"]').forEach(async (quadro) => {
  await palco(quadro, criar, { campo: 26, parado: 7, exposicao: 1.05 });
  // Com movimento reduzido não há laço: cada escolha desenha a figura pronta.
  if (CALMO) new MutationObserver(() => quadro.cena.instante(7, 0)).observe(quadro, { attributes: true, attributeFilter: ["data-etapa"] });
});
