// Onde eu atuo: uma peça para cada frente. Conforme a lista ao lado passa, a peça antiga sobe e a nova chega por baixo.
// A frente da vez vem de data-etapa, que site.js muda com a rolagem.
import { THREE, CALMO, palco, fundoTermico, luzes, bloco, malha, halo, tela, textura, sorteio, limitar, mistura, suave, encaixa } from "./cena-base.js";

const TAU = Math.PI * 2, o = new THREE.Object3D(), cor = new THREE.Color(), C = (h) => new THREE.Color(h);
const ESCURO = C("#2a2a2e"), PETROLEO = C("#17697a"), AREIA = C("#d9c9a4"), LARANJA = C("#ee430a");
const matiz = (h) => h < .5 ? cor.copy(PETROLEO).lerp(AREIA, limitar(h * 2)) : cor.copy(AREIA).lerp(LARANJA, limitar(h * 2 - 1));
const pinta = () => new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: .42, clearcoat: .6, clearcoatRoughness: .28 });
const chega = (k, i, n) => encaixa(limitar(k * 2.1 - i / n * 1.1));

/* Tech: chaves de metal e, entre elas, o código que se escreve linha por linha. */
function tech(mat) {
  const g = new THREE.Group(), r = sorteio(31);
  const chave = (s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.75, 2.35], [.2, 2.3], [0, 1.95], [0, .55], [-.14, .16], [-.5, 0], [-.14, -.16], [0, -.55], [0, -1.95], [.2, -2.3], [.75, -2.35]].map(([x, y]) => new THREE.Vector3(x * s, y, 0)), false, "catmullrom", .3), 160, .2, 24);
  const pontas = new THREE.SphereGeometry(.2, 24, 16), lados = [1, -1].map((s) => {
    const c = malha(chave(s), s > 0 ? mat.metal : mat.cobre); for (const y of [2.35, -2.35]) c.add(malha(pontas, c.material, .75 * s, y, 0)); g.add(c); return c;
  });
  const linhas = [], mats = [mat.laranja, mat.areia, mat.petroleo, mat.metal, mat.grafite];
  [[0, 3], [.42, 2], [.42, 3], [.84, 2], [.42, 2], [0, 1]].forEach(([recuo, n], j) => {
    let x = -1.55 + recuo;
    for (let i = 0; i < n; i++) {
      const l = Math.min(1.62 - x, .5 + r() * .75); if (l < .3) break;
      const b = malha(bloco(l, .4, .42, { raio: .14, quina: .05 }), mats[(j * 2 + i * 3) % 5], x + l / 2, 1.62 - j * .64, 0); g.add(b);
      linhas.push({ b, x: x + l / 2, n: linhas.length }); x += l + .14;
    }
  });
  const cursor = malha(bloco(.12, .5, .46, { raio: .03, quina: .02 }), mat.brasa, 0, 0, 0, { sombra: false }); g.add(cursor);
  g.rotation.set(-.08, -.5, .02);
  return { g, passo(t, k) {
    lados.forEach((c, i) => { c.position.x = (i ? 1 : -1) * mistura(.7, 2.25, encaixa(k)); });
    const escrita = CALMO ? linhas.length : Math.min(linhas.length, (t % 9) * 2.6);
    linhas.forEach(({ b, x, n }) => { const v = suave(escrita - n); b.position.x = x + (1 - v) * .5; b.position.z = (1 - v) * 1.4; b.scale.setScalar(Math.max(.001, v * k)); });
    const u = linhas[Math.min(linhas.length - 1, Math.floor(escrita))].b; cursor.position.set(u.position.x + u.geometry.parameters.shapes.getPoints(4).reduce((m, p) => Math.max(m, p.x), 0) + .24, u.position.y, 0);
    cursor.visible = k > .9 && Math.sin(t * 7) > -.2;
  } };
}

