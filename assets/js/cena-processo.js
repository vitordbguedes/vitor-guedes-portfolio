// Como eu construo: o mesmo objeto atravessa oito etapas, do entulho do problema ao produto no ar com a métrica em volta.
// A etapa vem de data-etapa, que a lista ao lado (site.js) muda por tempo, clique ou teclado.
import { THREE, CALMO, palco, luzes, bloco, malha, halo, tela, textura, relevo, sorteio, limitar, mistura, suave, encaixa } from "./cena-base.js";

const N = 6, CUBOS = N * N * N, U = .42;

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
  return new THREE.MeshStandardMaterial({ color: "#1a1a1d", roughness: .4, metalness: .6, normalMap: textura(relevo(alt, 3)), emissive: "#fff", emissiveMap: textura(luz, { cor: true }), emissiveIntensity: .9 });
}

async function criar({ cena, camera, mat, quadro }) {
  luzes(cena, { sombra: 13 });
  const r = sorteio(17), obra = new THREE.Group(); cena.add(obra);
  const chao = malha(new THREE.CylinderGeometry(3.7, 3.85, .4, 96), mat.grafite, 0, -2.55, 0);
  const aro = malha(new THREE.TorusGeometry(3.72, .05, 14, 140), mat.cobre, 0, -2.35, 0); aro.rotation.x = Math.PI / 2;
  const prato = malha(new THREE.CylinderGeometry(2.5, 2.6, .12, 80), mat.metalEscuro, 0, -2.3, 0);
  cena.add(chao, aro, prato);

  /* ---- 216 cubos e onde cada um está em cada etapa */
  const cubos = new THREE.InstancedMesh(bloco(U * .92, U * .92, U * .92, { raio: .05, quina: .035, passos: 2 }),
    new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: .44, clearcoat: .55, clearcoatRoughness: .3, normalMap: mat.ceramica.normalMap, normalScale: new THREE.Vector2(.4, .4) }), CUBOS);
  cubos.castShadow = cubos.receiveShadow = true; cubos.frustumCulled = false; obra.add(cubos);
  const C = (h) => new THREE.Color(h), cor = { pedra: C("#34302c"), escuro: C("#1d1d20"), petroleo: C("#17697a"), areia: C("#d9c9a4"), laranja: C("#ee430a"), erro: C("#7c0f0a") };
  const eixo = (i) => [i % N - 2.5, Math.floor(i / N) % N - 2.5, Math.floor(i / (N * N)) - 2.5];
  const alea = Array.from({ length: CUBOS }, () => [r(), r(), r(), r()]);
  const falhos = new Set([31, 44, 77, 102, 129, 158, 171, 190].concat([5, 35, 185, 211]));
  const tom = (i) => alea[i][3] < .1 ? cor.laranja : alea[i][3] < .3 ? cor.petroleo : alea[i][3] < .52 ? cor.areia : cor.escuro;
  const miolo = ([x, y, z]) => Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 2;
  const grade = (i, passo) => { const [x, y, z] = eixo(i); return [x * passo, y * passo, z * passo]; };
  const E = [
    (i) => { // entulho: peças iguais, sem ordem
      const [a, b, c, d] = alea[i], raio = 2.5 * Math.sqrt(a), ang = b * 6.283, h = Math.max(0, 1 - raio / 2.7);
      return { p: [Math.cos(ang) * raio, -2.02 + c * h * 2.7, Math.sin(ang) * raio], g: [a * 6, b * 6, c * 6], e: .72 + d * .75, c: d < .07 ? cor.erro : cor.pedra };
    },
    (i) => { // matriz: cada peça vira uma linha com valor
      const x = i % 18 - 8.5, z = Math.floor(i / 18) - 5.5;
      return { p: [x * .34, -1.5 + .75 * Math.sin(x * .5) * Math.cos(z * .55) + alea[i][0] * .25, z * .34], g: [0, 0, 0], e: .74, c: tom(i) };
    },
    (i) => ({ p: grade(i, U * 1.32), g: [0, 0, 0], e: .95, c: tom(i) }),
    (i) => { const [x, y, z] = eixo(i); return { p: [x * U, y * U * 1.62, z * U], g: [0, 0, 0], e: 1, c: tom(i) }; },
    (i) => { const e = eixo(i), k = miolo(e) ? 1 : 0; const [x, y, z] = e; return { p: [x * U * 1.06, y * U * 1.06 + (y > 0 ? .95 : -.35), z * U * 1.06], g: [0, 0, 0], e: k ? .001 : 1, c: tom(i) }; },
    (i) => { const e = eixo(i), [x, y, z] = e, k = falhos.has(i) ? 1.32 : 1.06; return { p: [x * U * k, y * U * k, z * U * k], g: [0, 0, 0], e: miolo(e) ? .001 : 1, c: tom(i) }; },
    (i) => { const e = eixo(i); return { p: grade(i, U), g: [0, 0, 0], e: miolo(e) ? .001 : 1, c: tom(i) }; },
    (i) => { const e = eixo(i); return { p: grade(i, U), g: [0, 0, 0], e: miolo(e) ? .001 : 1, c: tom(i) }; },
  ].map((f) => Array.from({ length: CUBOS }, (_, i) => f(i)));

  /* ---- etapa 3: gaiola de medir. etapa 4: lâminas de código. etapa 5: núcleo. etapa 6: leitor. etapa 7: carcaça. etapa 8: medidor */
  const gaiola = new THREE.Group(), G = U * 1.32 * 3 + .22, gBarra = new THREE.CylinderGeometry(.035, .035, 1, 10), gQuina = bloco(.24, .24, .24, { raio: .04, quina: .03 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    for (const [e, x, y, z] of [["x", 0, a, b], ["y", a, 0, b], ["z", a, b, 0]]) {
      const m = malha(gBarra, mat.metal, x * G, y * G, z * G); if (e === "x") m.rotation.z = Math.PI / 2; if (e === "z") m.rotation.x = Math.PI / 2; m.scale.y = G * 2; gaiola.add(m);
    }
    for (const c of [-1, 1]) gaiola.add(malha(gQuina, mat.cobre, a * G, b * G, c * G));
  }
  obra.add(gaiola);
  const laminas = [-2, -1, 0, 1, 2].map((k) => {
    const m = malha(bloco(N * U + .5, N * U + .5, .075, { raio: .12, quina: .02, deitado: true }), mat.metalEscuro, 0, k * U * 1.62, 0);
    const f = malha(new THREE.PlaneGeometry(N * U + .42, N * U + .42), placaDeCodigo(30 + k), 0, .042, 0, { sombra: false }); f.rotation.x = -Math.PI / 2; m.add(f);
    m.userData = { k, lado: k % 2 ? 1 : -1 }; obra.add(m); return m;
  });
  const nuc = malha(new THREE.IcosahedronGeometry(.74, 4), mat.brasa, 0, 0, 0, { sombra: false }), casca = malha(new THREE.IcosahedronGeometry(.92, 1), new THREE.MeshStandardMaterial({ color: "#e08a4a", metalness: 1, roughness: .25, wireframe: true }), 0, 0, 0, { sombra: false });
  const brilho = halo("#ff5a1f", 6, .7), luzN = new THREE.PointLight("#ff6a2a", 30, 9, 1.6); obra.add(nuc, casca, brilho, luzN);
  const leitor = new THREE.Group(); leitor.add(malha(bloco(4.1, 4.1, .16, { raio: .4, quina: .05, deitado: true, furo: [3.3, 3.3, .25] }), mat.metal));
  leitor.add(malha(bloco(3.42, 3.42, .05, { raio: .28, quina: .01, deitado: true, furo: [3.28, 3.28, .24] }), mat.gelo, 0, 0, 0, { sombra: false }));
  obra.add(leitor);
  const carcaca = [0, 1, 2, 3].map((k) => {
    const g = new THREE.Group(); g.rotation.y = k * Math.PI / 2;
    const m = malha(bloco(2.74, 2.74, .14, { raio: .24, quina: .05, furo: [1.5, 1.5, .34] }), k % 2 ? mat.ceramica : mat.metalEscuro, 0, 0, 1.42);
    m.add(malha(bloco(1.66, 1.66, .06, { raio: .38, quina: .02, furo: [1.5, 1.5, .34] }), mat.cobre, 0, 0, .06));
    g.add(m); obra.add(g); return m;
  });
  const tampas = [1, -1].map((s) => { const m = malha(bloco(2.9, 2.9, .2, { raio: .26, quina: .06, deitado: true }), s > 0 ? mat.laranja : mat.metal); obra.add(m); m.userData.s = s; return m; });
  const medidor = new THREE.Group(); cena.add(medidor);
  const Q = 44, dentes = new THREE.InstancedMesh(bloco(.13, .3, 1, { raio: .03, quina: .015, passos: 1 }).rotateX(-Math.PI / 2).translate(0, .5, 0), new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: .4, clearcoat: .6 }), Q);
  dentes.castShadow = true; medidor.add(dentes);

  const o = new THREE.Object3D(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eu = new THREE.Euler(), c0 = new THREE.Color();
  let atual = 0;
  const perto = (s, k, l = 1) => limitar(1 - Math.abs(s - k) / l);
  const desde = (s, k) => limitar(s - k + 1);
  return ({ t, dt, ponteiro, l, a }) => {
    const alvo = Number(quadro.dataset.etapa || 0);
    if (dt === 0 || CALMO) atual = alvo;
    else atual += Math.sign(alvo - atual) * Math.min(Math.abs(alvo - atual), dt * Math.max(.85, Math.abs(alvo - atual) * 1.5));
    const s = atual, de = Math.min(6, Math.floor(s)), f = s - de;
    const varre = Math.sin(t * 1.5) * 1.55;
    for (let i = 0; i < CUBOS; i++) {
      const A = E[de][i], B = E[de + 1][i], k = suave(f * 1.7 - alea[i][0] * .7), arco = Math.sin(k * Math.PI) * (de < 2 ? .9 : .12) * (.4 + alea[i][1]);
      o.position.set(mistura(A.p[0], B.p[0], k), mistura(A.p[1], B.p[1], k) + arco, mistura(A.p[2], B.p[2], k));
      q0.setFromEuler(eu.set(...A.g)); q1.setFromEuler(eu.set(...B.g)); o.quaternion.copy(q0).slerp(q1, k);
      o.scale.setScalar(Math.max(.001, mistura(A.e, B.e, k))); o.updateMatrix(); cubos.setMatrixAt(i, o.matrix);
      c0.copy(A.c).lerp(B.c, k);
      if (falhos.has(i)) { const v = perto(s, 5, .8); if (v) c0.lerp(varre * (Math.floor(t * 1.5 / Math.PI) % 2 ? -1 : 1) > o.position.y ? cor.laranja : cor.erro, v); }
      cubos.setColorAt(i, c0);
    }
    cubos.instanceMatrix.needsUpdate = true; cubos.instanceColor.needsUpdate = true;

    const kg = suave(perto(s, 2, .95) * 1.3); gaiola.visible = kg > .01; gaiola.scale.setScalar(mistura(1.7, 1, encaixa(kg))); gaiola.children.forEach((m, i) => { if (i % 16 < 15) m.visible = kg > .15; });
    const kl = suave(perto(s, 3, .95) * 1.25); laminas.forEach((m) => { m.visible = kl > .01; m.position.x = m.userData.lado * (1 - kl) * 5; });
    const kn = suave(desde(s, 4)); [nuc, casca].forEach((m) => { m.visible = kn > .01; m.position.y = (1 - kn) * 4.5; m.scale.setScalar(Math.max(.001, kn) * (1 + .03 * Math.sin(t * 2.4))); });
    casca.rotation.set(t * .3, t * .5, 0); brilho.position.y = nuc.position.y; brilho.material.opacity = kn * .6; luzN.position.y = nuc.position.y; luzN.intensity = 30 * kn;
    const kt = suave(perto(s, 5, .8) * 1.3); leitor.visible = kt > .01; leitor.scale.setScalar(mistura(1.5, 1, kt)); leitor.position.y = mistura(3.4, varre, kt);
    const kd = suave(desde(s, 6)); carcaca.forEach((m) => { m.visible = kd > .01; m.position.z = mistura(5, 1.4, encaixa(kd)); m.scale.setScalar(Math.max(.001, limitar(kd * 2))); });
    tampas.forEach((m) => { m.visible = kd > .3; m.position.y = m.userData.s * mistura(4, 1.44, suave((kd - .3) / .7)); });
    const km = suave(desde(s, 7)); medidor.visible = km > .01; medidor.rotation.y = t * .08;
    for (let i = 0; i < Q; i++) {
      const u = i / Q, ang = u * 6.2832, k = suave(km * 2.4 - u * 1.3), h = .16 + 1.5 * Math.pow(u, 1.5) + .07 * Math.sin(t * 2 + i);
      o.position.set(Math.cos(ang) * 3.05, -2.3, Math.sin(ang) * 3.05); o.rotation.set(0, -ang + Math.PI / 2, 0); o.scale.set(1, Math.max(.001, h * k), 1); o.updateMatrix(); dentes.setMatrixAt(i, o.matrix);
      dentes.setColorAt(i, c0.copy(cor.petroleo).lerp(cor.areia, limitar(u * 2)).lerp(cor.laranja, limitar(u * 2 - 1)));
    }
    dentes.instanceMatrix.needsUpdate = true; if (dentes.instanceColor) dentes.instanceColor.needsUpdate = true; o.rotation.set(0, 0, 0);

    obra.position.y = mistura(0, .35, suave((s - 5) / 1.5)) + (s > 5.5 ? Math.sin(t * 1.1) * .06 : 0);
    obra.rotation.y = t * .1 + ponteiro.x * .35; prato.rotation.y = t * .1;
    const meio = Math.tan(camera.fov * Math.PI / 360), dist = Math.max(7.3 / (2 * meio), 8.4 / (2 * meio * (l / a)));
    camera.position.set(dist * .52, dist * (.36 + ponteiro.y * .05), dist * .78); camera.lookAt(0, -.35, 0);
  };
}

document.querySelectorAll('[data-cena="processo"]').forEach((quadro) => palco(quadro, criar, { campo: 26, parado: 7, exposicao: 1.05 }));
