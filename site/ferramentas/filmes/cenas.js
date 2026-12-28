// Cenas dos filmes de case. Não vão para o site: filmes.mjs desenha quadro a quadro e guarda o vídeo.
// Todas duram CICLO segundos e terminam onde começam. Nada aqui usa marca, rosto ou peça de cliente.
import { THREE, palco, fundoTermico, luzes, bloco, malha, halo, gravado, tela, textura, sorteio, limitar, mistura, suave, encaixa } from "/site/scripts/cena-base.js";

export const CICLO = 6;
const TAU = Math.PI * 2;
// Sobe em a..b, fica, e desce em c..d.
const janela = (t, a, b, c, d) => suave((t - a) / (b - a)) * (1 - suave((t - c) / (d - c)));
const piso = (cena, mat, y = 0) => { const p = malha(bloco(200, 160, .4, { raio: .1, quina: .04, deitado: true }), mat.grafite, 0, y - .2, 0, { sombra: false }); cena.add(p); return p; };

const CENAS = {
  // A reclamação era um pedido: a parede de TVs que já existia passa a mostrar os Jogos.
  "smart-fit": ({ cena, camera, mat }) => {
    piso(cena, mat, -2.6);
    const cols = 9, lins = 5, tvs = [], r = sorteio(4);
    const vert = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
    const frag = `varying vec2 vUv; uniform float t, on, f; 
      void main() {
        // Quatro planos de transmissão: pista, reta de chegada, piscina e pódio.
        vec2 p = (vUv - .5) * vec2(1.7, 1.); vec3 c = vec3(.012,.013,.016) + .02 * step(.985, fract(vUv.y * 60.)), j;
        float m = floor(f * 4.), v = t / 6.;
        vec3 barro = vec3(.62,.12,.025), linha = vec3(.92,.86,.75), agua = vec3(.03,.27,.34), verde = vec3(.04,.17,.17);
        if (m < 1.) {
          float d = length(p * vec2(.95, 1.75) + vec2(.1, .05)), a = atan(p.y * 1.7, p.x), r = (d - .42) / .085;
          j = mix(verde, barro, smoothstep(.0,.06,r) * smoothstep(6.05,6.,r)); j = mix(j, linha, smoothstep(.9,.95,fract(r)) * step(0.,r) * step(r,6.05));
          float q = fract(a / 6.2832 - v * 2. + floor(r) * .031); j = mix(j, vec3(1.,.95,.85), smoothstep(.02,.008,abs(q - .5)) * smoothstep(.36,.25,abs(fract(r) - .45)) * step(0.,r) * step(r,6.));
        } else if (m < 2.) {
          float y = vUv.y * .8 + .12, z = 1. / (1.02 - y), x = p.x * z * 1.5, r = x + 4.; j = barro * (.65 + .5 * vUv.y);
          j = mix(j, linha, smoothstep(.05,.03,abs(fract(r) - .5) * .5) ); j = mix(j, linha, smoothstep(.1,.05,abs(fract(z * .35 + v * 6.) - .5)) * .0);
          vec2 e = vec2(fract(r + .5) - .5, vUv.y - .34 - .1 * sin(floor(r + .5) * 2.4 + v * 12.566)); float g = smoothstep(.13,.1,length(e * vec2(.42, 1.) - vec2(0., .1))) + smoothstep(.06,.045,length(e * vec2(.42, 1.) - vec2(0., .245)));
          j = mix(j, vec3(.03,.03,.035), min(1., g)); j = mix(j, verde, smoothstep(.8,.86,vUv.y));
        } else if (m < 3.) {
          float r = vUv.y * 6.; float o = sin(vUv.x * 34. + sin(vUv.y * 21. + v * 12.566) * 2.) * sin(vUv.y * 40. - v * 12.566);
          j = agua * (1. + .28 * o); j = mix(j, mix(vec3(.9,.25,.05), linha, step(.5, fract(vUv.x * 14.))), smoothstep(.07,.05,abs(fract(r) - .5) * .5 + .02 * o) * step(.2, vUv.y) * .0 + step(.94, fract(r)));
          float q = fract(vUv.x * .5 - v + floor(r) * .19); j = mix(j, vec3(1.), smoothstep(.09,.0,abs(q - .5)) * step(q,.5) * smoothstep(.34,.1,abs(fract(r) - .47)) * .85);
        } else {
          j = mix(vec3(.32,.05,.015), vec3(.8,.3,.07), smoothstep(.9,.0,length(p - vec2(0.,.15))));
          float h = p.x < -.2 ? -.16 : p.x < .2 ? -.02 : -.22; float dentro = step(abs(p.x), .6) * step(p.y, h); j = mix(j, linha * (.75 + .25 * step(abs(p.x), .2)), dentro);
          float cx = p.x < -.2 ? -.4 : p.x < .2 ? 0. : .4; vec2 e = p - vec2(cx, h + .1 + .02 * abs(sin(v * 12.566 + cx * 4.))); j = mix(j, vec3(.03), smoothstep(.09,.08,length(e * vec2(1.,.72))) + smoothstep(.055,.045,length(e - vec2(0.,.17))));
        }
        c = mix(c, j * 1.25, on); gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`;
    const parede = new THREE.Group(); cena.add(parede);
    parede.add(malha(bloco(23, 12, .3, { raio: .1 }), mat.grafite, 0, 2.6, -.42));
    for (let i = 0; i < cols * lins; i++) {
      const x = (i % cols - (cols - 1) / 2) * 2.28, y = (Math.floor(i / cols)) * 1.48 - .4;
      const g = new THREE.Group(); g.position.set(x, y, 0); g.rotation.x = .05;
      g.add(malha(bloco(2.08, 1.28, .14, { raio: .07, quina: .03 }), mat.ceramica), malha(bloco(.4, .4, .3, { raio: .05 }), mat.metalEscuro, 0, 0, -.2));
      const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { t: { value: 0 }, on: { value: 0 }, f: { value: ((i * 3 + Math.floor(i / cols) * 2) % 4 + r() * .9) / 4 } } });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 1.16), m); s.position.z = .076; g.add(s); parede.add(g);
      tvs.push({ m, d: Math.hypot(x + 1.2, (y - 1.4) * 1.3) / 9 });
    }
    // Esteira, com lona que corre e corrimão.
    const es = new THREE.Group(); es.position.set(1.3, -2.6, 6.2); es.rotation.y = .32; es.scale.setScalar(1.18); cena.add(es);
    es.add(malha(bloco(1.9, 4.2, .34, { raio: .2, quina: .06, deitado: true }), mat.ceramica, 0, .34, 0));
    const lona = tela(64, 512, (c, l, a) => { c.fillStyle = "#17171a"; c.fillRect(0, 0, l, a); c.fillStyle = "#34343a"; for (let i = 0; i < 16; i++) c.fillRect(0, i * 32, l, 3); c.fillStyle = "#ff5a1f"; c.fillRect(0, 0, l, 9); });
    const tL = textura(lona, { cor: true, repete: 1 }); const pL = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 3.9), new THREE.MeshStandardMaterial({ map: tL, roughness: .8 })); pL.rotation.x = -Math.PI / 2; pL.position.y = .516; pL.receiveShadow = true; es.add(pL);
    for (const s of [-1, 1]) {
      es.add(malha(bloco(.22, 4.1, .1, { raio: .08, quina: .03, deitado: true }), mat.laranja, s * .8, .54, 0));
      const h = malha(new THREE.CylinderGeometry(.075, .075, 2.7, 20), mat.metal, s * .86, 1.75, -1.72); h.rotation.x = -.14; es.add(h);
      const c = malha(new THREE.CapsuleGeometry(.085, 1.25, 8, 20), mat.grafite, s * .86, 2.35, -1.1); c.rotation.x = Math.PI / 2 - .1; es.add(c);
    }
    const p = malha(bloco(1.95, .95, .14, { raio: .14, quina: .04 }), mat.ceramica, 0, 3.15, -1.95); p.rotation.x = -.35; es.add(p);
    const vis = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .6), mat.brasa); vis.position.z = .075; vis.scale.set(.001, .1, 1); p.add(vis);
    return ({ t }) => {
      tvs.forEach(({ m, d }) => { m.uniforms.t.value = t; m.uniforms.on.value = janela(t, .5 + d * 1.6, .95 + d * 1.6, 5.1 + d * .3, 5.7 + d * .3); });
      tL.offset.y = t / CICLO * 8; vis.scale.x = Math.max(.001, janela(t, .5, 4, 5.2, 5.9));
      const v = Math.sin(t / CICLO * TAU);
      camera.position.set(-4.6 + v * .5, 2.1, 14.4); camera.lookAt(.35, .75, 0);
    };
  },

  // Refresh: a grade antiga vira, peça a peça, e o alcance se abre em ondas.
  "refresh-de-marca": ({ cena, camera, mat }) => {
    const cols = 9, lins = 7, pecas = [], r = sorteio(8);
    const arte = (k) => textura(tela(256, 256, (c, l) => {
      const P = ["#ee430a", "#d9c9a4", "#17697a", "#f4f2ee", "#161618"], f = P[k % 5], b = P[(k * 2 + 1) % 5], a = P[(k * 3 + 3) % 5];
      c.fillStyle = f; c.fillRect(0, 0, l, l); c.fillStyle = b === f ? "#161618" : b;
      const q = k % 6;
      if (q === 0) { c.beginPath(); c.arc(l * .62, l * .62, l * .3, 0, 7); c.fill(); }
      if (q === 1) { c.beginPath(); c.arc(l, 0, l * .72, 0, 7); c.fill(); }
      if (q === 2) c.fillRect(l * .5, 0, l * .5, l);
      if (q === 3) { for (let i = 0; i < 5; i++) c.fillRect(l * (.12 + i * .16), l * (.8 - i * .13), l * .1, l * (.1 + i * .13)); }
      if (q === 4) { c.beginPath(); c.moveTo(0, l); c.lineTo(l, l * .3); c.lineTo(l, l); c.fill(); }
      if (q === 5) { c.beginPath(); c.arc(l * .5, l * .42, l * .16, 0, 7); c.fill(); c.beginPath(); c.arc(l * .5, l * 1.02, l * .36, 0, 7); c.fill(); }
      c.fillStyle = a === f ? "#f4f2ee" : a; c.fillRect(l * .08, l * .08, l * (.2 + (k % 3) * .12), l * .05); c.fillRect(l * .08, l * .16, l * .16, l * .03);
    }), { cor: true });
    const velha = textura(tela(256, 256, (c, l) => { c.fillStyle = "#4a4641"; c.fillRect(0, 0, l, l); c.fillStyle = "#69645d"; c.fillRect(l * .14, l * .14, l * .72, l * .44); c.fillStyle = "#37342f"; c.fillRect(l * .14, l * .66, l * .72, l * .05); c.fillRect(l * .14, l * .76, l * .5, l * .05); }), { cor: true });
    const mV = new THREE.MeshStandardMaterial({ map: velha, roughness: .9 }), artes = Array.from({ length: 30 }, (_, k) => new THREE.MeshPhysicalMaterial({ map: arte(k), roughness: .7, clearcoat: .25, clearcoatRoughness: .5, envMapIntensity: .6 }));
    const gP = bloco(1.62, 1.62, .16, { raio: .1, quina: .035 }), gFace = new THREE.PlaneGeometry(1.5, 1.5);
    const grade = new THREE.Group(); cena.add(grade);
    grade.add(malha(bloco(30, 22, .4, { raio: .2 }), mat.grafite, 0, 0, -1.15));
    for (let i = 0; i < cols * lins; i++) {
      const x = (i % cols - 4) * 1.86, y = (Math.floor(i / cols) - 3) * 1.86, g = new THREE.Group(); g.position.set(x, y, 0);
      g.add(malha(gP, mat.ceramica));
      const a = new THREE.Mesh(gFace, mV); a.position.z = .084; const b = new THREE.Mesh(gFace, artes[Math.floor(r() * 30)]); b.position.z = -.084; b.rotation.y = Math.PI; a.receiveShadow = b.receiveShadow = true;
      g.add(a, b); grade.add(g); pecas.push({ g, d: Math.hypot(x - .4, y + .4) / 8.5 });
    }
    const ondas = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .02, 10, 120), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff7a35").multiplyScalar(1.6), transparent: true })); m.position.set(.4, -.4, 1.1); grade.add(m); return { m, k }; });
    return ({ t }) => {
      pecas.forEach(({ g, d }) => {
        const k = encaixa((t - .5 - d * 1.9) / .8), v = encaixa((t - 4.7 - d * .5) / .7);
        const giro = (t < 4.6 ? k : 1 + v) * Math.PI; g.rotation.y = giro; g.position.z = Math.abs(Math.sin(giro)) * 1.1;
      });
      ondas.forEach(({ m, k }) => { const u = limitar((t - .4 - k * .55) / 2.4); m.scale.setScalar(.2 + u * 9.5); m.material.opacity = (1 - u) * suave(u * 12); });
      const v = Math.sin(t / CICLO * TAU); grade.rotation.set(-.62, .42 + v * .05, .2);
      camera.position.set(0, .3, 15.6); camera.lookAt(.2, .2, 0);
    };
  },

  // Três caminhos, três níveis de risco: três trilhos com freio e limite, e as três esferas chegam.
  "mcdonalds-grammys": ({ cena, camera, mat }) => {
    piso(cena, mat, -2.4);
    const cores = [mat.petroleo, mat.areia, mat.laranja], pistas = [];
    [0, 1, 2].forEach((k) => {
      const z = (k - 1) * 2.5, alt = .7 + k * 1.0, p = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40; p.push(new THREE.Vector3(-6.4 + u * 12.4, -1.35 + (1 - u) * 2.6 + Math.sin(u * TAU * (1 + k * .5)) * alt * .38 * Math.sin(u * Math.PI), z + Math.sin(u * Math.PI * (1 + k)) * .22 * (k + .3))); }
      const curva = new THREE.CatmullRomCurve3(p);
      for (const s of [-1, 1]) {
        const c2 = new THREE.CatmullRomCurve3(p.map((v) => v.clone().add(new THREE.Vector3(0, 0, s * .24))));
        cena.add(malha(new THREE.TubeGeometry(c2, 160, .06, 12), k === 2 ? mat.cobre : mat.metal));
      }
      for (let i = 1; i < 10; i++) { const v = curva.getPointAt(i / 10), h = v.y + 2.35; cena.add(malha(bloco(.12, .6, .1, { raio: .03, quina: .02, deitado: true }), mat.metalEscuro, v.x, v.y - .07, v.z)); if (i % 3 === 0) cena.add(malha(new THREE.CylinderGeometry(.07, .1, h, 18), mat.metalEscuro, v.x, v.y - h / 2 - .1, v.z)); }
      // Limite de cada caminho: pórtico com luz, mais alto quanto maior o risco.
      const v = curva.getPointAt(.6), g = new THREE.Group(); g.position.copy(v); cena.add(g);
      for (const s of [-1, 1]) g.add(malha(bloco(.24, .24, 1.5 + k * .35, { raio: .05, quina: .03, deitado: true }), mat.ceramica, 0, .3 + k * .1, s * .62));
      g.add(malha(bloco(.34, 1.62, .26, { raio: .07, quina: .04, deitado: true }), cores[k], 0, 1.1 + k * .28, 0));
      const lz = malha(bloco(.05, 1.2, .07, { raio: .02, quina: .01, deitado: true }), mat.brasa.clone(), .18, 1.1 + k * .28, 0, { sombra: false }); g.add(lz);
      const fim = curva.getPointAt(1); cena.add(malha(bloco(1.7, 1.7, .5, { raio: .2, quina: .06, deitado: true }), mat.ceramica, fim.x + .75, fim.y - .35, fim.z));
      const anel = malha(new THREE.TorusGeometry(.52, .07, 14, 60), cores[k], fim.x + .75, fim.y - .06, fim.z); anel.rotation.x = Math.PI / 2; cena.add(anel);
      const b = malha(new THREE.SphereGeometry(.34, 48, 32), cores[k]); const faixa = new THREE.Mesh(new THREE.TorusGeometry(.342, .018, 8, 60), mat.metal); b.add(faixa); cena.add(b);
      const h = halo("#ff6a2a", 3, 0); h.position.set(fim.x + .75, fim.y + .4, fim.z); cena.add(h);
      pistas.push({ curva, b, lz, h, fim, k });
    });
    return ({ t }) => {
      pistas.forEach(({ curva, b, lz, h, fim, k }) => {
        const u = limitar((t - .35 - k * .35) / 2.7), a = u < .52 ? u * 1.12 : mistura(.5824, 1, Math.pow((u - .52) / .48, 1.5)), v = curva.getPointAt(limitar(a));
        const c = suave((t - 3.1 - k * .35) / .35), s = suave((t - 5.2) / .7), desc = suave((t - .0) / .35);
        b.position.set(mistura(v.x, fim.x + .75, c), v.y + .33 + Math.sin(c * Math.PI) * .4 - c * .05 - s * 1.2 + (1 - desc) * 3, v.z); b.scale.setScalar(Math.max(.001, 1 - s)); b.rotation.z = -a * 34; b.rotation.y = .5;
        lz.material.color.set(a > .58 ? "#ff7a35" : "#3a1509").multiplyScalar(a > .58 && s < .5 ? 2 : 1);
        h.material.opacity = janela(t, 3.3 + k * .35, 3.7 + k * .35, 5.1, 5.8) * .6;
      });
      const v = Math.sin(t / CICLO * TAU); camera.position.set(6.2 + v * .5, 6.6, 13.4); camera.lookAt(1.15, -.75, 0);
    };
  },

  // A campanha estava no idioma errado: o painel de aletas troca a língua antes da hora.
  "campanha-internacional": ({ cena, camera, mat }) => {
    piso(cena, mat, -2.7);
    const L = 1.5, A = 2.2, frases = [["NO AR ", "HOJE  "], ["ON AIR", "TODAY "]], celulas = [];
    const glifo = new Map(), letra = (ch, parte) => {
      const id = ch + parte; if (glifo.has(id)) return glifo.get(id);
      const t = textura(tela(256, 192, (c, l, a) => { c.fillStyle = "#1b1b1e"; c.fillRect(0, 0, l, a); const g = c.createLinearGradient(0, 0, 0, a); g.addColorStop(0, parte ? "rgb(0 0 0 / .5)" : "rgb(255 255 255 / .07)"); g.addColorStop(1, "rgb(0 0 0 / 0)"); c.fillStyle = g; c.fillRect(0, 0, l, a); c.fillStyle = "#f4f2ee"; c.font = '700 300px "Mona Sans", Arial'; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(ch, l / 2, parte ? 107 : 107 + a); }), { cor: true });
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: .62, metalness: .1 }); glifo.set(id, m); return m;
    };
    const quadro = new THREE.Group(); quadro.position.y = .5; cena.add(quadro);
    for (const s of [-1, 1]) quadro.add(malha(bloco(.5, .5, 2, { raio: .08, quina: .04, deitado: true }), mat.metalEscuro, s * 3.4, -3.4, -.6), malha(bloco(1.5, 2.2, .16, { raio: .12, quina: .04, deitado: true }), mat.metalEscuro, s * 3.4, -3.12, -.6));
    quadro.add(malha(bloco(L * 6 + 1.5, A * 2 + 1.7, .8, { raio: .34, quina: .1 }), mat.ceramica, 0, 0, -.55), malha(bloco(L * 6 + 1.7, A * 2 + 1.9, .2, { raio: .4, quina: .05 }), mat.metalEscuro, 0, 0, -.85));
    const gFolha = new THREE.PlaneGeometry(L * .92, A * .47), gCorpo = bloco(L * .95, A * .485, .05, { raio: .07, quina: .015, passos: 1 });
    for (let lin = 0; lin < 2; lin++) for (let col = 0; col < 6; col++) {
      const g = new THREE.Group(); g.position.set((col - 2.5) * L, (0.5 - lin) * (A + .16), 0); quadro.add(g);
      g.add(malha(bloco(L * .98, A * 1.02, .1, { raio: .1, quina: .02 }), mat.grafite, 0, 0, -.1));
      const folha = (parte) => { const s = new THREE.Group(); const c = malha(gCorpo, mat.metalEscuro, 0, parte ? -A * .25 : A * .25, 0); const f = new THREE.Mesh(gFolha, letra(" ", parte)); f.position.set(0, parte ? -A * .25 : A * .25, .027); f.receiveShadow = true; s.add(c, f); s.userData = { f }; g.add(s); return s; };
      const cima = folha(0), baixo = folha(1), gira = folha(0), verso = new THREE.Mesh(gFolha, letra(" ", 1)); verso.position.set(0, A * .25, -.027); verso.rotation.x = Math.PI; gira.add(verso);
      for (const s of [-1, 1]) g.add(malha(new THREE.CylinderGeometry(.06, .06, .1, 16).rotateZ(Math.PI / 2), mat.cobre, s * L * .49, 0, .04));
      celulas.push({ cima, baixo, gira, verso, a: frases[0][lin][col], b: frases[1][lin][col], at: 1 + col * .16 + lin * .3 });
    }
    const alfa = "ABCDEFGHIJKLMNOPRSTUVY", troca = (cel, t0, t, de, para) => {
      const V = 7, u = (t - t0) / .13; const n = Math.floor(u), f = u - n; const na = (k) => k <= 0 ? de : k >= V ? para : alfa[(k * 7 + de.charCodeAt(0) * 3) % alfa.length];
      const igual = de === para; const A0 = igual || u < 0 ? de : na(n), B0 = igual || u < 0 ? de : na(n + 1), w = igual || u < 0 || n >= V ? 0 : f;
      cel.cima.userData.f.material = letra(B0, 0); cel.baixo.userData.f.material = letra(A0, 1); cel.gira.userData.f.material = letra(A0, 0); cel.verso.material = letra(B0, 1); cel.gira.rotation.x = w * w * Math.PI; cel.gira.position.z = .03 + w * .02;
    };
    const l1 = malha(new THREE.SphereGeometry(.17, 24, 16), new THREE.MeshBasicMaterial({ color: "#3a0f05" }), L * 3 + .28, A + .42, -.12, { sombra: false }), hl = halo("#ff5a1f", 2.4, 0); hl.position.copy(l1.position); quadro.add(l1, hl);
    const luz = new THREE.SpotLight("#ffd9b0", 260, 24, .6, .7, 1.7); luz.position.set(-3, 7, 9); luz.target = quadro; cena.add(luz);
    return ({ t }) => {
      celulas.forEach((c) => t < 4.2 ? troca(c, c.at, t, c.a, c.b) : troca(c, 4.3 + (c.at - 1) * .45, t, c.b, c.a));
      const on = janela(t, 2.9, 3.1, 4.2, 4.4); l1.material.color.set("#ff5a1f").multiplyScalar(.15 + on * 2); hl.material.opacity = on * .9;
      const v = Math.sin(t / CICLO * TAU); camera.position.set(-5 + v * .45, 1.7, 13.6); camera.lookAt(.1, .1, 0);
    };
  },

  // Um prêmio, dez convidados: a luz entra no prisma e chega a cada pessoa.
  "premio-prisma": ({ cena, camera, mat }) => {
    piso(cena, mat, -1.6);
    const f = new THREE.Shape(); f.moveTo(-1.5, -1.3); f.lineTo(1.5, -1.3); f.lineTo(0, 1.35); f.closePath();
    const gPr = new THREE.ExtrudeGeometry(f, { depth: 2.2, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }); gPr.translate(0, 0, -1.1);
    const vidro = new THREE.MeshPhysicalMaterial({ color: "#eef8ff", roughness: .03, transmission: 1, thickness: .5, ior: 1.45, dispersion: 5, envMapIntensity: 2.6, iridescence: .7, iridescenceIOR: 1.6, specularIntensity: 1, clearcoat: 1 });
    const pr = malha(gPr, vidro, -2.6, .1, 0); cena.add(pr, malha(bloco(4, 3.2, .3, { raio: .3, quina: .07, deitado: true }), mat.ceramica, -2.6, -1.42, 0), malha(bloco(4.16, 3.36, .06, { raio: .34, quina: .02, deitado: true }), mat.cobre, -2.6, -1.52, 0));
    const feixe = (cor, larg) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, larg).translate(.5, 0, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { cor: { value: new THREE.Color(cor) }, k: { value: 0 }, t: { value: 0 } }, vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 vUv; uniform vec3 cor; uniform float k, t; void main() { float b = pow(1. - abs(vUv.y * 2. - 1.), 2.2); float p = .75 + .25 * sin(vUv.x * 26. - t * 6.2832 * 2.); gl_FragColor = vec4(cor * b * p * step(vUv.x, k), b * step(vUv.x, k)); }" })); m.rotation.x = -.5; return m; };
    const entra = new THREE.Group(); const e1 = feixe("#fff2df", .34); e1.scale.x = 8; entra.add(e1); entra.position.set(-10.9, .55, .2); entra.rotation.z = -.045; cena.add(entra);
    const cores = ["#ff2a12", "#ff4a14", "#ff6f1e", "#ff9838", "#ffc46a", "#e9dcae", "#9fd8cf", "#5cc2cd", "#2f95b4", "#2a68a0"], gente = [];
    const gC = new THREE.CapsuleGeometry(.24, .52, 10, 28), gH = new THREE.SphereGeometry(.22, 32, 24);
    cores.forEach((c, i) => {
      const a = (i - 4.5) / 9 * 1.24, x = 1.35 + Math.cos(a) * 3.9, z = Math.sin(a) * 5.4 + .2, g = new THREE.Group(); g.position.set(x, -1.6, z); cena.add(g);
      const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#2a2826"), roughness: .45, clearcoat: .7, emissive: c, emissiveIntensity: 0, normalMap: mat.ceramica.normalMap, normalScale: new THREE.Vector2(.3, .3) });
      g.add(malha(new THREE.CylinderGeometry(.46, .5, .16, 48), mat.metalEscuro, 0, .08, 0), malha(gC, m, 0, .68, 0), malha(gH, m, 0, 1.4, 0));
      const o = new THREE.Vector3(-1.75, .15, .1), d = new THREE.Vector3(x, -.55, z).sub(o), b = feixe(c, .3), s = new THREE.Group(); b.scale.x = d.length(); s.add(b); s.position.copy(o); s.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize()); cena.add(s);
      const h = halo(c, 2.2, 0); h.position.set(x - .1, -.7, z + .1); cena.add(h); gente.push({ m, b, h, i, g });
    });
    return ({ t }) => {
      const fim = 1 - suave((t - 5.2) / .7);
      e1.material.uniforms.k.value = limitar((t - .3) / .6) * (fim > .02 ? 1 : 0); e1.material.uniforms.t.value = t / CICLO * 6;
      e1.material.uniforms.cor.value.set("#fff2df").multiplyScalar(1.4 * fim);
      gente.forEach(({ m, b, h, i, g }) => { const k = limitar((t - 1.05 - i * .12) / .55); b.material.uniforms.k.value = k; b.material.uniforms.t.value = t / CICLO * 6; b.material.uniforms.cor.value.set(cores[i]).multiplyScalar(1.5 * fim); const on = suave((k - .8) * 5) * fim; m.color.set("#2a2826").lerp(new THREE.Color(cores[i]), on); m.emissiveIntensity = on * .22; h.material.opacity = on * .35; g.position.y = -1.6 + Math.sin(limitar((k - .85) * 6.6) * Math.PI) * .22; });
      pr.rotation.y = .28 + Math.sin(t / CICLO * TAU) * .08;
      camera.position.set(-1.4 + Math.sin(t / CICLO * TAU) * .4, 7.2, 12.2); camera.lookAt(.35, -.55, .3);
    };
  },
};

const FUNDOS = {
  "smart-fit": { angulo: .2, inicio: .9, largura: 1.4, forca: .5 },
  "refresh-de-marca": { angulo: .6, inicio: .2, largura: 1, forca: .5 },
  "mcdonalds-grammys": { angulo: 1.35, inicio: .42, largura: .85, curva: .5, forca: .7 },
  "campanha-internacional": { angulo: 1.3, inicio: .36, largura: .8, curva: .6, forca: .62 },
  "premio-prisma": { angulo: 1.5, inicio: .62, largura: 1.2, curva: .4, forca: .5 },
};
const nome = new URLSearchParams(location.search).get("case");
palco(document.querySelector("[data-cena]"), async (p) => { luzes(p.cena, { sombra: 24 }); return CENAS[nome](p); },
  { campo: 34, densidade: 1, ciclo: CICLO, exposicao: 1.05, fundo: fundoTermico({ ...FUNDOS[nome], grao: 0 }) });