/* Produto: a mesma tela em quatro camadas, do rascunho ao vidro. Elas se afastam e se juntam. */
function produto(mat) {
  const g = new THREE.Group(), camadas = [], L = 4.3, A = 3, caixas = [[-1.38, .95, 1.05, .6], [.6, .95, 2.4, .6], [-1.38, -.38, 1.05, 1.7], [.02, -.1, 1.25, 1.12], [1.36, -.1, 1.05, 1.12], [.6, -1.02, 2.4, .42]];
  const nova = (f) => { const c = new THREE.Group(); f(c); g.add(c); camadas.push(c); };
  nova((c) => { c.add(malha(bloco(L, A, .16, { raio: .26, quina: .05 }), mat.grafite));
    caixas.forEach(([x, y, l, a]) => { for (const [w, h, dx, dy] of [[l, .035, 0, a / 2], [l, .035, 0, -a / 2], [.035, a, l / 2, 0], [.035, a, -l / 2, 0]]) c.add(malha(new THREE.BoxGeometry(w, h, .05), mat.cobre, x + dx, y + dy, .1)); }); });
  nova((c) => { c.add(malha(bloco(L, A, .1, { raio: .26, quina: .03, furo: [L - .3, A - .3, .16] }), mat.metal)); caixas.forEach(([x, y, l, a], i) => c.add(malha(bloco(l, a, .2, { raio: .12, quina: .04 }), i % 2 ? mat.metalEscuro : mat.grafite, x, y, 0))); });
  nova((c) => { c.add(malha(bloco(L, A, .1, { raio: .26, quina: .03, furo: [L - .3, A - .3, .16] }), mat.cobre)); caixas.forEach(([x, y, l, a], i) => c.add(malha(bloco(l, a, .16, { raio: .12, quina: .04 }), [mat.laranja, mat.areia, mat.petroleo, mat.areia, mat.laranja, mat.petroleo][i], x, y, 0))); });
  nova((c) => { c.add(malha(bloco(L, A, .1, { raio: .26, quina: .03 }), mat.vidro, 0, 0, 0, { sombra: false })); c.add(malha(bloco(L + .06, A + .06, .13, { raio: .28, quina: .03, furo: [L - .1, A - .1, .22] }), mat.metal)); });
  g.rotation.set(-.98, .12, .62);
  return { g, passo(t, k) { const abre = mistura(.32, 1.28, .5 + .5 * Math.cos(t * .55)) * (.3 + .7 * k); camadas.forEach((c, i) => { c.position.z = (i - 1.5) * abre + (1 - chega(k, i, 4)) * 2.4; }); g.position.y = -.1; } };
}

