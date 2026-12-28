// Abertura: a máquina em corte. Cinco placas empilhadas, do dado ao impacto, ligadas por colunas e por um duto
// por onde o dado sobe. As telas são dos projetos de verdade e os números são os dos cases.
import { THREE, CALMO, LEVE, palco, fundoTermico, luzes, bloco, malha, gravado, halo, tela, textura, relevo, sorteio,
  limitar, mistura, suave, assenta, encaixa } from "./cena-base.js";

const LADO = 6, ESP = .46, VAO = 2.2;

// Trilhas de circuito e chapas parafusadas, usadas como relevo e como luz nas placas de IA e de estratégia.
function circuito(semente) {
  const r = sorteio(semente);
  const trilhas = [];
  for (let i = 0; i < 46; i++) {
    const lado = Math.floor(r() * 4), p = Math.round(r() * 30) / 30;
    let x = lado === 0 ? 0 : lado === 1 ? 1 : p, y = lado === 2 ? 0 : lado === 3 ? 1 : p;
    const pontos = [[x, y]];
    const dobra = .12 + r() * .24;
    if (lado < 2) { x += (lado ? -1 : 1) * dobra; pontos.push([x, y]); const d = (.5 - y) * .4; x += (lado ? -1 : 1) * Math.abs(d); y += d; pontos.push([x, y]); }
    else { y += (lado === 3 ? -1 : 1) * dobra; pontos.push([x, y]); const d = (.5 - x) * .4; y += (lado === 3 ? -1 : 1) * Math.abs(d); x += d; pontos.push([x, y]); }
    trilhas.push(pontos);
  }
  const riscar = (ctx, l, cor, grosso) => {
    ctx.strokeStyle = cor; ctx.lineWidth = grosso; ctx.lineJoin = "round"; ctx.lineCap = "round";
    trilhas.forEach((t) => { ctx.beginPath(); t.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x * l, y * l)); ctx.stroke(); });
    trilhas.forEach((t) => { const [x, y] = t[t.length - 1]; ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x * l, y * l, grosso * 1.9, 0, 7); ctx.fill(); });
  };
  const altura = tela(1024, 1024, (ctx, l) => { ctx.fillStyle = "#555"; ctx.fillRect(0, 0, l, l); riscar(ctx, l, "#fff", 7); });
  const luz = tela(1024, 1024, (ctx, l) => { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, l, l); riscar(ctx, l, "#ff6a2a", 3); });
  return { normal: textura(relevo(altura, 3)), luz: textura(luz, { cor: true }), trilhas };
}

function nucleo() {
  return new THREE.ShaderMaterial({
    uniforms: { tempo: { value: 0 }, forca: { value: 1 } }, toneMapped: false,
    vertexShader: "varying vec3 vP, vN, vV; void main() { vP = position; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
    fragmentShader: `varying vec3 vP, vN, vV; uniform float tempo, forca;
      float a3(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float r3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
        return mix(mix(mix(a3(i),a3(i+vec3(1,0,0)),f.x),mix(a3(i+vec3(0,1,0)),a3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(a3(i+vec3(0,0,1)),a3(i+vec3(1,0,1)),f.x),mix(a3(i+vec3(0,1,1)),a3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main() {
        vec3 p = vP * 2.4; float n = r3(p + tempo * .5) * .6 + r3(p * 2.3 - tempo * .7) * .4;
        float veio = pow(1. - abs(n * 2. - 1.), 6.);
        float borda = pow(1. - max(dot(vN, vV), 0.), 2.);
        vec3 c = mix(vec3(.42,.05,.01), vec3(1.,.36,.07), smoothstep(.3,.7,n)) + vec3(1.,.8,.5) * veio * .9 + vec3(1.,.45,.15) * borda * 1.1;
        gl_FragColor = vec4(c * forca, 1.);
        #include <colorspace_fragment>
      }`,
  });
}

