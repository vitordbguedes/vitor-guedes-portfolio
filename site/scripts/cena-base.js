// O que as cenas 3D têm em comum: palco, luz do degradê térmico, texturas feitas em tela e materiais.
// Cada cena entrega { montar, quadro } e o palco cuida de tamanho, ritmo, ponteiro e pausa fora da tela.
import * as THREE from "./three.module.min.js";
export { THREE };

export const CALMO = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const LEVE = matchMedia("(max-width: 720px)").matches || (navigator.hardwareConcurrency || 4) < 4;

export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mistura = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { t = limitar(t); return t * t * (3 - 2 * t); };
export const assenta = (t) => { t = limitar(t); return 1 - Math.pow(1 - t, 4); };
// Chega com peso: passa um pouco do ponto e volta.
export const encaixa = (t) => { t = limitar(t); const c = 1.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

export function sorteio(semente = 7) {
  let s = semente;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/* ------------------------------------------------------------ degradê térmico */

// Preto, vermelho, laranja, areia, azul-petróleo, azul e preto de novo. A mesma rampa pinta fundo, luz e núcleo.
export const RAMPA = `
vec3 rampa(float t) {
  t = clamp(t, 0., 1.);
  vec3 c = mix(vec3(.0058,.0054,.0058), vec3(.2,.018,.01), smoothstep(.0,.16,t));
  c = mix(c, vec3(.83,.17,.045), smoothstep(.12,.29,t));
  c = mix(c, vec3(.93,.44,.13), smoothstep(.27,.41,t));
  c = mix(c, vec3(.80,.69,.45), smoothstep(.39,.52,t));
  c = mix(c, vec3(.29,.62,.64), smoothstep(.5,.65,t));
  c = mix(c, vec3(.07,.29,.42), smoothstep(.63,.79,t));
  c = mix(c, vec3(.012,.03,.05), smoothstep(.77,.9,t));
  return mix(c, vec3(.0058,.0056,.0064), smoothstep(.88,1.,t));
}`;
export const RUIDO = `
float acaso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(acaso(i), acaso(i + vec2(1,0)), f.x), mix(acaso(i + vec2(0,1)), acaso(i + vec2(1,1)), f.x), f.y);
}
float nuvem(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * ruido(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;

const VERTICE_TELA = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, .9999, 1.); }`;

// Fundo da cena: o degradê varre a tela numa direção. Antes de `inicio` fica escuro, para o texto respirar.
export function fundoTermico({ angulo = .35, inicio = .4, largura = .75, curva = .5, forca = .8, grao = 1 } = {}) {
  const material = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: {
      tempo: { value: 0 }, razao: { value: 1.6 }, angulo: { value: angulo }, inicio: { value: inicio },
      largura: { value: largura }, curva: { value: curva }, forca: { value: forca }, grao: { value: grao },
    },
    vertexShader: VERTICE_TELA,
    fragmentShader: `
      varying vec2 vUv; uniform float tempo, razao, angulo, inicio, largura, curva, forca, grao;
      ${RUIDO} ${RAMPA}
      void main() {
        vec2 eixo = vec2(cos(angulo), sin(angulo)), p = vUv;
        float ao = dot(p - .5, eixo) + .5, por = dot(p - .5, vec2(-eixo.y, eixo.x));
        vec2 q = vec2(p.x * razao, p.y) * .9;
        float onda = (nuvem(q + vec2(tempo * .025, -tempo * .018)) - .47) * .42;
        float d = (ao - inicio + curva * por * por + .1 * sin(por * 3.4 + tempo * .1) + onda) / largura;
        vec3 cor = rampa(d) * forca;
        float g = acaso(floor(gl_FragCoord.xy) * .7131 + floor(mod(tempo, 8.) * 14.) * 3.7) - .5;
        cor += grao * g * (.004 + .3 * cor * (1.1 - cor));
        gl_FragColor = vec4(max(cor, 0.), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  malha.frustumCulled = false;
  malha.renderOrder = -10;
  return malha;
}

// O que os objetos refletem: o degradê em volta e três caixas de luz de estúdio.
function ambiente(renderizador) {
  const cena = new THREE.Scene();
  cena.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: "varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 vP; ${RUIDO} ${RAMPA}
      void main() {
        float a = atan(vP.z, vP.x) / 6.2832 + .5;
        float d = abs(fract(a + .12) - .5) * 1.7 + vP.y * .22 + .08 + (nuvem(vP.xz * 2. + 3.) - .5) * .25;
        gl_FragColor = vec4(rampa(d) * (1.05 - .55 * abs(vP.y)), 1.);
      }`,
  })));
  const caixa = (cor, forca, l, a, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); cena.add(m);
  };
  caixa("#fff3e2", 9, 7, 3, 2, 12, 3);
  caixa("#ff6a2a", 7, 2.4, 11, -12, 3, 2);
  caixa("#6fd3dd", 4, 2, 10, 11, 2, -6);
  caixa("#ffffff", 5, .7, 9, 7, 3, 11);
  const gerador = new THREE.PMREMGenerator(renderizador);
  const alvo = gerador.fromScene(cena, .02);
  gerador.dispose();
  return alvo.texture;
}