/* IA: a pergunta entra de um lado, o sinal atravessa as camadas e sai uma resposta só. */
function ia(mat) {
  const g = new THREE.Group(), nos = [], ligas = [], redes = [4, 6, 6, 3], gNo = new THREE.IcosahedronGeometry(.24, 5), gAro = new THREE.TorusGeometry(.33, .03, 10, 40);
  redes.forEach((n, c) => { for (let i = 0; i < n; i++) {
    const a = i / n * TAU + c * .5, R = c === 0 || c === 3 ? 1.15 : 1.75, m = malha(gNo, c === 3 && i === 0 ? mat.laranja : c === 0 ? mat.areia : [mat.petroleo, mat.metal][i % 2], (c - 1.5) * 1.55, Math.sin(a) * R, Math.cos(a) * R);
    const aro = malha(gAro, mat.metalEscuro); aro.rotation.y = Math.PI / 2; m.add(aro); m.userData = { c, i }; g.add(m); nos.push(m);
  } });
  const gFio = new THREE.CylinderGeometry(.022, .022, 1, 8), cima = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3();
  nos.forEach((a) => nos.filter((b) => b.userData.c === a.userData.c + 1).forEach((b) => { if ((a.userData.i * 3 + b.userData.i * 5 + a.userData.c) % 3 === 2) return;
    const f = malha(gFio, mat.metalEscuro, 0, 0, 0, { sombra: false }); v.subVectors(b.position, a.position); f.scale.y = v.length(); f.quaternion.setFromUnitVectors(cima, v.normalize()); f.position.addVectors(a.position, b.position).multiplyScalar(.5); g.add(f); ligas.push([a.position, b.position, a.userData.c, f]); }));
  const nuc = malha(new THREE.IcosahedronGeometry(.62, 5), mat.brasa, 0, 0, 0, { sombra: false }), gaiola = malha(new THREE.IcosahedronGeometry(.86, 1), new THREE.MeshStandardMaterial({ color: "#e08a4a", metalness: 1, roughness: .25, wireframe: true }), 0, 0, 0, { sombra: false }), brilho = halo("#ff5a1f", 5, .7), luz = new THREE.PointLight("#ff6a2a", 26, 8, 1.6); g.add(nuc, gaiola, brilho, luz);
  const sinais = ligas.map((l, i) => { const p = malha(new THREE.SphereGeometry(.06, 12, 8), i % 3 ? mat.brasa : mat.gelo, 0, 0, 0, { sombra: false }); g.add(p); return p; });
  return { g, passo(t, k) {
    g.rotation.set(.16, -.5 + Math.sin(t * .3) * .22, 0);
    nos.forEach((m, i) => { m.scale.setScalar(Math.max(.001, chega(k, i, nos.length) * (1 + .1 * Math.sin(t * 3 - m.userData.c * 1.4 + i)))); });
    ligas.forEach(([a, b, c, f], i) => { f.visible = k > .6; const u = t * .62 - c * .33 + (i % 5) * .03, w = u - Math.floor(u); sinais[i].position.lerpVectors(a, b, limitar(w * 3)); sinais[i].visible = k > .9 && w < .34; });
    nuc.scale.setScalar(Math.max(.001, k * (1 + .05 * Math.sin(t * 2.6)))); gaiola.scale.setScalar(Math.max(.001, k)); gaiola.rotation.set(t * .3, t * .45, 0); brilho.material.opacity = .65 * k; luz.intensity = 26 * k;
  } };
}

/* MarTech: interações entram no anel, viram segmento, e o segmento certo sai para a ação. */
function martech(mat) {
  const g = new THREE.Group(), fatias = [], n = 6, vao = .07, tons = [mat.petroleo, mat.areia, mat.laranja, mat.metal, mat.grafite, mat.cobre];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + vao, b = (i + 1) / n * TAU - vao, f = new THREE.Shape(); f.absarc(0, 0, 2.35, a, b, false); f.absarc(0, 0, 1.3, b - .02, a + .02, true);
    const geo = new THREE.ExtrudeGeometry(f, { depth: .5, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 28 }); geo.rotateX(-Math.PI / 2);
    const m = malha(geo, tons[i]); m.userData.a = (a + b) / 2; g.add(m); fatias.push(m);
  }
  g.add(malha(new THREE.CylinderGeometry(2.75, 2.85, .24, 90), mat.ceramica, 0, -.24, 0)); const aro = malha(new THREE.TorusGeometry(2.77, .045, 12, 120), mat.cobre, 0, -.12, 0); aro.rotation.x = Math.PI / 2;
  const eixo = malha(new THREE.CylinderGeometry(.78, .86, .9, 64), mat.metalEscuro, 0, .3, 0), topo = malha(new THREE.CylinderGeometry(.56, .56, .1, 48), mat.brasa, 0, .76, 0, { sombra: false }), brilho = halo("#ff5a1f", 2.6, .5); brilho.position.y = 1; g.add(aro, eixo, topo, brilho);
  const Q = 54, bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(.105, 18, 12), pinta(), Q), r = sorteio(4), al = Array.from({ length: Q }, () => [r(), r(), r()]); bolas.castShadow = true; bolas.frustumCulled = false; g.add(bolas);
  return { g, passo(t, k) {
    g.rotation.set(.12, t * .16, 0); g.position.y = -.55;
    fatias.forEach((m, i) => { const vez = suave(1 - Math.abs(((t * .28 + i) % n) - 1) * 1.15), c = chega(k, i, n), f = mistura(1.6, vez * .55, c); m.position.set(Math.cos(m.userData.a) * f, mistura(2, vez * .75, c), -Math.sin(m.userData.a) * f); m.scale.setScalar(Math.max(.001, limitar(k * 3))); });
    for (let i = 0; i < Q; i++) { const [a, b, c] = al[i], u = (t * (.09 + b * .06) + a) % 1, ang = c * TAU + u * 2.6, R = mistura(3.5, .1, suave(u)); o.position.set(Math.cos(ang) * R, 1.15 + (1 - u) * (1.2 + b * 1.5) + Math.sin(u * 9 + i) * .08, Math.sin(ang) * R); o.scale.setScalar(Math.max(.001, k * Math.min(1, u * 8, (1 - u) * 8))); o.updateMatrix(); bolas.setMatrixAt(i, o.matrix); bolas.setColorAt(i, matiz(u)); }
    bolas.instanceMatrix.needsUpdate = true; bolas.instanceColor.needsUpdate = true;
  } };
}