async function criar({ cena, camera, mat, dados, quadro }) {
  luzes(cena, { sombra: 17 });
  const maquina = new THREE.Group();
  cena.add(maquina);
  const r = sorteio(5);

  const placas = [];
  const gPlaca = bloco(LADO, LADO, ESP, { raio: .55, quina: .07, deitado: true, passos: 4, furo: null });
  const gAro = bloco(LADO + .14, LADO + .14, .08, { raio: .6, quina: .03, deitado: true });
  const gParafuso = new THREE.CylinderGeometry(.13, .13, .1, 24), gFenda = new THREE.BoxGeometry(.17, .03, .035);
  const materiaisPlaca = [mat.ceramica, mat.grafite, mat.ceramica, mat.grafite, mat.ceramica];
  dados.camadas.forEach(([esquerda, direita], i) => {
    const g = new THREE.Group();
    g.add(malha(gPlaca, materiaisPlaca[i]));
    g.add(malha(gAro, i === 2 ? mat.laranja : mat.metalEscuro, 0, -.12, 0));
    for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const p = malha(gParafuso, mat.metal, x * 2.62, ESP / 2 + .03, z * 2.62);
      const f = malha(gFenda, mat.grafite, 0, .045, 0); f.rotation.y = r() * 3; p.add(f); g.add(p);
    }
    const n = gravado(`${i + 1}`, { altura: .24, largura: .3, cor: "#ff7a3d", peso: 700, brilho: 1 });
    n.position.set(-2.22, .045, LADO / 2 + .012); g.add(n);
    const e = gravado(esquerda, { altura: .24, largura: 4.2, peso: 600, brilho: .8 });
    e.position.set(.2, .045, LADO / 2 + .012); g.add(e);
    const d = gravado(direita, { altura: .24, largura: 4.6, peso: 500, cor: "#b9b2a6", brilho: .55, alinhar: "right" });
    d.position.set(LADO / 2 + .012, .045, -.15); d.rotation.y = Math.PI / 2; g.add(d);
    g.userData.y = i * VAO;
    maquina.add(g); placas.push(g);
  });
  const topo = ESP / 2;

  /* 1. Dados: uma cidade de colunas que sobem e descem como uma série viva. */
  const N = LEVE ? 18 : 24, passoC = 4.75 / N;
  const gCol = bloco(passoC * .74, passoC * .74, 1, { raio: .025, quina: .016, passos: 1 });
  gCol.rotateX(-Math.PI / 2); gCol.translate(0, .5, 0);
  const colunas = new THREE.InstancedMesh(gCol, new THREE.MeshPhysicalMaterial({ color: "#fff", roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), N * N);
  colunas.castShadow = colunas.receiveShadow = true;
  placas[0].add(colunas);
  const cores = [new THREE.Color("#232326"), new THREE.Color("#17697a"), new THREE.Color("#d9c9a4"), new THREE.Color("#ff5414")];
  const fase = Array.from({ length: N * N }, () => r());
  const o = new THREE.Object3D(), corT = new THREE.Color();
  const moverColunas = (t, sobe) => {
    for (let i = 0; i < N * N; i++) {
      const x = i % N - N / 2 + .5, z = Math.floor(i / N) - N / 2 + .5;
      const d = Math.hypot(x, z) / N;
      let h = .5 + .5 * Math.sin(x * .42 + t * .55 + Math.sin(z * .33 - t * .3) * 1.6);
      h = Math.pow(h, 2.2) * (.55 + .75 * fase[i]) * suave((d - .12) * 6);
      const alt = .05 + h * .92 * assenta(sobe * 1.7 - d);
      o.position.set(x * passoC, topo, z * passoC); o.scale.set(1, alt, 1); o.updateMatrix();
      colunas.setMatrixAt(i, o.matrix);
      const k = limitar(h * 1.15) * 3, a = Math.min(2, Math.floor(k));
      colunas.setColorAt(i, corT.copy(cores[a]).lerp(cores[a + 1], k - a));
    }
    colunas.instanceMatrix.needsUpdate = true; colunas.instanceColor.needsUpdate = true;
  };

  /* 2. Estratégia: trilhos de metal com quatro caminhos; um é escolhido e acende. */
  const nos = [], caminhos = [];
  const trilho = (pontos, material, raio) => {
    const curva = new THREE.CatmullRomCurve3(pontos.map(([x, z]) => new THREE.Vector3(x, topo + .1, z)), false, "catmullrom", .12);
    placas[1].add(malha(new THREE.TubeGeometry(curva, 60, raio, 10), material));
    return curva;
  };
  const gNo = new THREE.CylinderGeometry(.2, .24, .2, 32), gTampa = new THREE.CylinderGeometry(.12, .12, .06, 24);
  [[-1.9, 0], [-.7, 1], [.55, 2], [1.75, 3]].forEach(([z, i]) => {
    const escolhido = i === 2;
    const c = trilho([[-2.4, .2], [-1.5, .2], [-.8, z], [.9, z], [1.6, .3], [2.4, .3]], escolhido ? mat.cobre : mat.metalEscuro, escolhido ? .07 : .045);
    caminhos.push(c);
    for (const x of [-.6, .7]) {
      const n = malha(gNo, escolhido ? mat.laranja : mat.metal, x, topo + .1, z);
      n.add(malha(gTampa, escolhido ? mat.areia : mat.grafite, 0, .12, 0));
      placas[1].add(n); nos.push(n);
    }
  });
  for (const [x, z] of [[-2.3, .2], [2.3, .3]]) {
    placas[1].add(malha(bloco(.7, .9, .42, { raio: .12, quina: .05, deitado: true }), mat.metal, x, topo + .2, z));
    placas[1].add(malha(bloco(.42, .6, .1, { raio: .08, quina: .02, deitado: true }), mat.grafite, x, topo + .45, z));
  }
  const pulsos = Array.from({ length: 7 }, (_, i) => {
    const p = malha(new THREE.SphereGeometry(i < 4 ? .09 : .055, 16, 12), i < 4 ? mat.brasa : mat.gelo, 0, 0, 0, { sombra: false });
    if (i < 4) p.add(halo("#ff6a2a", .7, .7));
    placas[1].add(p);
    return { p, curva: caminhos[i < 4 ? 2 : [0, 1, 3][i - 4]], fase: i < 4 ? i / 4 : i * .31, ritmo: i < 4 ? .22 : .1 };
  });

  /* 3. IA: um processador com dissipador, pinos, trilhas acesas e o núcleo dentro do vidro. */
  const c = circuito(9);
  const chapa = malha(new THREE.PlaneGeometry(5.1, 5.1), new THREE.MeshStandardMaterial({
    color: "#161618", roughness: .5, metalness: .4, normalMap: c.normal, emissive: "#ffffff", emissiveMap: c.luz, emissiveIntensity: 1.3 }), 0, topo + .012, 0, { sombra: false });
  chapa.rotation.x = -Math.PI / 2;
  placas[2].add(chapa);
  placas[2].add(malha(bloco(2.7, 2.7, .3, { raio: .16, quina: .05, deitado: true }), mat.metalEscuro, 0, topo + .15, 0));
  placas[2].add(malha(bloco(2.2, 2.2, .16, { raio: .14, quina: .04, deitado: true }), mat.ceramica, 0, topo + .38, 0));
  const pinos = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .1, .34), mat.cobre, 56);
  for (let i = 0; i < 56; i++) {
    const lado = Math.floor(i / 14), u = (i % 14 - 6.5) * .175;
    o.scale.set(1, 1, 1); o.rotation.set(0, lado * Math.PI / 2, 0);
    o.position.set(u, topo + .07, 1.45).applyAxisAngle(new THREE.Vector3(0, 1, 0), lado * Math.PI / 2);
    o.updateMatrix(); pinos.setMatrixAt(i, o.matrix);
  }
  o.rotation.set(0, 0, 0); pinos.castShadow = true; placas[2].add(pinos);
  const aletas = new THREE.InstancedMesh(bloco(.9, .55, .055, { raio: .05, quina: .015, passos: 1 }), mat.metal, 18);
  for (let i = 0; i < 18; i++) {
    const lado = i < 9 ? -1 : 1;
    o.position.set((i % 9 - 4) * .23, topo + .3, lado * 2.2); o.rotation.y = Math.PI / 2; o.updateMatrix(); aletas.setMatrixAt(i, o.matrix);
  }
  o.rotation.set(0, 0, 0); aletas.castShadow = true; placas[2].add(aletas);
  const gCapac = new THREE.CylinderGeometry(.15, .15, .4, 24), gCapT = new THREE.CylinderGeometry(.13, .13, .03, 24);
  [[-2.15, -.9], [-2.15, -.35], [-2.15, .2], [2.15, .95], [2.15, .4], [2.15, -.15]].forEach(([x, z], i) => {
    const p = malha(gCapac, i % 3 === 1 ? mat.laranja : mat.petroleo, x, topo + .2, z); p.add(malha(gCapT, mat.metal, 0, .21, 0)); placas[2].add(p);
  });
  const matNucleo = nucleo();
  const nuc = malha(new THREE.IcosahedronGeometry(.4, 5), matNucleo, 0, topo + .98, 0, { sombra: false });
  const vidro = malha(bloco(1.12, 1.12, 1.12, { raio: .16, quina: .06 }), mat.vidro, 0, topo + .98, 0, { sombra: false });
  vidro.renderOrder = 3;
  const armacao = new THREE.Group();
  const gVara = new THREE.CylinderGeometry(.035, .035, 1.2, 12);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) armacao.add(malha(gVara, mat.cobre, x * .58, topo + 1, z * .58));
  const brilhoN = halo("#ff5a1f", 4.4, .6); brilhoN.position.y = topo + .98;
  const luzN = new THREE.PointLight("#ff6a2a", 14, 5, 1.8); luzN.position.y = topo + 1;
  placas[2].add(nuc, vidro, armacao, brilhoN, luzN);

  /* 4. Produto: as telas dos projetos, em aparelhos com peso de aparelho. */
  const telas = [];
  const carregador = new THREE.TextureLoader();
  const aparelho = (l, a, x, z, giro, url) => {
    const g = new THREE.Group();
    g.add(malha(bloco(l, a, .15, { raio: .12, quina: .035 }), mat.metalEscuro));
    g.add(malha(bloco(l - .08, a - .08, .06, { raio: .09, quina: .02 }), mat.ceramica, 0, 0, .062));
    const m = new THREE.MeshBasicMaterial({ color: "#000" });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(l - .2, a - .2), m); p.position.z = .0935; g.add(p);
    const base = malha(bloco(l * .42, .5, .09, { raio: .1, quina: .03, deitado: true }), mat.metal, 0, -a / 2 - .06, .03);
    g.add(base);
    g.position.set(x, topo + a / 2 + .1, z); g.rotation.y = giro;
    placas[3].add(g); telas.push({ g, m });
    if (url) carregador.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const razao = (l - .2) / (a - .2), img = t.image.width / t.image.height;
      if (razao < img) { t.repeat.x = razao / img; t.offset.x = (1 - t.repeat.x) * .3; }
      m.map = t; m.needsUpdate = true;
    });
  };
  const u = dados.telas || [];
  aparelho(2.5, 1.5, -1.25, 1.45, .3, u[0]);
  aparelho(2.1, 1.3, 1.5, -.1, .95, u[1]);
  aparelho(2.2, 1.4, -.9, -1.5, .5, u[2]);
  aparelho(.72, 1.35, 1.35, 1.85, .62, u[3]);

  /* 5. Negócio: a escada de resultados, e as pessoas que sobem por ela. */
  const degraus = [];
  const passos = dados.metricas.slice(0, 4), larg = 1.16;
  passos.forEach((m, i) => {
    const alt = .55 + i * .42, x = -1.95 + i * 1.24, g = new THREE.Group();
    g.add(malha(bloco(larg, 2.5, alt, { raio: .09, quina: .045, deitado: true }), i === 3 ? mat.laranja : i === 2 ? mat.areia : mat.grafite, 0, alt / 2, 0));
    const txt = gravado(m.valor, { altura: .38, largura: 1.02, peso: 750, alinhar: "center", cor: i === 2 ? "#1a1512" : "#ffffff", brilho: i === 2 ? .05 : .85 });
    txt.position.set(0, alt - .29, 1.262); g.add(txt);
    g.position.set(x, topo, .9); placas[4].add(g); degraus.push({ g, alt, x });
  });
  const gCorpo = new THREE.CapsuleGeometry(.115, .24, 6, 20), gCabeca = new THREE.SphereGeometry(.105, 24, 18);
  const gente = [];
  const coresG = [mat.areia, mat.petroleo, mat.laranja, mat.metal, mat.areia, mat.petroleo, mat.cobre, mat.areia];
  [[0, .5, .3], [1, 1.35, 0], [1, .2, .25], [2, .75, -.1], [3, .3, .2], [3, 1.25, -.2], [3, .75, .3], [2, 1.5, .2]].forEach(([d, z, dx], i) => {
    const p = new THREE.Group();
    p.add(malha(gCorpo, coresG[i], 0, .24, 0), malha(gCabeca, coresG[i], 0, .56, 0));
    p.position.set(degraus[d].x + dx, topo + degraus[d].alt, z); p.scale.setScalar(1.12);
    placas[4].add(p); gente.push({ p, y: p.position.y, f: r() * 6 });
  });
  const arco = new THREE.Mesh(new THREE.TorusGeometry(.95, .1, 20, 80, Math.PI * 1.5), mat.cobre);
  arco.castShadow = true; arco.position.set(-1.55, topo + 1.15, -1.75); arco.rotation.set(0, .5, 0);
  const trilhaArco = malha(new THREE.TorusGeometry(.95, .055, 14, 80), mat.metalEscuro); arco.add(trilhaArco);
  placas[4].add(arco, malha(bloco(.9, .5, .2, { raio: .08, quina: .03, deitado: true }), mat.metal, -1.55, topo + .1, -1.75));

  /* Colunas que prendem as placas e o duto por onde o dado sobe. */
  const alturaTotal = VAO * 4 + 1.2;
  const gCano = new THREE.CylinderGeometry(.075, .075, alturaTotal, 20), gAnel = new THREE.CylinderGeometry(.15, .15, .14, 6);
  const colunasH = [];
  for (const [x, z] of [[1, -1], [-1, 1], [-1, -1], [1, 1]]) {
    const k = malha(gCano, mat.metal, x * 2.62, alturaTotal / 2 - .8, z * 2.62);
    maquina.add(k); colunasH.push(k);
    placas.forEach((p) => p.add(malha(gAnel, mat.metal, x * 2.62, ESP / 2 + .12, z * 2.62), malha(gAnel, mat.metal, x * 2.62, -ESP / 2 - .06, z * 2.62)));
  }
  const F = LEVE ? 90 : 170, faiscas = new THREE.InstancedMesh(new THREE.BoxGeometry(.055, .055, .055), mat.brasa, F);
  faiscas.frustumCulled = false; maquina.add(faiscas);
  const rota = Array.from({ length: F }, () => ({ a: r() * 6.283, raio: 2.72 + r() * .55, f: r(), v: .035 + r() * .05, s: .5 + r() * 1.2 }));
  const base = malha(new THREE.CylinderGeometry(4.7, 4.9, .5, 96), mat.grafite, 0, -.95, 0);
  const anelBase = malha(new THREE.TorusGeometry(4.74, .035, 10, 140), mat.brasa, 0, -.7, 0, { sombra: false }); anelBase.rotation.x = Math.PI / 2;
  maquina.add(base, anelBase);

  const area = quadro.parentElement.querySelector(".abertura-palco");
  const dir = new THREE.Vector3();
  return ({ t, vista, ponteiro, l, a }) => {
    // Montagem: cada placa desce e trava, de baixo para cima. Rolar a página afasta as placas.
    const aberto = suave((vista - .56) * 2.4) * .75;
    placas.forEach((p, i) => {
      const k = CALMO ? 1 : encaixa((t - .15 - i * .28) / 1.05);
      p.position.y = i * (VAO + aberto) + (1 - k) * 5.5;
      p.visible = CALMO || t > .1 + i * .28;
      p.rotation.y = (1 - k) * .5;
    });
    colunasH.forEach((k, i) => { const s = CALMO ? 1 : assenta((t - .1 - i * .08) / 1.8); const h = s * (1 + aberto * 4 / alturaTotal); k.scale.y = Math.max(.001, h); k.position.y = -.8 + alturaTotal * h / 2; });
    moverColunas(t, (t - .8) / 1.6);
    pulsos.forEach(({ p, curva, fase: f, ritmo }) => p.position.copy(curva.getPointAt((f + t * ritmo) % 1)).setY(topo + .2));
    c.luz && (chapa.material.emissiveIntensity = 1.1 + .5 * Math.sin(t * 1.7));
    matNucleo.uniforms.tempo.value = t; matNucleo.uniforms.forca.value = suave((t - 1.7) / .8);
    nuc.rotation.set(t * .3, t * .42, 0); nuc.scale.setScalar(1 + .035 * Math.sin(t * 2.1));
    luzN.intensity = 14 * suave((t - 1.7) / .8) * (1 + .15 * Math.sin(t * 2.1)); brilhoN.material.opacity = .55 * suave((t - 1.7) / .8);
    telas.forEach(({ g, m }, i) => { const k = suave((t - 2.1 - i * .16) / .5); m.color.setScalar(m.map ? k * .92 : 0); g.scale.setScalar(CALMO ? 1 : Math.max(.001, encaixa((t - 1.7 - i * .14) / .7))); });
    degraus.forEach(({ g }, i) => { g.scale.y = Math.max(.001, CALMO ? 1 : encaixa((t - 2 - i * .16) / .8)); });
    gente.forEach(({ p, y, f }, i) => { const k = CALMO ? 1 : encaixa((t - 2.7 - i * .09) / .6); p.position.y = y + (1 - k) * 1.4 + Math.abs(Math.sin(t * 1.4 + f)) * .035; p.scale.setScalar(Math.max(.001, 1.12 * limitar(k * 1.4))); });
    arco.scale.setScalar(Math.max(.001, CALMO ? 1 : encaixa((t - 2.2) / .9))); arco.rotation.z = -.8 + Math.sin(t * .4) * .12;
    rota.forEach((q, i) => {
      const s = (q.f + t * q.v) % 1, ang = q.a + s * 2.2;
      o.position.set(Math.cos(ang) * q.raio * 1.18, -.6 + s * (alturaTotal + aberto * 4 + .6), Math.sin(ang) * q.raio * 1.18);
      o.rotation.set(s * 9, s * 7, 0); o.scale.setScalar(q.s * Math.sin(s * Math.PI) * suave((t - 1) / 1.2)); o.updateMatrix(); faiscas.setMatrixAt(i, o.matrix);
    });
    faiscas.instanceMatrix.needsUpdate = true; o.rotation.set(0, 0, 0);

    maquina.rotation.y = ponteiro.x * .16 + Math.sin(t * .16) * .06 + (CALMO ? 0 : (1 - assenta(t / 3.2)) * -.9);
    // A máquina mora na área reservada do desenho da página; o fundo cobre o painel todo.
    let cx = l / 2, cy = a / 2, w = l, h = a;
    if (area) { cx = area.offsetLeft + area.offsetWidth / 2; cy = area.offsetTop + area.offsetHeight / 2; w = area.offsetWidth; h = area.offsetHeight; }
    const meio = Math.tan(camera.fov * Math.PI / 360), alt = 13.3 + aberto * 3, lar = 9.6;
    const dist = Math.max(alt / (2 * meio) * (a / h), lar / (2 * meio) * (a / w));
    dir.set(1, .56 + ponteiro.y * .12, 1).normalize();
    const alvoY = 4.75 + aberto * 2;
    camera.position.copy(dir.multiplyScalar(dist)).add({ x: 0, y: alvoY, z: 0 });
    camera.lookAt(0, alvoY, 0);
    camera.setViewOffset(l, a, l / 2 - cx, a / 2 - cy, l, a);
  };
}

document.querySelectorAll('[data-cena="abertura"]').forEach((quadro) => palco(quadro, criar, {
  campo: 24, parado: 9, exposicao: 1.05,
  fundo: fundoTermico(LEVE ? { angulo: -1.45, inicio: .5, largura: .62, curva: .5, forca: .72 } : { angulo: -.32, inicio: .47, largura: .62, curva: .55, forca: .74 }),
}));