/* ------------------------------------------------------------ texturas feitas em tela */

export function tela(l, a, desenhar) {
  const c = document.createElement("canvas");
  c.width = l; c.height = a;
  desenhar(c.getContext("2d"), l, a);
  return c;
}
export function textura(c, { cor = false, repete = 0 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repete, repete); }
  t.anisotropy = 8;
  return t;
}
// Relevo a partir de uma altura em cinza: diferenças entre vizinhos viram o mapa de normais.
export function relevo(c, forca = 2) {
  const { width: l, height: a } = c;
  const alt = c.getContext("2d").getImageData(0, 0, l, a).data;
  const h = (x, y) => alt[(((y + a) % a) * l + ((x + l) % l)) * 4] / 255;
  return tela(l, a, (ctx) => {
    const img = ctx.createImageData(l, a);
    for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) {
      const dx = (h(x - 1, y) - h(x + 1, y)) * forca, dy = (h(x, y - 1) - h(x, y + 1)) * forca;
      const n = 1 / Math.hypot(dx, dy, 1), i = (y * l + x) * 4;
      img.data[i] = (dx * n * .5 + .5) * 255;
      img.data[i + 1] = (-dy * n * .5 + .5) * 255;
      img.data[i + 2] = (n * .5 + .5) * 255;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
}
function graos(l, base, variacao, semente = 3) {
  const r = sorteio(semente);
  return tela(l, l, (ctx) => {
    const img = ctx.createImageData(l, l);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = base + (r() - .5) * variacao;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
}
function escovado(l) {
  const r = sorteio(11);
  return tela(l, l, (ctx) => {
    ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, l, l);
    for (let i = 0; i < l * 9; i++) {
      ctx.fillStyle = `rgb(${r() > .5 ? "255 255 255" : "0 0 0"} / ${(.03 + r() * .1).toFixed(3)})`;
      ctx.fillRect(r() * l - l * .3, r() * l, l * (.2 + r() * .9), .6 + r() * .8);
    }
  });
}

/* ------------------------------------------------------------ materiais e formas */

export function materiais() {
  const pele = graos(256, 128, 90);
  const pedra = tela(512, 512, (ctx, l) => {
    const r = sorteio(23);
    ctx.fillStyle = "#777"; ctx.fillRect(0, 0, l, l);
    for (let i = 0; i < 2600; i++) {
      const v = r() > .5 ? 255 : 0;
      ctx.fillStyle = `rgb(${v} ${v} ${v} / ${(.02 + r() * .07).toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(r() * l, r() * l, 1 + r() * 13, 1 + r() * 7, r() * 3, 0, 7); ctx.fill();
    }
  });
  const nPele = textura(relevo(pele, .7), { repete: 1.1 });
  const nPedra = textura(relevo(pedra, 5), { repete: .5 });
  const rPedra = textura(pedra, { repete: .5 });
  const nEscova = textura(relevo(escovado(512), 1.1), { repete: .5 });
  const M = THREE.MeshPhysicalMaterial, S = THREE.MeshStandardMaterial, v = (n) => new THREE.Vector2(n, n);
  return {
    ceramica: new M({ color: "#131315", roughness: .42, metalness: .05, clearcoat: .7, clearcoatRoughness: .28, normalMap: nPele, normalScale: v(.35), envMapIntensity: 1 }),
    grafite: new S({ color: "#1c1c1f", roughness: .8, metalness: .35, normalMap: nPedra, normalScale: v(.8), roughnessMap: rPedra, envMapIntensity: .9 }),
    pedra: new S({ color: "#3a3734", roughness: 1, metalness: 0, normalMap: nPedra, normalScale: v(1.6), roughnessMap: rPedra }),
    metal: new S({ color: "#b9b4ab", roughness: .34, metalness: 1, normalMap: nEscova, normalScale: v(.5), envMapIntensity: 1.15 }),
    metalEscuro: new S({ color: "#4b4a4c", roughness: .38, metalness: 1, normalMap: nEscova, normalScale: v(.6) }),
    cobre: new S({ color: "#e08a4a", roughness: .3, metalness: 1, normalMap: nEscova, normalScale: v(.3) }),
    laranja: new M({ color: "#ee430a", roughness: .42, metalness: 0, clearcoat: .8, clearcoatRoughness: .22, normalMap: nPele, normalScale: v(.3), emissive: "#ff3d00", emissiveIntensity: .05 }),
    areia: new M({ color: "#d9c9a4", roughness: .5, clearcoat: .4, clearcoatRoughness: .4, normalMap: nPele, normalScale: v(.3) }),
    petroleo: new M({ color: "#17697a", roughness: .4, clearcoat: .8, clearcoatRoughness: .2, normalMap: nPele, normalScale: v(.25) }),
    vidro: new M({ color: "#ffffff", roughness: .06, metalness: 0, transparent: true, opacity: .14, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false }),
    brasa: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff7a35").multiplyScalar(1.7) }),
    gelo: new THREE.MeshBasicMaterial({ color: new THREE.Color("#7fdbe4").multiplyScalar(1.25) }),
  };
}

export function contorno(l, a, r) {
  const f = new THREE.Shape(), x = l / 2, y = a / 2;
  r = Math.min(r, x, y);
  f.moveTo(-x + r, -y); f.lineTo(x - r, -y); f.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  f.lineTo(x, y - r); f.absarc(x - r, y - r, r, 0, Math.PI / 2);
  f.lineTo(-x + r, y); f.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  f.lineTo(-x, -y + r); f.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return f;
}
// Bloco com cantos e quinas arredondados, centrado, com a face de cima virada para +y quando `deitado`.
export function bloco(l, a, e, { raio = .2, quina = .04, deitado = false, passos = 3, furo = null } = {}) {
  const forma = contorno(l - 2 * quina, a - 2 * quina, raio);
  if (furo) forma.holes.push(contorno(furo[0], furo[1], furo[2] ?? raio * .6));
  const g = new THREE.ExtrudeGeometry(forma, { depth: Math.max(.001, e - 2 * quina), bevelEnabled: true, bevelThickness: quina, bevelSize: quina, bevelSegments: passos, curveSegments: 10 });
  g.translate(0, 0, -(e - 2 * quina) / 2);
  if (deitado) g.rotateX(-Math.PI / 2);
  return g;
}
export function malha(geometria, material, x = 0, y = 0, z = 0, { sombra = true, recebe = true } = {}) {
  const m = new THREE.Mesh(geometria, material);
  m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = recebe;
  return m;
}

// Texto gravado numa face: plano transparente com a mesma luz do material de baixo.
export function gravado(texto, { altura = .2, largura = 3, peso = 600, cor = "#f4f2ee", brilho = .55, alinhar = "left", esticar = 100, extra = null } = {}) {
  const px = 128, l = Math.round(px * largura / altura);
  const c = tela(Math.min(4096, l), px, (ctx, w, h) => {
    ctx.fillStyle = cor;
    if ("fontStretch" in ctx && esticar !== 100) ctx.fontStretch = esticar > 100 ? "expanded" : "condensed";
    let corpo = h * .8;
    ctx.font = `${peso} ${corpo}px "Mona Sans", Arial, sans-serif`;
    const cabe = ctx.measureText(texto).width;
    if (cabe > w * .98) { corpo *= w * .98 / cabe; ctx.font = `${peso} ${corpo}px "Mona Sans", Arial, sans-serif`; }
    ctx.textBaseline = "middle"; ctx.textAlign = alinhar;
    ctx.fillText(texto, alinhar === "left" ? 0 : alinhar === "right" ? w : w / 2, h * .54);
    if (extra) extra(ctx, w, h);
  });
  const t = textura(c, { cor: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), new THREE.MeshStandardMaterial({
    map: t, transparent: true, roughness: .6, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: brilho, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2,
  }));
  m.renderOrder = 2;
  return m;
}

let manchaPronta;
export function halo(cor, tamanho, forca = 1) {
  manchaPronta ||= textura(tela(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgb(255 255 255 / 1)"); g.addColorStop(.25, "rgb(255 255 255 / .4)"); g.addColorStop(1, "rgb(255 255 255 / 0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  }));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: manchaPronta, color: cor, blending: THREE.AdditiveBlending, transparent: true, opacity: forca, depthWrite: false }));
  s.scale.setScalar(tamanho);
  return s;
}

export function luzes(cena, { sombra = 14, mapa = LEVE ? 1024 : 2048 } = {}) {
  const chave = new THREE.DirectionalLight("#fff1df", 2.6);
  chave.position.set(5, 11, 6);
  chave.castShadow = true;
  chave.shadow.mapSize.set(mapa, mapa);
  chave.shadow.radius = 5; chave.shadow.bias = -.0006; chave.shadow.normalBias = .03;
  Object.assign(chave.shadow.camera, { left: -sombra / 2, right: sombra / 2, top: sombra / 2, bottom: -sombra / 2, near: 1, far: 34 });
  const brasa = new THREE.DirectionalLight("#ff5a1f", 3.4); brasa.position.set(-9, 3, -2);
  const fria = new THREE.DirectionalLight("#4fc3d2", 1.7); fria.position.set(8, 2, -7);
  cena.add(chave, brasa, fria, new THREE.HemisphereLight("#5d564c", "#0a0a0c", .5));
  return { chave, brasa, fria };
}

/* ------------------------------------------------------------ palco */

/* `criar({cena, camera, mat, dados, quadro})` monta tudo e devolve `passo({t, dt, vista, ponteiro, l, a})`.
   t é o tempo desde que a cena entrou na tela. Fora dela, ou com a aba escondida, nada é desenhado.
   Com movimento reduzido, é desenhado um quadro só, no instante `parado`. */
export async function palco(quadro, criar, { campo = 28, parado = 8, fundo = null, densidade = LEVE ? 1.5 : 1.75, exposicao = 1, ciclo = 0 } = {}) {
  const tela = document.createElement("canvas");
  tela.setAttribute("aria-hidden", "true");
  const renderizador = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: !fundo, powerPreference: "high-performance" });
  renderizador.toneMapping = THREE.ACESFilmicToneMapping;
  renderizador.toneMappingExposure = exposicao;
  renderizador.shadowMap.enabled = true;
  renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(campo, 1, .1, 120);
  cena.environment = ambiente(renderizador);
  if (fundo) cena.add(fundo);
  if (document.fonts && document.fonts.load) await document.fonts.load('600 64px "Mona Sans"').catch(() => {});
  const json = quadro.querySelector('script[type="application/json"]');
  const dados = json ? JSON.parse(json.textContent) : {};
  const passo = await criar({ cena, camera, mat: materiais(), dados, quadro, renderizador });

  let l = 1, a = 1, dpr = 1;
  const medir = () => {
    l = quadro.clientWidth || 1; a = quadro.clientHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, densidade);
    renderizador.setPixelRatio(dpr);
    renderizador.setSize(l, a, false);
    camera.aspect = l / a;
    camera.updateProjectionMatrix();
    if (fundo) fundo.material.uniforms.razao.value = l / a;
  };
  const alvo = { x: 0, y: 0 }, ponteiro = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    alvo.x = e.clientX / innerWidth * 2 - 1; alvo.y = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });

  const desenhar = (t, dt) => {
    if (fundo) fundo.material.uniforms.tempo.value = ciclo ? 9 + 2 * Math.sin(t / ciclo * 6.2832) : t;
    const caixa = quadro.getBoundingClientRect();
    const vista = limitar((innerHeight - caixa.top) / (innerHeight + caixa.height));
    passo({ t, dt, vista, ponteiro, l, a });
    renderizador.render(cena, camera);
  };

  let t = 0, antes = 0, rodando = false, visivel = false, lento = 0, manual = false;
  const laco = (agora) => {
    if (!rodando) return;
    const bruto = (agora - antes) / 1000; antes = agora;
    const dt = limitar(bruto, 0, .05);
    t += dt;
    const k = 1 - Math.pow(.002, dt);
    ponteiro.x += (alvo.x - ponteiro.x) * k; ponteiro.y += (alvo.y - ponteiro.y) * k;
    desenhar(t, dt);
    // Aparelho que não acompanha: baixa a densidade em vez de engasgar.
    lento = bruto > .034 ? lento + 1 : Math.max(0, lento - 1);
    if (lento > 24 && densidade > 1) { densidade = Math.max(1, densidade - .35); lento = 0; medir(); }
    requestAnimationFrame(laco);
  };
  const decidir = () => {
    const deve = visivel && !document.hidden && !CALMO && !manual;
    if (deve && !rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(laco); }
    if (!deve) rodando = false;
  };
  medir();
  quadro.append(tela);
  new ResizeObserver(() => { medir(); if (!rodando) desenhar(CALMO ? parado : t, 0); }).observe(quadro);
  new IntersectionObserver(([item]) => { visivel = item.isIntersecting; decidir(); }).observe(quadro);
  document.addEventListener("visibilitychange", decidir);
  desenhar(CALMO ? parado : 0, 0);
  quadro.classList.add("cena-viva");
  // Usado pelas ferramentas que tiram fotos e filmes das cenas: para o laço e desenha o instante pedido.
  quadro.cena = { instante(s, dt = 1 / 24) { manual = true; rodando = false; t = s; desenhar(s, dt); return tela; } };
}