/* Business: pilhas que crescem, com a linha do retorno por cima e o limite de risco desenhado no vidro. */
function business(mat) {
  const g = new THREE.Group(), alturas = [2, 3, 5, 8, 12], moedas = [], gM = new THREE.CylinderGeometry(.44, .44, .2, 56), gA = new THREE.TorusGeometry(.44, .03, 8, 56).rotateX(Math.PI / 2), r = sorteio(12);
  g.add(malha(bloco(6, 2.3, .3, { raio: .3, quina: .06, deitado: true }), mat.ceramica, 0, -2.05, 0));
  alturas.forEach((n, c) => { for (let i = 0; i < n; i++) { const m = malha(gM, c === 4 ? mat.laranja : c === 3 ? mat.areia : c === 2 ? mat.petroleo : mat.metal, -2.2 + c * 1.1 + (r() - .5) * .05, 0, .25 + (r() - .5) * .05); m.add(malha(gA, mat.cobre, 0, .1, 0)); m.userData = { y: -1.79 + i * .225, n: moedas.length }; moedas.push(m); g.add(m); } });
  const pts = alturas.map((n, c) => new THREE.Vector3(-2.2 + c * 1.1, -1.35 + n * .225 + .15, .25)), curva = new THREE.CatmullRomCurve3(pts), linha = malha(new THREE.TubeGeometry(curva, 90, .045, 12), mat.metal); g.add(linha);
  const contas = pts.map((p) => { const m = malha(new THREE.SphereGeometry(.13, 24, 16), mat.areia, p.x, p.y, p.z); g.add(m); return m; });
  const vidro = malha(bloco(6, 3.9, .06, { raio: .2, quina: .02 }), mat.vidro, 0, .15, -.9, { sombra: false }); g.add(vidro);
  for (let i = 0; i < 5; i++) g.add(malha(new THREE.BoxGeometry(5.6, i === 1 ? .05 : .016, .02), i === 1 ? mat.laranja : mat.metal, 0, -1.35 + i * .8, -.85, { sombra: false }));
  const ponto = malha(new THREE.SphereGeometry(.1, 16, 12), mat.brasa, 0, 0, 0, { sombra: false }); ponto.add(halo("#ff6a2a", 1, .8)); g.add(ponto);
  return { g, passo(t, k) {
    g.rotation.set(.05, -.42 + Math.sin(t * .28) * .16, 0); g.position.y = .15;
    moedas.forEach((m) => { const c = limitar(k * 2.4 - m.userData.n / moedas.length * 1.4); m.position.y = m.userData.y + (1 - suave(c)) * 3.4; m.scale.setScalar(Math.max(.001, limitar(c * 4))); });
    linha.visible = k > .85; contas.forEach((m, i) => m.scale.setScalar(Math.max(.001, limitar(k * 6 - 5 + (4 - i) * .1)))); ponto.visible = k > .9; curva.getPointAt((t * .22) % 1, ponto.position);
  } };
}

