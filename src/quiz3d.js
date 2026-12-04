/* Quiz de Cápsulas · cena 3D (three.js). Um diorama redondo onde o café vai sendo feito
   a cada resposta: da plantação ao gole, ou só do preparo em casa, conforme o modo. */
import * as THREE from "./vendor/three.module.min.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const TAU = Math.PI * 2;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function mat(color, o = {}) {
  return new THREE.MeshPhysicalMaterial(Object.assign({ color, roughness: 0.55, metalness: 0, clearcoat: 0.2, clearcoatRoughness: 0.4 }, o));
}
function softDot() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.4, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function starTex() {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
  g.translate(32, 32); g.fillStyle = "#fff";
  g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 6 : 30, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- peças do diorama ---------- */
function capsuleGeo() {
  const p = [[0, 0], [0.14, 0], [0.24, 0.035], [0.29, 0.1], [0.3, 0.14], [0.33, 0.42], [0.335, 0.44], [0.41, 0.455], [0.415, 0.48], [0.405, 0.5], [0, 0.5]];
  const g = new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 64); g.computeVertexNormals(); return g;
}
function makeCapsule(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(capsuleGeo(), mat(color, { metalness: 1, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08 }));
  body.castShadow = true; g.add(body);
  for (let i = 0; i < 6; i++) { // frisos do corpo
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.305 + i * 0.0047, 0.006, 6, 64), body.material);
    r.rotation.x = Math.PI / 2; r.position.y = 0.17 + i * 0.045; g.add(r);
  }
  const lid = new THREE.Mesh(new THREE.CircleGeometry(0.4, 64), mat("#E4E6EB", { metalness: 1, roughness: 0.36 }));
  lid.rotation.x = -Math.PI / 2; lid.position.y = 0.502; g.add(lid);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 48), mat("#FFFFFF", { metalness: 1, roughness: 0.2 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.504; g.add(ring);
  g.userData = { body, lid, ring };
  return g;
}
function cupGeo() {
  const p = [[0, 0.02], [0.28, 0.02], [0.32, 0.05], [0.4, 0.3], [0.46, 0.62], [0.47, 0.66], [0.43, 0.66], [0.42, 0.62], [0.36, 0.3], [0.28, 0.09], [0, 0.09]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 64);
}

export function createStage(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight("#fff4e6", "#c9b8a6", 0.55));
  const sun = new THREE.DirectionalLight("#fff1dd", 2.1); sun.position.set(4, 8, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 }); sun.shadow.bias = -0.0005; sun.shadow.radius = 4;
  scene.add(sun);
  const warm = new THREE.PointLight("#ffb35c", 0, 12); warm.position.set(-2.5, 4.5, 2.5); scene.add(warm);

  const DOT = softDot(), STAR = starTex();
  const world = new THREE.Group(); scene.add(world);

  /* plataforma */
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.9, 0.5, 96), mat("#F4EFE7", { roughness: 0.7 }));
  base.position.y = -0.25; base.receiveShadow = true; world.add(base);
  const top = new THREE.Mesh(new THREE.CircleGeometry(2.72, 96), mat("#EDE4D6", { roughness: 0.85, clearcoat: 0 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.002; top.receiveShadow = true; world.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.77, 0.035, 12, 128), mat("#2E6BFF", { metalness: 0.6, roughness: 0.3 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = -0.02; world.add(rim);
  const WORLDS = { farm: "#D9CFAE", factory: "#D8D9DE", store: "#F3D9E5", home: "#E9D8C1", result: "#F1E7DA" };

  /* ---------- props: cada um tem parâmetros que deslizam suavemente até o alvo ---------- */
  const props = {};
  function prop(name, group, params, apply, rates = {}) {
    group.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });
    world.add(group);
    const p = Object.assign({ vis: 0, x: 0, z: 0, y: 0, ry: 0, s: 1 }, params);
    props[name] = { group, p, t: Object.assign({}, p), d: Object.assign({}, p), v: 0, apply, rates };
    group.visible = false;
  }

  /* terra e planta */
  {
    const g = new THREE.Group();
    const soil = new THREE.Mesh(new THREE.SphereGeometry(1.15, 48, 16, 0, TAU, 0, Math.PI / 2), mat("#5A3A24", { roughness: 1, clearcoat: 0 }));
    soil.scale.y = 0.32; g.add(soil);
    const pebbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), mat("#3D271A", { roughness: 1 }), 40);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, r = 0.3 + Math.random() * 0.8; m.makeTranslation(Math.cos(a) * r, 0.32 * Math.sqrt(Math.max(0, 1 - (r / 1.15) ** 2)) * 1.15 - 0.02, Math.sin(a) * r); pebbles.setMatrixAt(i, m); }
    g.add(pebbles);
    prop("soil", g, {}, () => {});
  }
  {
    const g = new THREE.Group(), leafM = mat("#3E7B3A", { roughness: 0.45, clearcoat: 0.6 }), stemM = mat("#5C7A3A", { roughness: 0.6 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 1, 12), stemM); stem.position.y = 0.5; const stemG = new THREE.Group(); stemG.add(stem); g.add(stemG);
    const leaves = [], cherries = [], flowers = [];
    const cherryM = mat("#6AA84F", { roughness: 0.25, clearcoat: 1 }), flowerM = mat("#FFFDF7", { roughness: 0.5 });
    for (let i = 0; i < 10; i++) {
      const yN = 0.12 + i * 0.085, side = i % 2 ? 1 : -1, a = i * 2.39;
      const lf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), leafM); lf.scale.set(0.42, 0.035, 0.16);
      const pivot = new THREE.Group(); pivot.rotation.y = a; lf.position.x = 0.4; lf.rotation.z = side * 0.25; pivot.add(lf);
      g.add(pivot); leaves.push({ pivot, yN, i });
      const cl = new THREE.Group(); cl.rotation.y = a + 0.4;
      for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), cherryM); c.position.set(0.12 + (k % 3) * 0.05, (k > 2 ? -0.06 : 0) , (k - 2) * 0.045); cl.add(c); }
      g.add(cl); cherries.push({ cl, yN });
      const fl = new THREE.Group(); fl.rotation.y = a - 0.5;
      for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flowerM); f.position.set(0.12 + k * 0.03, 0.02, (k - 1.5) * 0.04); fl.add(f); }
      g.add(fl); flowers.push({ fl, yN });
    }
    const green = new THREE.Color("#6AA84F"), red = new THREE.Color("#B3261E");
    prop("plant", g, { g: 0, flower: 0, cherry: 0, ripe: 0 }, (p) => {
      const H = 0.15 + 2.5 * p.g;
      stemG.scale.set(1, H, 1);
      leaves.forEach(L => { const s = sm(L.i / 10 - 0.05, L.i / 10 + 0.12, p.g); L.pivot.position.y = L.yN * H; L.pivot.scale.setScalar(s * (0.6 + 0.5 * (1 - L.yN))); });
      cherries.forEach(C => { C.cl.position.y = C.yN * H; C.cl.scale.setScalar(p.cherry * (C.yN > 0.15 && C.yN < 0.85 ? 1 : 0)); });
      flowers.forEach(F => { F.fl.position.y = F.yN * H + 0.03; F.fl.scale.setScalar(p.flower * (F.yN > 0.15 && F.yN < 0.9 ? 1 : 0)); });
      cherryM.color.lerpColors(green, red, p.ripe);
    }, { ripe: 1.1, g: 2.2 });
  }
  /* cesto da colheita */
  {
    const g = new THREE.Group();
    const pts = [[0, 0.02], [0.45, 0.02], [0.62, 0.2], [0.7, 0.5], [0.66, 0.5], [0.58, 0.22], [0.44, 0.08], [0, 0.08]];
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40), mat("#B98B4E", { roughness: 0.9, clearcoat: 0 })));
    for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.5 + i * 0.05, 0.018, 6, 48), mat("#9A6F3A", { roughness: 1 })); r.rotation.x = Math.PI / 2; r.position.y = 0.12 + i * 0.1; g.add(r); }
    const fill = new THREE.Group(), cm = mat("#B3261E", { roughness: 0.25, clearcoat: 1 });
    for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), cm); const a = Math.random() * TAU, r = Math.random() * 0.48; c.position.set(Math.cos(a) * r, 0.1 + Math.random() * 0.3, Math.sin(a) * r); fill.add(c); }
    g.add(fill);
    prop("basket", g, { fill: 0 }, (p) => { fill.scale.setScalar(Math.max(0.001, p.fill)); fill.position.y = (1 - p.fill) * 0.4; });
  }
  /* bandeja de secagem e grãos (os mesmos grãos torram depois) */
  const beanGeo = new THREE.SphereGeometry(0.06, 12, 8); beanGeo.scale(1, 0.62, 0.78);
  const beanM = mat("#B7B07A", { roughness: 0.5, clearcoat: 0.5 });
  const RAW = new THREE.Color("#B7B07A"), ROAST = new THREE.Color("#3E2414");
  {
    const g = new THREE.Group();
    const tray = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.5), mat("#A77B4E", { roughness: 0.8 })); tray.position.y = 0.04; g.add(tray);
    [[-1.15, 0], [1.15, 0]].forEach(([x]) => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 1.5), tray.material); e.position.set(x, 0.1, 0); g.add(e); });
    const beans = new THREE.InstancedMesh(beanGeo, beanM, 140), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 140; i++) { e.set(Math.random() * 0.4, Math.random() * TAU, Math.random() * 0.4); q.setFromEuler(e); m.compose(new THREE.Vector3((Math.random() - 0.5) * 2.1, 0.12, (Math.random() - 0.5) * 1.35), q, new THREE.Vector3(1, 1, 1)); beans.setMatrixAt(i, m); }
    g.add(beans);
    prop("tray", g, {}, () => {});
  }
  /* sacas */
  {
    const g = new THREE.Group(), sackM = mat("#C2A26D", { roughness: 1, clearcoat: 0 }), band = mat("#2E6BFF", { roughness: 0.8 });
    const pts = [[0, 0], [0.42, 0.02], [0.5, 0.25], [0.5, 0.7], [0.44, 0.92], [0.22, 1.02], [0.12, 1.1], [0.16, 1.16], [0, 1.16]];
    const geo = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 32);
    [[-1, 0, 0.2], [0, -0.3, -0.1], [1, 0.1, 0.25]].forEach(([x, z, r]) => {
      const s = new THREE.Group(); const b = new THREE.Mesh(geo, sackM); s.add(b);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.12, 32, 1, true), band); st.position.y = 0.5; s.add(st);
      s.position.set(x, 0, z); s.rotation.y = r; g.add(s);
    });
    prop("sacks", g, {}, () => {});
  }
  /* caminhão */
  {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
    const cab = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.3, 6, 16), mat("#FF8A4C", { clearcoat: 1, roughness: 0.3 })); cab.rotation.z = Math.PI / 2; cab.scale.set(1.25, 1, 1.25); cab.position.set(0.95, 0.62, 0); body.add(cab);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.6), mat("#1C2430", { metalness: 0.6, roughness: 0.1 })); win.position.set(1.42, 0.75, 0); body.add(win);
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 1.0), mat("#F6F1E8", { roughness: 0.5 })); cargo.position.set(-0.25, 0.8, 0); body.add(cargo);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 1.02), mat("#2E6BFF")); stripe.position.set(-0.25, 0.62, 0); body.add(stripe);
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.9), mat("#2B2B2E", { metalness: 0.4 })); chassis.position.set(0.1, 0.3, 0); body.add(chassis);
    const wheels = [];
    [[-0.7, 0.48], [-0.7, -0.48], [0.95, 0.48], [0.95, -0.48]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 24), mat("#1A1A1C", { roughness: 0.8 })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.24, z); body.add(w); wheels.push(w); });
    prop("truck", g, { drive: 0 }, (p, dt, time) => {
      body.position.x = -1.3 + p.drive * 2.2; const mv = Math.abs(p.drive - (body.userData.last || 0)); body.userData.last = p.drive;
      wheels.forEach(w => { w.rotation.y -= mv * 9; });
      body.position.y = Math.abs(Math.sin(time * 18)) * 0.02 * (mv > 0.0004 ? 1 : 0);
    }, { drive: 0.55 });
  }
  /* torrador */
  {
    const g = new THREE.Group(), steel = mat("#3A3D44", { metalness: 0.9, roughness: 0.3 }), copper = mat("#C9783A", { metalness: 1, roughness: 0.3 });
    const legs = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.9), steel); legs.position.set(-0.3, 0.25, 0); g.add(legs);
    const drum = new THREE.Group(); drum.position.set(-0.3, 1.05, 0); g.add(drum);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 40), copper); d.rotation.z = Math.PI / 2; drum.add(d);
    for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 8, 40), steel); r.rotation.y = Math.PI / 2; r.position.x = -0.5 + i * 0.5; drum.add(r); }
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), mat("#FFE2B8", { emissive: "#FF8A2A", emissiveIntensity: 0.5, roughness: 0.2 })); glass.position.set(0.36, 1.05, 0); glass.rotation.y = Math.PI / 2; g.add(glass);
    const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.12, 0.45, 24), steel); hopper.position.set(-0.3, 1.8, 0); g.add(hopper);
    const coolTray = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 40), steel); coolTray.position.set(1.15, 0.06, 0.2); g.add(coolTray);
    const beans = new THREE.InstancedMesh(beanGeo, beanM, 70), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 70; i++) { const a = Math.random() * TAU, r = Math.random() * 0.62; e.set(Math.random(), Math.random() * TAU, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(1.15 + Math.cos(a) * r, 0.16, 0.2 + Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1)); beans.setMatrixAt(i, m); }
    g.add(beans);
    prop("roaster", g, {}, (p, dt) => { drum.rotation.x += dt * 1.6; glass.material.emissiveIntensity = 0.35 + 0.25 * Math.sin(performance.now() / 300); });
  }
  /* moedor e pó */
  {
    const g = new THREE.Group(), steel = mat("#E6E7EA", { metalness: 0.9, roughness: 0.25 }), dark = mat("#202024", { roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.9, 32), dark); body.position.set(-0.6, 0.45, 0); g.add(body);
    const hop = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.2, 0.7, 32, 1, true), mat("#CFE3F2", { transparent: true, opacity: 0.45, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide })); hop.position.set(-0.6, 1.25, 0); g.add(hop);
    const bean = new THREE.InstancedMesh(beanGeo, mat("#3E2414", { roughness: 0.4, clearcoat: 0.6 }), 40), m = new THREE.Matrix4();
    for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, r = Math.random() * 0.25, y = 1.02 + Math.random() * 0.25; m.makeTranslation(-0.6 + Math.cos(a) * r, y, Math.sin(a) * r); bean.setMatrixAt(i, m); }
    g.add(bean);
    const spout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.3), steel); spout.position.set(-0.6, 0.55, 0.45); g.add(spout);
    const pile = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.45, 40), mat("#3B2416", { roughness: 1, clearcoat: 0 })); pile.position.set(0.7, 0.22, 0.2); g.add(pile);
    prop("grinder", g, { grounds: 0 }, (p) => { pile.scale.set(0.3 + 0.7 * p.grounds, Math.max(0.01, p.grounds), 0.3 + 0.7 * p.grounds); pile.position.y = 0.22 * p.grounds; }, { grounds: 1.2 });
  }
  /* cápsulas (fila de 5): enchem, recebem lacre e uma delas é a escolhida */
  const CAPS = ["#C8A24A", "#7A1E2C", "#1E1E22", "#B5643A", "#3F6B4A"];
  const capsules = CAPS.map(c => makeCapsule(c));
  const NEUTRAL = new THREE.Color("#D9B97A");
  {
    const g = new THREE.Group();
    capsules.forEach((c, i) => { g.add(c); c.userData.base = new THREE.Vector3((i - 2) * 0.95, 0, (i % 2) * 0.25); c.position.copy(c.userData.base); });
    const hero = capsules[2];
    prop("caps", g, { seal: 0, pick: 0, inbox: 0, inmach: 0, hero: 0, ty: 0 }, (p, dt, time) => {
      capsules.forEach((c, i) => {
        const isHero = i === 2, b = c.userData.base;
        let x = b.x, y = 0, z = b.z, s = 1;
        if (p.inbox > 0) { x = b.x * (1 - p.inbox * 0.7); z = b.z * (1 - p.inbox); y = p.inbox * 0.3; s = 1 - p.inbox * 0.35; }
        if (isHero) {
          y += p.pick * 1.1 + Math.sin(time * 2) * 0.05 * p.pick;
          c.rotation.y += dt * (0.4 + 2.4 * p.pick + 1.2 * p.hero);
          x = THREE.MathUtils.lerp(x, 0, Math.max(p.inmach, p.hero)); z = THREE.MathUtils.lerp(z, -0.1, p.inmach) ; y = THREE.MathUtils.lerp(y, 2.05, p.inmach);
          y = THREE.MathUtils.lerp(y, 0.95, p.hero); s = THREE.MathUtils.lerp(s, 1, p.inmach) * (1 - 0.65 * p.inmach * sm(0.6, 1, p.inmach)) * (1 + 1.6 * p.hero);
        } else {
          s *= (1 - Math.max(p.inmach, p.hero));
        }
        c.position.set(x, y + p.ty, z); c.scale.setScalar(Math.max(0.001, s));
        c.userData.lid.visible = c.userData.ring.visible = p.seal > 0.02;
        c.userData.lid.scale.setScalar(Math.max(0.001, p.seal)); c.userData.ring.scale.setScalar(Math.max(0.001, p.seal));
      });
    }, { pick: 2.4, inmach: 1.8, hero: 2 });
    props.caps.heroCap = hero;
  }
  /* caixa de cápsulas */
  {
    const g = new THREE.Group(), boxM = mat("#2A2A31", { roughness: 0.35, clearcoat: 0.8 }), acc = mat("#DDF25B", { roughness: 0.4 });
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 1.15), boxM); bottom.position.y = 0.31; g.add(bottom);
    const band = new THREE.Mesh(new THREE.BoxGeometry(2.21, 0.1, 1.16), acc); band.position.y = 0.42; g.add(band);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.62, -0.575); g.add(hinge);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.08, 1.18), boxM); lid.position.set(0, 0.04, 0.59); hinge.add(lid);
    const star = new THREE.Mesh(new THREE.CircleGeometry(0.16, 5), acc); star.rotation.x = -Math.PI / 2; star.position.set(0.7, 0.085, 0.59); hinge.add(star);
    prop("box", g, { open: 0 }, (p) => { hinge.rotation.x = -p.open * 1.9; }, { open: 3 });
  }
  /* prateleira da loja */
  {
    const g = new THREE.Group(), wood = mat("#F7F3EC", { roughness: 0.6 }), cols = ["#2A2A31", "#7A1E2C", "#C8A24A", "#3F6B4A", "#B5643A", "#2E6BFF"];
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 0.12), mat("#FFFFFF", { roughness: 0.8 })); back.position.set(0, 1.3, -0.65); g.add(back);
    [0.15, 1.25].forEach(y => { const s = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 1.1), wood); s.position.set(0, y, -0.1); g.add(s); });
    const boxes = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.55, 0.5), mat(cols[(i + r * 2) % cols.length], { roughness: 0.35, clearcoat: 0.8 }));
      b.position.set(-1.25 + i * 0.83, 0.19 + r * 1.1 + 0.28, -0.1); g.add(b); boxes.push(b);
    }
    const chosen = boxes[5]; chosen.material = mat("#2A2A31", { roughness: 0.3, clearcoat: 1, emissive: "#DDF25B", emissiveIntensity: 0 });
    prop("shelf", g, { pick: 0 }, (p, dt, time) => { chosen.position.z = -0.1 + 0.55 * p.pick; chosen.position.y = 1.57 + 0.12 * p.pick; chosen.material.emissiveIntensity = p.pick * (0.25 + 0.2 * Math.sin(time * 4)); });
  }
  /* sacola */
  {
    const g = new THREE.Group(), kraft = mat("#C9A47A", { roughness: 0.95, clearcoat: 0 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.6), kraft); b.position.y = 0.625; g.add(b);
    const fold = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.62), mat("#B88F60", { roughness: 1 })); fold.position.y = 1.2; g.add(fold);
    [-0.25, 0.25].forEach(x => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24, Math.PI), mat("#2A2A31")); h.position.set(x, 1.25, 0); g.add(h); });
    const peek = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.4), mat("#2A2A31", { clearcoat: 1 })); peek.position.set(0.05, 1.3, 0); g.add(peek);
    prop("bag", g, { walk: 0 }, (p, dt, time) => { g.children.forEach(() => {}); b.rotation.z = Math.sin(time * 6) * 0.06 * p.walk; g.position.y = Math.abs(Math.sin(time * 6)) * 0.08 * p.walk; });
  }
  /* máquina de café */
  const nozzleY = 1.32;
  {
    const g = new THREE.Group(), shell = mat("#17171A", { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }), chrome = mat("#E8E9EC", { metalness: 1, roughness: 0.12 });
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.2, 8, 24), shell); back.position.set(0, 0.95, -0.38); back.scale.set(1.25, 1, 1); g.add(back);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.42, 1.0), shell); head.position.set(0, 1.72, 0.05); g.add(head);
    const headCap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.0, 32, 1, false, 0, Math.PI), shell); headCap.rotation.z = Math.PI / 2; headCap.rotation.y = Math.PI / 2; headCap.position.set(0, 1.72, 0.55); headCap.scale.set(1, 1, 0.42); g.add(headCap);
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.5), chrome); lever.position.set(0, 1.96, -0.05); g.add(lever);
    const slot = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.03, 40), mat("#2C2C30", { metalness: 0.5 })); slot.position.set(0, 1.94, 0.05); g.add(slot);
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.18, 20), chrome); noz.position.set(0, 1.45, 0.35); g.add(noz);
    const trayB = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.95), shell); trayB.position.set(0, 0.08, 0.2); g.add(trayB);
    const grill = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.8), chrome); grill.position.set(0, 0.17, 0.22); g.add(grill);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.1, 0.3), mat("#BFE0F5", { transparent: true, opacity: 0.38, roughness: 0.05, clearcoat: 1 })); tank.position.set(0, 0.9, -0.95); g.add(tank);
    const water = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.7, 0.24), mat("#7FC1EE", { transparent: true, opacity: 0.45, roughness: 0.05 })); water.position.set(0, 0.7, -0.95); g.add(water);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 10, 40), mat("#FFFFFF", { emissive: "#DDF25B", emissiveIntensity: 0, roughness: 0.3 })); ring.position.set(0.32, 1.72, 0.56); g.add(ring);
    prop("machine", g, { on: 0 }, (p, dt, time) => { ring.material.emissiveIntensity = p.on * (1.2 + Math.sin(time * 5) * 0.8); }, { on: 3 });
  }
  /* xícara, café, crema, leite e fio de café */
  {
    const g = new THREE.Group(), white = mat("#FBFAF7", { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 });
    const saucer = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.62, 0.0], [0.72, 0.05], [0.74, 0.08], [0.6, 0.06], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 64), white); g.add(saucer);
    const cupG = new THREE.Group(); cupG.position.y = 0.05; g.add(cupG);
    const cup = new THREE.Mesh(cupGeo(), white); cupG.add(cup);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 12, 32, Math.PI * 1.3), white); handle.position.set(0.47, 0.38, 0); handle.rotation.z = -Math.PI * 0.65; cupG.add(handle);
    const liqM = mat("#3B2416", { roughness: 0.08, clearcoat: 1 });
    const liquid = new THREE.Mesh(new THREE.CircleGeometry(1, 48), liqM); liquid.rotation.x = -Math.PI / 2; cupG.add(liquid);
    const crema = new THREE.Mesh(new THREE.CircleGeometry(1, 48), mat("#C98E55", { roughness: 0.5 })); crema.rotation.x = -Math.PI / 2; cupG.add(crema);
    const art = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 40), mat("#F6EEE2", { roughness: 0.6 })); art.rotation.x = -Math.PI / 2; cupG.add(art);
    const heart = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), art.material); heart.rotation.x = -Math.PI / 2; cupG.add(heart);
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 1, 12), mat("#4A2B17", { roughness: 0.1, clearcoat: 1 })); g.add(stream);
    const steams = []; for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: DOT, transparent: true, depthWrite: false, opacity: 0, color: "#FFFFFF" })); s.userData.ph = i / 7; g.add(s); steams.push(s); }
    const COF = new THREE.Color("#3B2416"), MILK = new THREE.Color("#B98A5E");
    prop("cup", g, { level: 0, crema: 0, milk: 0, pour: 0, steam: 0, lift: 0 }, (p, dt, time) => {
      const lv = 0.12 + 0.48 * p.level, r = 0.36 + 0.09 * (lv - 0.12) / 0.48;
      liquid.position.y = lv; liquid.scale.setScalar(p.level > 0.01 ? r : 0.001);
      crema.position.y = lv + 0.004; crema.scale.setScalar(Math.max(0.001, r * p.crema * (p.level > 0.05 ? 1 : 0)));
      crema.material.color.set(p.milk > 0.5 ? "#E8D3B6" : "#C98E55");
      liqM.color.lerpColors(COF, MILK, p.milk);
      art.position.y = heart.position.y = lv + 0.008; art.scale.setScalar(Math.max(0.001, p.milk)); heart.scale.setScalar(Math.max(0.001, p.milk));
      const sy = nozzleY - g.position.y, h = Math.max(0.01, sy - lv - 0.05);
      stream.scale.set(1 + Math.sin(time * 40) * 0.08, h * p.pour + 0.001, 1); stream.position.set(0, lv + 0.05 + h * p.pour / 2 + h * (1 - p.pour), 0); stream.visible = p.pour > 0.02;
      cupG.position.y = 0.05 + p.lift * 0.35; cupG.rotation.z = -p.lift * 0.08;
      steams.forEach(s => { const k = (time * 0.35 + s.userData.ph) % 1; s.position.set(Math.sin((k + s.userData.ph) * 7) * 0.12, cupG.position.y + 0.7 + k * 1.1, Math.cos(k * 5) * 0.08); s.scale.setScalar(0.25 + k * 0.5); s.material.opacity = p.steam * 0.5 * Math.sin(k * Math.PI); });
    }, { level: 0.9, pour: 4, crema: 1.4, milk: 1.2, lift: 2 });
  }
  /* brilhos do resultado */
  const sparkles = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, transparent: true, depthWrite: false, opacity: 0, color: i % 3 ? "#FFFFFF" : "#DDF25B" })); s.userData.a = (i / 14) * TAU; s.userData.r = 1.1 + (i % 3) * 0.35; scene.add(s); sparkles.push(s); }
  let sparkle = 0;

  /* ---------- cenas: cada etapa diz o que aparece e onde ---------- */
  const B = {
    seed: { w: "farm", look: 0.7, soil: {}, plant: { g: 0.1 } },
    grow: { w: "farm", look: 1.0, soil: {}, plant: { g: 0.62 } },
    flower: { w: "farm", look: 1.3, soil: {}, plant: { g: 1, flower: 1 } },
    ripe: { w: "farm", look: 1.3, soil: {}, plant: { g: 1, flower: 0, cherry: 1, ripe: 1 } },
    harvest: { w: "farm", look: 1.1, soil: { x: -1 }, plant: { x: -1, g: 1, cherry: 0, ripe: 1 }, basket: { x: 1.3, z: 0.4, fill: 1 } },
    dry: { w: "farm", look: 0.4, sun: 1, tray: {} },
    sacks: { w: "farm", look: 0.6, sacks: {} },
    truck: { w: "factory", look: 0.7, truck: { drive: 1 } },
    roast: { w: "factory", look: 0.9, roast: 1, roaster: {} },
    grind: { w: "factory", look: 0.8, grinder: { grounds: 1 } },
    fill: { w: "factory", look: 0.5, grinder: { x: -1.9, z: -0.9, s: 0.7, grounds: 0.35 }, caps: { seal: 0 } },
    seal: { w: "factory", look: 0.5, caps: { seal: 1 } },
    pack: { w: "factory", look: 0.6, box: { open: 0.15 }, caps: { seal: 1, inbox: 1, ty: 0.05 } },
    shelf: { w: "store", look: 1.1, shelf: {} },
    pick: { w: "store", look: 1.3, shelf: { pick: 1 } },
    checkout: { w: "store", look: 0.8, bag: { x: 0.2 } },
    carry: { w: "store", look: 0.8, bag: { walk: 1, x: 0.2 } },
    home: { w: "home", look: 0.9, bag: { x: 1.4, z: 0.3 }, machine: { x: -0.8, z: -0.3 } },
    open: { w: "home", look: 0.6, box: { open: 1, z: 0.2 }, caps: { seal: 1, inbox: 1, ty: 0.05 }, machine: { x: -1.9, z: -0.9, s: 0.8 } },
    choose: { w: "home", look: 0.9, caps: { seal: 1, pick: 1 }, machine: { x: -1.9, z: -0.9, s: 0.8 } },
    insert: { w: "home", look: 1.1, caps: { seal: 1, inmach: 1 }, machine: {}, cup: { z: 0.35, y: 0.17 } },
    heat: { w: "home", look: 1.1, machine: { on: 1 }, cup: { z: 0.35, y: 0.17, steam: 0.35 } },
    extract: { w: "home", look: 1.0, machine: { on: 1 }, cup: { z: 0.35, y: 0.17, pour: 1, level: 0.75, steam: 0.6 } },
    crema: { w: "home", look: 1.0, machine: { on: 0.3 }, cup: { z: 0.35, y: 0.17, level: 0.8, crema: 1, steam: 0.7 } },
    milk: { w: "home", look: 0.9, machine: { x: -1.9, z: -0.9, s: 0.8 }, cup: { level: 0.92, crema: 1, milk: 1, steam: 0.8 } },
    serve: { w: "home", look: 0.9, cup: { level: 0.92, crema: 1, milk: 1, steam: 1, lift: 1 } },
    result: { w: "result", look: 1.0, caps: { seal: 1, hero: 1 }, cup: { x: 1.7, z: 0.5, s: 0.75, level: 0.92, crema: 1, milk: 0.6, steam: 0.7 }, spark: 1 }
  };
  let beat = null, look = 0.9, lookT = 0.9, sunT = 0, roastT = 0, roastP = 0, worldCol = new THREE.Color(WORLDS.result), worldT = new THREE.Color(WORLDS.result);
  function setBeat(key, milkWanted) {
    const b = B[key]; if (!b) return; beat = key;
    Object.keys(props).forEach(n => {
      const P = props[n], spec = b[n];
      if (!spec) { P.t.vis = 0; return; }
      P.t = Object.assign({}, P.d, spec, { vis: 1 });
      if (P.p.vis < 0.02) { const v = P.p.vis; Object.assign(P.p, P.t); P.p.vis = v; }
    });
    if (key === "result" && milkWanted !== undefined) props.cup.t.milk = milkWanted;
    if (key === "truck") props.truck.p.drive = 0;
    if (key === "open") props.box.p.open = 0;
    if (key === "seal") props.caps.p.seal = 0;
    if (key === "seed") { props.plant.p.g = 0; props.plant.p.cherry = 0; props.plant.p.ripe = 0; }
    lookT = b.look || 0.9; sunT = b.sun || 0; roastT = b.roast !== undefined ? b.roast : (["grind", "fill", "seal", "pack"].includes(key) ? 1 : roastT);
    if (["seed", "grow", "flower", "ripe", "harvest", "dry", "sacks", "truck"].includes(key)) roastT = 0;
    worldT.set(WORLDS[b.w] || WORLDS.result); sparkle = b.spark || 0;
  }
  function setHeroColor(hex) {
    const hc = props.caps.heroCap.userData.body.material;
    hc.color.set(hex || NEUTRAL);
  }

  /* ---------- laço ---------- */
  let raf = 0, last = performance.now(), running = false, w = 0, h = 0, t0 = performance.now();
  function resize() {
    const r = canvas.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const time = (now - t0) / 1000;
    Object.keys(props).forEach(n => {
      const P = props[n], p = P.p, t = P.t;
      /* mola para entrar e sair, suavização exponencial para o resto */
      const a = 140 * (t.vis - p.vis) - 16 * P.v; P.v += a * dt; p.vis += P.v * dt;
      if (t.vis === 0 && p.vis < 0.002 && Math.abs(P.v) < 0.01) { p.vis = 0; P.v = 0; }
      Object.keys(t).forEach(k => { if (k === "vis") return; const rate = P.rates[k] || 5; p[k] += (t[k] - p[k]) * (1 - Math.exp(-rate * dt)); });
      const vis = Math.max(0, p.vis);
      P.group.visible = vis > 0.003;
      if (P.group.visible) {
        P.group.position.set(p.x, p.y, p.z); P.group.scale.setScalar(Math.max(0.001, vis * p.s)); P.group.rotation.y = p.ry;
        P.apply(p, dt, time);
      }
    });
    roastP += (roastT - roastP) * (1 - Math.exp(-0.9 * dt)); beanM.color.lerpColors(RAW, ROAST, roastP);
    warm.intensity += (sunT * 26 - warm.intensity) * (1 - Math.exp(-3 * dt));
    worldCol.lerp(worldT, 1 - Math.exp(-3 * dt)); top.material.color.copy(worldCol);
    sparkles.forEach((s, i) => { const a = s.userData.a + time * 0.6; s.position.set(Math.cos(a) * s.userData.r, 1.2 + Math.sin(time * 2 + i) * 0.35, Math.sin(a) * s.userData.r * 0.6); s.material.opacity += ((sparkle ? 0.55 + 0.45 * Math.sin(time * 4 + i) : 0) - s.material.opacity) * 0.1; s.scale.setScalar(0.18 + 0.08 * Math.sin(time * 3 + i)); });
    look += (lookT - look) * (1 - Math.exp(-2.5 * dt));
    const asp = w / h, az = Math.sin(time * 0.25) * 0.32, el = 0.36 + Math.sin(time * 0.17) * 0.03, dist = Math.max(7.2, (6.4 / asp) * 1.75);
    cam.position.set(Math.sin(az) * dist * Math.cos(el), look + Math.sin(el) * dist, Math.cos(az) * dist * Math.cos(el));
    cam.lookAt(0, look, 0);
    world.rotation.y = Math.sin(time * 0.18) * 0.12;
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running) return; running = true; last = performance.now(); resize(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function dispose() { stop(); renderer.dispose(); pm.dispose(); }
  window.addEventListener("resize", resize);
  if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(canvas.parentElement || canvas);
  setBeat(opts.first || "choose");
  return { setBeat, setHeroColor, resize, start, stop, dispose };
}