/* Data: o campo inteiro se mexe; a leitura passa e destaca a causa. */
function data(mat) {
  const g = new THREE.Group(), N = 15, P = .3, barras = new THREE.InstancedMesh(bloco(.235, .235, 1, { raio: .05, quina: .025, passos: 2 }).rotateX(-Math.PI / 2).translate(0, .5, 0), pinta(), N * N); barras.castShadow = barras.receiveShadow = true; barras.frustumCulled = false;
  g.add(malha(bloco(5.1, 5.1, .34, { raio: .4, quina: .07, deitado: true }), mat.metalEscuro, 0, -.19, 0), barras);
  const regua = new THREE.Group(); regua.add(malha(bloco(.12, 5.3, .16, { raio: .04, quina: .03, deitado: true }), mat.cobre), malha(new THREE.BoxGeometry(.05, .03, 5.1), mat.brasa, 0, -.1, 0, { sombra: false })); for (const z of [-2.65, 2.65]) regua.add(malha(bloco(.2, 2.6, .2, { raio: .06, quina: .04 }), mat.metal, 0, -1.2, z)); g.add(regua);
  const anel = malha(new THREE.TorusGeometry(.42, .04, 12, 48), mat.brasa, 0, 0, 0, { sombra: false }); anel.rotation.x = Math.PI / 2; const brilho = halo("#ff5a1f", 2.2, .7); g.add(anel, brilho);
  const alvo = [10, 5];
  return { g, passo(t, k) {
    g.rotation.set(.08, .62 + Math.sin(t * .2) * .2, 0); g.position.y = -1.1;
    const x = Math.sin(t * .6) * 2.2;
    for (let i = 0; i < N * N; i++) {
      const a = i % N, b = Math.floor(i / N), px = (a - 7) * P, pz = (b - 7) * P, e = a === alvo[0] && b === alvo[1];
      const h = e ? .95 : limitar(.3 + .2 * Math.sin(a * .55 + t * .7) + .2 * Math.cos(b * .7 - t * .5) + .1 * Math.sin((a + b) * 1.7), .04, .74), c = chega(k, Math.hypot(a - 7, b - 7), 11), perto = Math.max(0, 1 - Math.abs(px - x) * 2.2);
      o.position.set(px, 0, pz); o.scale.set(1, Math.max(.001, (h * 2.5 + perto * .12) * c), 1); o.updateMatrix(); barras.setMatrixAt(i, o.matrix); barras.setColorAt(i, e ? cor.copy(LARANJA) : cor.copy(ESCURO).lerp(h > .5 ? AREIA : PETROLEO, limitar(h * 1.3 * (.45 + perto * .9))));
      if (e) { anel.position.set(px, 2.62 * c, pz); brilho.position.copy(anel.position); }
    }
    barras.instanceMatrix.needsUpdate = true; barras.instanceColor.needsUpdate = true;
    regua.position.set(x, 2.5, 0); regua.visible = k > .7; anel.visible = k > .8; anel.scale.setScalar(1 + .12 * Math.sin(t * 3)); brilho.material.opacity = k * .6;
  } };
}

/* Operações: o protocolo começa em um posto e chega em todos. */
function operacoes(mat) {
  const g = new THREE.Group(), lugares = [[0, 0]]; [[7, 1.12], [13, 2.05], [19, 2.95]].forEach(([n, R], c) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + c * .4; lugares.push([Math.cos(a) * R, Math.sin(a) * R]); } });
  const corpo = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.22, .42, 10, 28), pinta(), lugares.length), cabeca = new THREE.InstancedMesh(new THREE.SphereGeometry(.19, 28, 20), pinta(), lugares.length);
  for (const m of [corpo, cabeca]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  for (const [R, a, m] of [[3.45, .26, mat.ceramica], [2.5, .2, mat.grafite], [1.58, .2, mat.metalEscuro], [.62, .2, mat.cobre]]) g.add(malha(new THREE.CylinderGeometry(R, R + .06, a, 90), m, 0, { 3.45: -1.2, 2.5: -1, 1.58: -.82, .62: -.64 }[R], 0));
  const ondas = [0, 1, 2].map(() => { const m = malha(new THREE.TorusGeometry(1, .02, 8, 120), new THREE.MeshBasicMaterial({ color: C("#ff7a35").multiplyScalar(1.5), transparent: true }), 0, 0, 0, { sombra: false }); m.rotation.x = Math.PI / 2; g.add(m); return m; });
  const piso = (R) => R < .62 ? -.54 : R < 1.58 ? -.72 : R < 2.5 ? -.9 : -1.07;
  return { g, passo(t, k) {
    g.rotation.set(.04, t * .1, 0); g.position.y = .1;
    lugares.forEach(([x, z], i) => {
      const R = Math.hypot(x, z), c = chega(k, i, lugares.length), u = (t * .3 - R * .16) % 1, onda = Math.pow(Math.max(0, Math.sin((u < 0 ? u + 1 : u) * Math.PI)), 6), y = piso(R) + .43 + onda * .22, e = i ? .92 : 1.25;
      o.position.set(x, y * 1 + (i ? 0 : .1) + (1 - c) * 2.5, z); o.scale.setScalar(Math.max(.001, e * limitar(c))); o.updateMatrix(); corpo.setMatrixAt(i, o.matrix);
      o.position.y += .68 * e; o.updateMatrix(); cabeca.setMatrixAt(i, o.matrix);
      const base = i ? [ESCURO, PETROLEO, AREIA, ESCURO, PETROLEO][i % 5] : LARANJA; corpo.setColorAt(i, cor.copy(base).lerp(LARANJA, onda)); cabeca.setColorAt(i, cor.copy(AREIA).lerp(LARANJA, i ? onda * .5 : .2));
    });
    for (const m of [corpo, cabeca]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    ondas.forEach((m, i) => { const u = (t * .3 + i / 3) % 1, R = .4 + u * 3; m.scale.setScalar(R); m.position.y = piso(R) + .03; m.material.opacity = (1 - u) * .8 * k; });
  } };
}

/* Estratégia: três caminhos saem do mesmo ponto; um deles é escolhido e leva até o fim. */
function estrategia(mat) {
  const g = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  g.add(malha(bloco(6.2, 4.6, .3, { raio: .4, quina: .07, deitado: true }), mat.ceramica, 0, -.3, 0));
  for (let i = 0; i < 7; i++) g.add(malha(new THREE.BoxGeometry(.018, .012, 4.1), mat.metalEscuro, -2.7 + i * .9, -.13, 0, { sombra: false }));
  const rotas = [[V(-2.5, .1, .2), V(-1.5, .12, -.5), V(-.4, .16, -1.55), V(1, .2, -1.5), V(2.3, .25, -1.6)], [V(-2.5, .1, .2), V(-1.3, .16, .25), V(-.1, .5, -.35), V(1.1, 1.05, .1), V(2.3, 1.7, 0)], [V(-2.5, .1, .2), V(-1.6, .12, .9), V(-.5, .14, 1.6), V(.9, .16, 1.2), V(2.3, .2, 1.6)]]
    .map((pts, i) => { const curva = new THREE.CatmullRomCurve3(pts), tubo = malha(new THREE.TubeGeometry(curva, 120, i === 1 ? .1 : .065, 14), i === 1 ? mat.laranja : mat.metal); g.add(tubo); return { curva, tubo, n: tubo.geometry.index.count }; });
  const marcos = rotas.flatMap(({ curva }, i) => [.34, .67].map((u) => { const p = curva.getPointAt(u), m = malha(new THREE.SphereGeometry(i === 1 ? .2 : .15, 28, 20), i === 1 ? mat.areia : mat.petroleo, p.x, p.y, p.z); g.add(m); return m; }));
  const fins = rotas.map(({ curva }, i) => { const p = curva.getPointAt(1), a = p.y + .15, c = new THREE.Group(); c.position.set(p.x + .15, -.15, p.z);
    c.add(malha(new THREE.CylinderGeometry(.5, .56, a, 56), i === 1 ? mat.cobre : mat.grafite, 0, a / 2, 0), malha(new THREE.CylinderGeometry(.44, .44, .1, 56), i === 1 ? mat.brasa : mat.metalEscuro, 0, a + .04, 0, { sombra: i !== 1 })); g.add(c); return c; });
  const inicio = malha(new THREE.CylinderGeometry(.42, .5, .34, 56), mat.areia, -2.55, 0, .2); g.add(inicio);
  const brilho = halo("#ff5a1f", 2.4, .6); brilho.position.set(2.45, 2.1, 0); g.add(brilho);
  const bola = malha(new THREE.SphereGeometry(.17, 28, 20), mat.brasa, 0, 0, 0, { sombra: false }); bola.add(halo("#ff6a2a", 1.3, .8)); g.add(bola);
  return { g, passo(t, k) {
    g.rotation.set(.16, -.38 + Math.sin(t * .28) * .18, 0); g.position.y = -.4; g.scale.setScalar(.84);
    rotas.forEach(({ tubo, n }, i) => tubo.geometry.setDrawRange(0, Math.floor(n / 6 * limitar(k * 1.7 - .5 - (i === 1 ? .2 : 0))) * 6));
    marcos.forEach((m, i) => m.scale.setScalar(Math.max(.001, limitar(k * 5 - 3.4 - (i % 2) * .4)))); fins.forEach((c, i) => { c.scale.y = Math.max(.001, chega(k, i, 3)); });
    const u = suave((t * .2) % 1); rotas[1].curva.getPointAt(u, bola.position); bola.position.y += .22; bola.visible = k > .9; brilho.material.opacity = k * (.35 + .35 * u);
  } };
}

async function criar({ cena, camera, mat, quadro }) {
  luzes(cena, { sombra: 12 });
  const pecas = [tech, ia, produto, martech, data, business, operacoes, estrategia].map((f) => { const casca = new THREE.Group(), p = f(mat); casca.add(p.g); cena.add(casca); return { ...p, casca }; });
  const fundo = cena.children.find((m) => m.renderOrder === -10).material.uniforms;
  let atual = Number(quadro.dataset.etapa || 0);
  return ({ t, dt, ponteiro, l, a }) => {
    const alvo = Number(quadro.dataset.etapa || 0), falta = alvo - atual;
    if (dt === 0 || CALMO) atual = alvo; else atual += Math.sign(falta) * Math.min(Math.abs(falta), dt * Math.max(1.25, Math.abs(falta) * 2.6));
    pecas.forEach(({ casca, passo }, i) => {
      const d = i - atual, k = suave(1 - Math.abs(d)); casca.visible = k > .002; if (!casca.visible) return;
      casca.position.y = -Math.sign(d) * (1 - k) * 4.6; casca.rotation.y = d * 1.1 + ponteiro.x * .28; casca.scale.setScalar(.55 + .45 * k); passo(t, k);
    });
    fundo.angulo.value = -.9 + atual * .42; fundo.inicio.value = .46 + .05 * Math.sin(atual * 1.7);
    const meio = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(7.2 / (2 * meio), 7 / (2 * meio * (l / a)));
    camera.position.set(dist * .12, dist * (.34 + ponteiro.y * .04), dist * .93); camera.lookAt(0, 0, 0);
  };
}

document.querySelectorAll('[data-cena="frentes"]').forEach((quadro) => palco(quadro, criar, { campo: 24, parado: 7, exposicao: 1.05, fundo: fundoTermico({ angulo: -.9, inicio: .46, largura: .95, curva: .5, forca: .62 }) }));
