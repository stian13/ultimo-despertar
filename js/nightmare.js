import * as THREE from 'three';
import {
  canvasTex, glowTex, mistTex,
  makeNightStonePBR, makeRitualCircleTex, makeCreatureSkinPBR
} from './textures.js';

const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({
  color,
  roughness: o.r ?? 0.85,
  metalness: o.m ?? 0.05,
  emissive: o.e ?? 0x000000,
  emissiveIntensity: o.ei ?? 1,
  map: o.map ?? null,
  bumpMap: o.bumpMap ?? null,
  bumpScale: o.bs ?? 0.02,
  transparent: o.tr ?? false,
  opacity: o.op ?? 1
});

function box(parent, w, h, d, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.material || mat(color, o));
  m.position.set(x, y, z);
  m.castShadow = o.cast ?? true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function cyl(parent, rt, rb, h, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 14), o.material || mat(color, o));
  m.position.set(x, y, z);
  m.castShadow = o.cast ?? true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function sph(parent, r, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 14, o.seg || 14), o.material || mat(color, o));
  m.position.set(x, y, z);
  m.castShadow = o.cast ?? false;
  m.receiveShadow = false;
  parent.add(m);
  return m;
}
function limb(parent, a, b, r, material) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 10), material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  parent.add(m);
  return m;
}

const glowSprite = (color, size, op) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: op, fog: false
  }));
  sp.scale.set(size, size, 1);
  return sp;
};

export const N = {
  scene: new THREE.Scene(),
  cam: new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.05, 85),
  creature: null,
  shadows: [],
  eyes: [],
  silhouettes: [],
  hope: {},
  door: null,
  chains: [],
  monoliths: [],
  mistSprites: [],
  angels: [],
  demons: [],
  look: { yaw: 0, pitch: 0, tx: 0, ty: 0 },
  wake: 0,
  talking: false,
  lunge: 0,
  doorOpen: 0,
  shake: 0,
  env: { fog: 0.08, amb: 0.45, candle: 15, door: 0, parts: 0, embers: 0, red: 0, doorGlow: 0.1 }
};

export function buildNight() {
  const s = N.scene;
  s.fog = new THREE.FogExp2(0x06060b, 0.08);
  s.background = new THREE.Color(0x06060b);

  N.amb = new THREE.AmbientLight(0x8892b4, 0.48);
  s.add(N.amb);
  N.rimL = new THREE.DirectionalLight(0x4b5c8a, 0.45);
  N.rimL.position.set(0, 8, -10);
  s.add(N.rimL);

  N.candleL = new THREE.PointLight(0xffa550, 15, 22, 2);
  N.candleL.position.set(-0.4, 1.15, 0.12);
  N.candleL.castShadow = true;
  N.candleL.shadow.mapSize.set(1024, 1024);
  N.candleL.shadow.bias = -0.001;
  s.add(N.candleL);

  N.redL = new THREE.PointLight(0xff1010, 0, 14, 2);
  N.redL.position.set(0, 0.35, -1.2);
  s.add(N.redL);

  N.doorL = new THREE.PointLight(0xffe6b0, 0, 42, 2);
  N.doorL.position.set(5.5, 2.2, -9.5);
  s.add(N.doorL);

  // Suelo y muro circular de piedra agrietada con bumpMap
  const stonePBR = makeNightStonePBR();
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(40, 56),
    mat(0xffffff, { map: stonePBR.map, bumpMap: stonePBR.bumpMap, bs: 0.035, r: 0.88 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  s.add(floor);

  const wallM = mat(0xffffff, { map: stonePBR.map, bumpMap: stonePBR.bumpMap, bs: 0.03, r: 1 });
  wallM.side = THREE.BackSide;
  const wallCyl = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 15, 36, 1, true), wallM);
  wallCyl.position.y = 7.5;
  s.add(wallCyl);

  const ceil = new THREE.Mesh(new THREE.CircleGeometry(30, 24), mat(0x030306));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = 13;
  s.add(ceil);

  // Círculo ritual de cálculo grabado en el suelo alrededor de la mesa
  N.ritualMat = new THREE.MeshBasicMaterial({
    map: makeRitualCircleTex(),
    color: 0x6b7aa0,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  N.ritual = new THREE.Mesh(new THREE.RingGeometry(0.1, 4.2, 48), N.ritualMat);
  N.ritual.rotation.x = -Math.PI / 2;
  N.ritual.position.y = 0.025;
  s.add(N.ritual);

  // Columnas estriadas rotas y arcos góticos
  const pillarMat = mat(0x2f2c28, { bumpMap: stonePBR.bumpMap, bs: 0.025, r: 0.95 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rand(-0.1, 0.1);
    const rr = rand(8.5, 19.5);
    const h = rand(3.5, 10.5);
    const pg = new THREE.Group();
    pg.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
    pg.rotation.set(rand(-0.08, 0.08), rand(0, 3), rand(-0.08, 0.08));
    box(pg, 1.35, 0.5, 1.35, 0, 0, 0.25, 0, { material: pillarMat });
    cyl(pg, 0.45, 0.52, h, 0, 0, h / 2 + 0.5, 0, { material: pillarMat, seg: 10 });
    s.add(pg);
  }

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.55, rr = 14;
    const ag = new THREE.Group();
    ag.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr);
    ag.rotation.y = -a + Math.PI / 2;
    box(ag, 0.95, 7.2, 0.95, 0, -2.1, 3.6, 0, { material: pillarMat });
    box(ag, 0.95, 5.4, 0.95, 0, 2.1, 2.7, 0, { material: pillarMat });
    const l1 = box(ag, 2.8, 0.75, 0.95, 0, -0.9, 7.3, 0, { material: pillarMat }); l1.rotation.z = 0.35;
    const l2 = box(ag, 2.6, 0.75, 0.95, 0, 1.2, 6.2, 0, { material: pillarMat }); l2.rotation.z = -0.25;
    s.add(ag);
  }

  // Monolitos flotantes en la niebla
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const rr = rand(11, 18);
    const m = box(s, rand(0.4, 0.8), rand(1.4, 2.8), rand(0.4, 0.8), 0, Math.cos(a) * rr, rand(3.5, 7), Math.sin(a) * rr, { material: pillarMat });
    N.monoliths.push({ m, y0: m.position.y, ph: i * 1.1 });
  }

  // Cadenas colgantes con eslabones reales que se mecen
  const ironMat = mat(0x2d2f36, { m: 0.75, r: 0.45 });
  const linkGeo = new THREE.TorusGeometry(0.085, 0.022, 6, 12);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + rand(-0.2, 0.2);
    const rr = rand(4.5, 11.5);
    const chain = new THREE.Group();
    chain.position.set(Math.cos(a) * rr, 12.2, Math.sin(a) * rr);
    const links = Math.floor(rand(12, 22));
    for (let k = 0; k < links; k++) {
      const lk = new THREE.Mesh(linkGeo, ironMat);
      lk.position.y = -k * 0.135;
      lk.rotation.y = (k % 2) * (Math.PI / 2);
      lk.scale.set(0.75, 1.2, 1);
      chain.add(lk);
    }
    s.add(chain);
    N.chains.push({ g: chain, ph: i * 0.8 });
  }

  // Niebla baja arrastrándose por el suelo
  for (let i = 0; i < 18; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: mistTex, color: 0x3b445e, transparent: true, opacity: 0.2, depthWrite: false
    }));
    const a = (i / 18) * Math.PI * 2, rr = rand(3.5, 11);
    sp.position.set(Math.cos(a) * rr, rand(0.4, 1.1), Math.sin(a) * rr);
    sp.scale.set(rand(5, 9), rand(2, 3.5), 1);
    s.add(sp);
    N.mistSprites.push({ sp, a, rr, speed: rand(0.03, 0.07) * (i % 2 ? 1 : -1) });
  }

  // MESA ANTIGUA Y VELA MULTICAPA
  const woodT = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#3b281a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(12,6,2,${rand(0.15, 0.45)})`;
      g.beginPath();
      const y = rand(0, h);
      g.moveTo(0, y);
      g.lineTo(w, y + rand(-5, 5));
      g.stroke();
    }
  }, [2, 1]);
  const tm = mat(0xffffff, { map: woodT, r: 0.85 });
  box(s, 3.3, 0.13, 1.65, 0, 0, 0.78, 0, { material: tm });
  box(s, 3.1, 0.1, 1.45, 0, 0, 0.7, 0, { material: mat(0x281a10, { r: 0.9 }) });
  [[-1.42, -0.64], [1.42, -0.64], [-1.42, 0.64], [1.42, 0.64]].forEach(([x, z]) => {
    cyl(s, 0.08, 0.055, 0.72, 0x2c1d12, x, 0.36, z, { seg: 10 });
  });

  // Candelabro de latón + vela derretida + llama de dos capas
  const brass = mat(0x9a7b3a, { m: 0.82, r: 0.35 });
  cyl(s, 0.09, 0.12, 0.03, 0, -0.4, 0.86, 0.1, { material: brass, seg: 16 });
  cyl(s, 0.022, 0.035, 0.07, 0, -0.4, 0.9, 0.1, { material: brass, seg: 12 });
  cyl(s, 0.045, 0.052, 0.26, 0xe8dcc2, -0.4, 1.05, 0.1, { seg: 14, r: 0.6 });
  cyl(s, 0.005, 0.005, 0.03, 0x1a1a1a, -0.4, 1.19, 0.1, { seg: 6, cast: false });
  N.flame = sph(s, 0.036, 0xffa838, -0.4, 1.23, 0.1, {
    material: new THREE.MeshBasicMaterial({ color: 0xff9f30 })
  });
  N.flame.scale.set(0.95, 1.9, 0.95);
  N.flameCore = sph(s, 0.018, 0xfff8dc, -0.4, 1.215, 0.1, {
    material: new THREE.MeshBasicMaterial({ color: 0xfff8dc })
  });
  N.flameCore.scale.set(0.8, 1.6, 0.8);
  N.flameHalo = glowSprite(0xff9c38, 0.78, 0.85);
  N.flameHalo.position.set(-0.4, 1.23, 0.1);
  s.add(N.flameHalo);

  // Objetos de estudio antiguos sobre la mesa
  cyl(s, 0.2, 0.17, 0.025, 0x8e8c7f, 0.7, 0.86, 0.22, { m: 0.45, r: 0.45 });
  cyl(s, 0.065, 0.055, 0.12, 0x4b3f34, 0.92, 0.9, -0.32, { m: 0.2 });
  const oldBook = box(s, 0.34, 0.06, 0.44, 0x3b1515, -1.02, 0.875, -0.22, { r: 0.8 });
  oldBook.rotation.y = 0.55;

  // PROPS DE ESPERANZA (+1, +2, +3)
  const teddy = new THREE.Group();
  teddy.position.set(-0.95, 0.845, 0.46);
  const fur = mat(0x8b5a2b, { r: 0.95 });
  const snout = mat(0xd8b080, { r: 0.9 });
  sph(teddy, 0.12, 0, 0, 0.14, 0, { material: fur });
  sph(teddy, 0.092, 0, 0, 0.3, 0, { material: fur });
  sph(teddy, 0.036, 0, -0.072, 0.37, 0, { material: fur });
  sph(teddy, 0.036, 0, 0.072, 0.37, 0, { material: fur });
  sph(teddy, 0.04, 0, 0, 0.285, 0.078, { material: snout });
  sph(teddy, 0.015, 0x111111, -0.035, 0.32, 0.082);
  sph(teddy, 0.015, 0x111111, 0.035, 0.32, 0.082);
  sph(teddy, 0.014, 0x111111, 0, 0.295, 0.114); // nariz
  sph(teddy, 0.048, 0, -0.125, 0.17, 0.02, { material: fur });
  sph(teddy, 0.048, 0, 0.125, 0.17, 0.02, { material: fur });
  box(teddy, 0.08, 0.035, 0.02, 0xa82828, 0, 0.22, 0.095); // lazo rojo
  teddy.rotation.y = 0.42;
  teddy.visible = false;
  s.add(teddy);
  N.hope.teddy = teddy;

  const frame = new THREE.Group();
  frame.position.set(0.16, 0.845, -0.32);
  box(frame, 0.42, 0.32, 0.035, 0, 0, 0.17, 0, { material: brass });
  const pic = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.24),
    new THREE.MeshBasicMaterial({
      map: canvasTex(136, 96, (g, w, h) => {
        g.fillStyle = '#eddab0'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#2e5fa8'; g.fillRect(8, 56, 60, 28);
        g.fillStyle = '#fff'; g.fillRect(8, 50, 60, 10);
        g.fillStyle = '#112'; g.fillRect(84, 12, 40, 36);
        g.fillStyle = '#f6f0c8'; g.beginPath(); g.arc(112, 24, 6, 0, 7); g.fill();
        g.fillStyle = '#8a5a35'; g.fillRect(80, 60, 50, 6);
      })
    })
  );
  pic.position.set(0, 0.17, 0.02);
  frame.add(pic);
  frame.rotation.y = 0.14;
  frame.visible = false;
  s.add(frame);
  N.hope.frame = frame;

  const lamp = new THREE.Group();
  lamp.position.set(1.02, 0.845, 0.36);
  cyl(lamp, 0.09, 0.12, 0.05, 0, 0, 0.025, 0, { material: brass });
  cyl(lamp, 0.09, 0.09, 0.03, 0, 0, 0.32, 0, { material: brass });
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.4;
    cyl(lamp, 0.008, 0.008, 0.28, 0, Math.cos(a) * 0.08, 0.17, Math.sin(a) * 0.08, { material: brass, seg: 6 });
  }
  sph(lamp, 0.07, 0xfff2c2, 0, 0.18, 0, { material: new THREE.MeshBasicMaterial({ color: 0xfff2c2 }) });
  const lHalo = glowSprite(0xffe096, 0.9, 0.7);
  lHalo.position.y = 0.18;
  lamp.add(lHalo);
  const ll = new THREE.PointLight(0xffe2a0, 9, 15, 2);
  ll.position.y = 0.25;
  lamp.add(ll);
  lamp.userData.light = ll;
  lamp.visible = false;
  s.add(lamp);
  N.hope.lamp = lamp;

  // Luciérnagas de esperanza (+) y cenizas/brasas del abismo (-)
  const mkParticles = (count, col, size) => {
    const pg = new THREE.BufferGeometry();
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = rand(-5.5, 5.5);
      arr[i * 3 + 1] = rand(0.3, 4.5);
      arr[i * 3 + 2] = rand(-6.5, 3.5);
    }
    pg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const pts = new THREE.Points(pg, new THREE.PointsMaterial({
      map: glowTex, color: col, size, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    s.add(pts);
    return pts;
  };
  N.parts = mkParticles(160, 0xffe9a0, 0.19);
  N.embers = mkParticles(140, 0xff4520, 0.14);

  // PUERTA GÓTICA DE SALIDA
  const door = new THREE.Group();
  door.position.set(5.5, 0, -9.5);
  door.rotation.y = Math.atan2(-5.5, 11);
  box(door, 0.36, 4.8, 0.48, 0, -1.38, 2.4, 0, { material: pillarMat });
  box(door, 0.36, 4.8, 0.48, 0, 1.38, 2.4, 0, { material: pillarMat });
  box(door, 3.25, 0.42, 0.52, 0, 0, 4.75, 0, { material: pillarMat });
  N.doorGlowMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 4.5), N.doorGlowMat);
  gl.position.set(0, 2.25, -0.12);
  door.add(gl);

  const pivot = new THREE.Group();
  pivot.position.set(-1.2, 0, 0.12);
  door.add(pivot);
  box(pivot, 2.4, 4.5, 0.14, 0x4b301c, 1.2, 2.25, 0, { r: 0.85 });
  // herrajes de hierro y picaporte
  [0.9, 2.25, 3.6].forEach(hy => box(pivot, 2.38, 0.08, 0.17, 0, 1.2, hy, 0, { material: ironMat }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 18), brass);
  ring.position.set(2.05, 2.1, 0.11);
  pivot.add(ring);

  // rayos de luz cuando se abre la puerta
  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xfff3cc, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  N.doorBeam = new THREE.Mesh(new THREE.ConeGeometry(3.6, 12, 20, 1, true), rayMat);
  N.doorBeam.rotation.x = Math.PI / 2;
  N.doorBeam.position.set(0, 2.2, 5.8);
  door.add(N.doorBeam);

  N.doorPivot = pivot;
  N.door = door;
  s.add(door);

  // CRIATURA
  buildCreature();

  // Grietas rojas incandescentes en el suelo
  const crackTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ff3610';
    g.lineWidth = 2.4;
    for (let i = 0; i < 65; i++) {
      let x = w / 2, y = h / 2, a = rand(0, 6.28);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 12; k++) {
        a += rand(-0.6, 0.6);
        x += Math.cos(a) * rand(10, 30);
        y += Math.sin(a) * rand(10, 30);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });
  N.cracks = new THREE.Mesh(
    new THREE.CircleGeometry(16, 48),
    new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  N.cracks.rotation.x = -Math.PI / 2;
  N.cracks.position.y = 0.032;
  s.add(N.cracks);

  // ÁNGELES Y DEMONIOS
  const angelPos = [[-3.3, 2.35, -3.5], [3.4, 2.65, -4.0], [-5.8, 3.25, -7.0], [0.8, 4.75, -7.5]];
  const demonPos = [[-3.4, 0, -3.2], [3.4, 0, -3.6], [-2.2, 0, -6.8], [2.4, 0.45, -7.2]];
  N.angels = angelPos.map((p, i) => makeEntity(makeAngel(i), p, 'a', i, 1 + i * 0.15));
  N.demons = demonPos.map((p, i) => makeEntity(makeDemon(i), p, 'd', i, 1 + i * 0.28));

  // Figuras de sombra que se acercan al no mirarlas
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: 0x020204, roughness: 1 });
    cyl(f, 0.15, 0.34, 1.95, 0, 0, 0.97, 0, { material: bm, seg: 10 });
    const shHead = sph(f, 0.21, 0, 0, 2.08, 0, { material: bm });
    shHead.scale.set(0.82, 1.25, 0.82);
    const em = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff2222 : 0xffffff, fog: false });
    sph(f, 0.032, 0, -0.07, 2.12, 0.14, { material: em });
    sph(f, 0.032, 0, 0.07, 2.12, 0.14, { material: em });
    limb(f, new THREE.Vector3(-0.22, 1.85, 0), new THREE.Vector3(-0.42, 0.45, 0.15), 0.04, bm);
    limb(f, new THREE.Vector3(0.22, 1.85, 0), new THREE.Vector3(0.42, 0.45, 0.15), 0.04, bm);
    f.visible = false;
    s.add(f);
    N.shadows.push({ g: f, ang: (i / 9) * Math.PI * 2 + rand(-0.3, 0.3), rad: rand(7, 12), i });
  }

  // Ojos en la oscuridad
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    const a = rand(0, 6.28), rr = rand(8, 18);
    g.position.set(Math.cos(a) * rr, rand(0.6, 4), Math.sin(a) * rr);
    const m = new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xffd040 : 0xff2828, fog: false });
    sph(g, 0.06, 0, -0.14, 0, 0, { material: m, seg: 8 });
    sph(g, 0.06, 0, 0.14, 0, 0, { material: m, seg: 8 });
    g.lookAt(0, 1.05, 1.4);
    g.visible = false;
    s.add(g);
    N.eyes.push({ g, next: rand(1, 5), blink: 0 });
  }

  // Siluetas en las paredes
  const silTex = canvasTex(128, 256, (g, w, h) => {
    const gr = g.createRadialGradient(64, 128, 5, 64, 128, 110);
    gr.addColorStop(0, 'rgba(160,20,20,.6)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#000';
    g.beginPath(); g.ellipse(64, 60, 18, 26, 0, 0, 7); g.fill();
    g.fillRect(52, 80, 24, 100);
    g.lineWidth = 7; g.strokeStyle = '#000';
    g.beginPath();
    g.moveTo(52, 90); g.lineTo(10, 170);
    g.moveTo(76, 90); g.lineTo(118, 170);
    g.moveTo(58, 180); g.lineTo(50, 250);
    g.moveTo(70, 180); g.lineTo(78, 250);
    g.stroke();
    g.fillStyle = '#fff';
    g.fillRect(55, 55, 6, 4); g.fillRect(68, 55, 6, 4);
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3, rr = 23.4;
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 8.2),
      new THREE.MeshBasicMaterial({ map: silTex, transparent: true, depthWrite: false, opacity: 0 })
    );
    p.position.set(Math.cos(a) * rr, 4.5, Math.sin(a) * rr);
    p.lookAt(0, 4.5, 0);
    p.visible = false;
    s.add(p);
    N.silhouettes.push(p);
  }
}

/* ---------- Entidades angelicales y demoníacas ---------- */
function makeEntity(g, p, type, i, base) {
  g.position.set(p[0], p[1], p[2]);
  g.lookAt(0, p[1], 1.4);
  g.visible = false;
  g.scale.setScalar(0.001);
  N.scene.add(g);
  return { g, type, i, base, s: 0, target: 0, y0: p[1], ph: i * 1.7 };
}

function makeAngel(i) {
  const g = new THREE.Group();
  const robe = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c0, emissiveIntensity: 0.75, roughness: 0.5 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xffdf7a, emissive: 0xffc845, emissiveIntensity: 0.85, metalness: 0.7, roughness: 0.25 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xffe9d0, emissive: 0xffd9a0, emissiveIntensity: 0.5, roughness: 0.7 });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.75, 22), robe);
  g.add(body);
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 18), gold);
  sash.position.y = 0.42;
  g.add(sash);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 16), skin);
  head.position.y = 1.06;
  g.add(head);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffe484, fog: false }));
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.42;
  g.add(halo);
  if (i >= 1) {
    const h2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.015, 8, 32), halo.material);
    h2.rotation.x = Math.PI / 2;
    h2.position.y = 1.44;
    g.add(h2);
  }

  const featherMat = new THREE.MeshBasicMaterial({ color: 0xfffbea, transparent: true, opacity: 0.94, fog: false });
  const wings = [];
  const mkWing = (sd, y, scale, rows) => {
    const w = new THREE.Group();
    w.position.set(sd * 0.14, y, -0.14);
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < 6; k++) {
        const a = (k - 2.3) * 0.27 + 0.35 - r * 0.24;
        const f = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), featherMat);
        f.scale.set(0.75 * scale * (1 - r * 0.18), 0.085 * scale, 0.025);
        f.position.set(sd * Math.cos(a) * 0.68 * scale * (1 - r * 0.15), Math.sin(a) * 0.68 * scale - r * 0.12, -r * 0.04);
        f.rotation.z = sd * a;
        w.add(f);
      }
    }
    g.add(w);
    wings.push({ w, sd });
  };
  mkWing(-1, 0.56, 1.05, i >= 2 ? 2 : 1);
  mkWing(1, 0.56, 1.05, i >= 2 ? 2 : 1);

  if (i >= 3) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 1.05, 7.2, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffeeb0, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false
      })
    );
    beam.position.y = -3.4;
    g.add(beam);
  }
  const sp = glowSprite(0xffe9a0, 4.8, 0.6);
  sp.position.y = 0.45;
  g.add(sp);
  g.userData.wings = wings;
  g.userData.halo = halo;
  return g;
}

let batGeo = null;
function makeDemon(i) {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x220404, roughness: 0.85, emissive: 0x450400, emissiveIntensity: 0.75 });
  const bone = new THREE.MeshStandardMaterial({ color: 0xd4cbb6, roughness: 0.55, emissive: 0x220a0a, emissiveIntensity: 0.35 });
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xff2800, fog: false });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.5, 2.05, 10), dark);
  body.position.y = 1.02;
  g.add(body);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), dark);
  sh.scale.set(1.35, 0.55, 0.85);
  sh.position.y = 1.98;
  g.add(sh);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), dark);
  head.scale.set(0.95, 1.22, 1.05);
  head.position.y = 2.34;
  g.add(head);

  // Cuernos curvados usando dos segmentos por cuerno
  const hornAt = (x, y, rz, h) => {
    const hg = new THREE.Group();
    hg.position.set(x, y, -0.02);
    hg.rotation.z = rz;
    const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, h, 8), bone);
    h1.position.y = h * 0.5;
    hg.add(h1);
    const h2 = new THREE.Mesh(new THREE.ConeGeometry(0.036, h * 0.65, 8), bone);
    h2.position.set(rz > 0 ? -0.08 : 0.08, h * 0.95, 0.04);
    h2.rotation.z = rz * 0.6;
    hg.add(h2);
    g.add(hg);
  };
  hornAt(-0.14, 2.55, 0.45, 0.44);
  hornAt(0.14, 2.55, -0.45, 0.44);
  if (i >= 2) {
    hornAt(-0.24, 2.42, 1.0, 0.48);
    hornAt(0.24, 2.42, -1.0, 0.48);
  }

  [-0.08, 0.08].forEach(x => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), eyeM);
    e.position.set(x, 2.36, 0.21);
    g.add(e);
  });
  if (i >= 3) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), eyeM);
    e.position.set(0, 2.52, 0.21);
    g.add(e);
  }
  if (i >= 1) {
    for (let k = -3; k <= 3; k++) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.075, 4), bone);
      t.position.set(k * 0.032, 2.18, 0.22);
      t.rotation.x = Math.PI;
      g.add(t);
    }
  }

  [-1, 1].forEach(sd => {
    const a = new THREE.Vector3(sd * 0.62, 1.98, 0);
    const b = new THREE.Vector3(sd * 0.78, 0.52, 0.34);
    limb(g, a, b, 0.072, dark);
    for (let c = -1; c <= 1; c++) {
      const cl = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.3, 6), bone);
      cl.position.set(sd * 0.78 + c * 0.055, 0.32, 0.36);
      cl.rotation.x = 0.25;
      g.add(cl);
    }
  });

  if (!batGeo) {
    batGeo = new THREE.BufferGeometry();
    batGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
      0, 0, 0, 1.65, 1.15, 0, 1.25, -0.75, 0,
      0, 0, 0, 1.25, -0.75, 0, 0.58, -0.62, 0,
      0, 0, 0, 0.58, -0.62, 0, 0.2, -0.5, 0
    ]), 3));
    batGeo.computeVertexNormals();
  }
  const wm = new THREE.MeshStandardMaterial({
    color: 0x160303, roughness: 0.95, side: THREE.DoubleSide, emissive: 0x330000, emissiveIntensity: 0.65
  });
  const wings = [];
  [-1, 1].forEach(sd => {
    const wg = new THREE.Group();
    const w = new THREE.Mesh(batGeo, wm);
    const sc = 1.12 + i * 0.2;
    w.scale.set(sd * sc, sc, sc);
    wg.add(w);
    // hueso superior del ala
    limb(wg, new THREE.Vector3(0, 0, 0), new THREE.Vector3(sd * 1.65 * sc, 1.15 * sc, 0), 0.032, dark);
    wg.position.set(sd * 0.25, 1.94, -0.22);
    g.add(wg);
    wings.push({ w: wg, sd, base: sd * 0.55 });
  });

  const sp = glowSprite(0xff2400, 3.8 + i * 0.5, 0.38 + i * 0.1);
  sp.position.y = 0.45;
  g.add(sp);
  g.userData.wings = wings;
  g.userData.head = head;
  return g;
}

function updateEntities(dt, t) {
  [...N.angels, ...N.demons].forEach(e => {
    e.s = lerp(e.s, e.target, 1 - Math.exp(-dt * 1.8));
    e.g.visible = e.s > 0.02;
    if (!e.g.visible) return;
    e.g.scale.setScalar(Math.max(0.001, e.base * e.s));
    const wings = e.g.userData.wings;
    if (e.type === 'a') {
      e.g.position.y = e.y0 + Math.sin(t * 1.2 + e.ph) * 0.18;
      wings.forEach(({ w, sd }) => { w.rotation.y = -sd * (0.15 + Math.sin(t * 2 + e.ph) * 0.22); });
      e.g.userData.halo.rotation.z = t * 0.8;
    } else {
      e.g.position.y = e.y0 + (e.i === 3 ? Math.sin(t * 1.5) * 0.15 : 0);
      e.g.rotation.z = Math.sin(t * 0.9 + e.ph) * 0.04;
      wings.forEach(({ w, sd, base }) => { w.rotation.y = base + sd * Math.sin(t * 1.6 + e.ph) * 0.2; });
      e.g.userData.head.rotation.z = Math.sin(t * 0.7 + e.ph) * 0.22;
    }
  });
}

/* ---------- La Criatura ---------- */
function buildCreature() {
  const c = { g: new THREE.Group(), fingers: [], eyesExtra: [], cloakStrips: [] };
  c.g.position.set(0, 0, -1.85);

  const skinPBR = makeCreatureSkinPBR();
  const skin = mat(0xb2ab9b, { map: skinPBR.map, bumpMap: skinPBR.bumpMap, bs: 0.028, r: 0.82 });
  const robe = mat(0x09080f, { r: 0.96, m: 0.05 });
  const socketMat = new THREE.MeshBasicMaterial({ color: 0x030203 });
  c.skin = skin;

  // Túnica principal + jirones colgantes en los hombros
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 1.05, 2.25, 16), robe);
  body.position.y = 1.12;
  body.castShadow = true;
  c.g.add(body);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 12), robe);
  sh.scale.set(1.38, 0.56, 0.74);
  sh.position.y = 2.18;
  c.g.add(sh);

  // Costillas/clavícula huesuda sugerida en el cuello
  for (let r = 0; r < 3; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.24 - r * 0.025, 0.018, 6, 16, Math.PI * 0.8), skin);
    rib.position.set(0, 2.1 - r * 0.1, 0.2);
    rib.rotation.x = Math.PI * 0.4;
    rib.rotation.z = Math.PI * 0.1;
    c.g.add(rib);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const strip = box(c.g, 0.14, 0.85, 0.03, 0, Math.cos(a) * 0.55, 1.75, Math.sin(a) * 0.38, { material: robe, cast: false });
    strip.rotation.y = -a;
    c.cloakStrips.push({ m: strip, ph: i * 1.1 });
  }

  cyl(c.g, 0.095, 0.12, 0.52, 0, 0, 2.34, 0, { material: skin, seg: 10 });

  // Cabeza cráneo alargado + mandíbula articulada + cuencas oculares hundidas
  c.head = new THREE.Group();
  c.head.position.set(0, 2.78, 0);
  c.g.add(c.head);

  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), skin);
  hm.scale.set(0.84, 1.28, 0.92);
  hm.castShadow = true;
  c.head.add(hm);
  c.headMesh = hm;

  // pómulos marcados
  [-0.17, 0.17].forEach(cx => {
    const cheek = sph(c.head, 0.095, 0, cx, -0.02, 0.21, { material: skin, seg: 10 });
    cheek.scale.set(0.8, 0.65, 0.7);
  });

  // cuencas oscuras + ojos brillantes
  c.eyeMat = new THREE.MeshBasicMaterial({ color: 0xffc040, fog: false });
  const eyePos = [
    [-0.13, 0.1, 0.26], [0.13, 0.1, 0.26],
    [-0.22, 0.3, 0.19], [0.22, 0.3, 0.19],
    [0, 0.38, 0.25], [0, -0.02, 0.31]
  ];
  c.eyes = [];
  eyePos.forEach((p, i) => {
    if (i < 2) {
      const sock = sph(c.head, 0.082, 0, p[0], p[1], p[2] - 0.01, { material: socketMat, seg: 12 });
      sock.scale.set(1, 0.9, 0.5);
    }
    const e = sph(c.head, i < 2 ? 0.048 : 0.038, 0, p[0], p[1], p[2] + 0.01, { material: c.eyeMat, seg: 12 });
    c.eyes.push(e);
    if (i >= 2) { e.visible = false; c.eyesExtra.push(e); }
  });

  // Mandíbula inferior articulada y dientes afilados
  c.mouth = box(c.head, 0.21, 0.025, 0.04, 0, 0, -0.17, 0.28, { material: socketMat, cast: false });
  c.jaw = new THREE.Group();
  c.jaw.position.set(0, -0.22, 0.08);
  c.head.add(c.jaw);
  const jawBone = box(c.jaw, 0.24, 0.12, 0.24, 0, 0, -0.04, 0.12, { material: skin, cast: false });
  jawBone.scale.set(0.95, 0.9, 1);

  c.teeth = new THREE.Group();
  c.teeth.position.set(0, -0.17, 0.3);
  c.head.add(c.teeth);
  const toothMat = new THREE.MeshBasicMaterial({ color: 0xe8e2cc });
  for (let i = -5; i <= 5; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.068, 4), toothMat);
    t.position.set(i * 0.022, -0.02 + (i % 2 ? 0.0 : 0.018), 0);
    t.rotation.x = Math.PI;
    c.teeth.add(t);
  }
  c.teeth.visible = false;

  // Brazos largos huesudos con manos articuladas apoyadas en el borde de la mesa
  [-1, 1].forEach(sd => {
    const s0 = new THREE.Vector3(sd * 0.72, 2.12, 0);
    const mid = new THREE.Vector3(sd * 1.05, 1.24, 0.52);
    const h0 = new THREE.Vector3(sd * 0.52, 0.87, 1.15);
    limb(c.g, s0, mid, 0.072, skin);
    sph(c.g, 0.068, 0, mid.x, mid.y, mid.z, { material: skin, seg: 10 });
    limb(c.g, mid, h0, 0.055, skin);
    const hand = new THREE.Group();
    hand.position.copy(h0);
    c.g.add(hand);
    box(hand, 0.15, 0.032, 0.16, 0, 0, 0, 0, { material: skin });
    for (let f = 0; f < 5; f++) {
      const fp = new THREE.Group();
      fp.position.set((f - 2) * 0.031, 0.0, 0.08);
      hand.add(fp);
      const fm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.16, 6), skin);
      fm1.rotation.x = Math.PI / 2;
      fm1.position.z = 0.08;
      fp.add(fm1);
      const fm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.009, 0.14, 6), skin);
      fm2.rotation.x = Math.PI / 2 + 0.35;
      fm2.position.set(0, -0.022, 0.21);
      fp.add(fm2);
      fp.userData.ph = f * 0.9 + sd;
      c.fingers.push(fp);
    }
  });

  N.creature = c;
  N.scene.add(c.g);
}

/* ---------- Entorno dinámico según escalón (-4 a +4) ---------- */
const COL = { mid: new THREE.Color(0x06060b), hope: new THREE.Color(0x7c8eb8) };
const FOGNEG = [0x06060b, 0x050812, 0x08140a, 0x1a0404, 0x2a0000].map(c => new THREE.Color(c));
const AMBNEG = [0x8892b4, 0x5a6a9a, 0x4a7a4a, 0x903030, 0xb01818].map(c => new THREE.Color(c));
const CANDNEG = [0xffa550, 0xff9a50, 0xb8c060, 0xff5030, 0xff2010].map(c => new THREE.Color(c));

export function envTarget(L) {
  const t = L / 4, n = Math.max(0, -L);
  const fogCol = t < 0 ? FOGNEG[n].clone() : COL.mid.clone().lerp(COL.hope, t);
  const ambCol = t < 0 ? AMBNEG[n].clone() : new THREE.Color(0x8892b4).lerp(new THREE.Color(0xffe2b0), t);
  const candCol = t < 0 ? CANDNEG[n].clone() : new THREE.Color(0xffa550).lerp(new THREE.Color(0xffe0a0), t);
  const ritualCol = L < 0 ? new THREE.Color(0xff2818) : L === 0 ? new THREE.Color(0x6b7aa0) : new THREE.Color(0xffe290);
  return {
    fog: 0.08 - 0.052 * t,
    fogCol,
    amb: 0.48 + 1.35 * Math.max(t, 0) - 0.28 * Math.max(-t, 0),
    ambCol,
    candCol,
    ritualCol,
    ritualOp: 0.22 + Math.abs(t) * 0.42,
    candle: 15 + 10 * t,
    door: Math.max(0, t) * 95,
    red: Math.max(0, -t) * 16,
    parts: Math.max(0, t),
    embers: Math.max(0, -t),
    doorGlow: 0.08 + 0.92 * Math.max(0, t),
    crack: n * 0.26
  };
}

export function updateVignette(level) {
  const v = document.getElementById('vignette');
  const n = Math.max(0, -level), p = Math.max(0, level);
  if (n > 0) {
    const col = n >= 3 ? '80,0,0' : n === 2 ? '0,28,8' : '0,0,12';
    v.style.boxShadow = `inset 0 0 ${130 + n * 85}px ${n * 30}px rgba(${col},${0.45 + n * 0.14})`;
  } else if (p > 0) {
    v.style.boxShadow = `inset 0 0 180px 12px rgba(255,225,150,${0.12 + p * 0.07})`;
  } else {
    v.style.boxShadow = 'inset 0 0 120px 0 rgba(0,0,0,0.38)';
  }
}

export function applyLevelDiscrete(level, sfx) {
  N.hope.teddy.visible = level >= 1;
  N.hope.frame.visible = level >= 2;
  N.hope.lamp.visible = level >= 3;
  const neg = Math.max(0, -level);
  N.angels.forEach((e, i) => { e.target = i < level ? 1 : 0; });
  N.demons.forEach((e, i) => { e.target = i < neg ? 1 : 0; });
  updateVignette(level);

  const nShadows = [0, 2, 4, 6, 9][neg];
  N.shadows.forEach((s, i) => { s.g.visible = i < nShadows; });
  const nEyes = [0, 3, 7, 11, 16][neg];
  N.eyes.forEach((e, i) => { e.g.visible = i < nEyes; });
  N.silhouettes.forEach((p, i) => {
    p.visible = i < neg * 2;
    p.material.opacity = Math.min(0.9, 0.3 + neg * 0.2);
  });

  const c = N.creature;
  c.eyesExtra.forEach((e, i) => { e.visible = i < neg; });
  c.teeth.visible = level <= -2;
  const t = level / 4;
  c.eyeMat.color.set(level < 0 ? 0xff1818 : level === 0 ? 0xffc040 : 0xbfe8ff);
  c.skin.color.set(
    level < 0
      ? new THREE.Color(0xb2ab9b).lerp(new THREE.Color(0x685658), -t)
      : new THREE.Color(0xb2ab9b).lerp(new THREE.Color(0xdad4c6), t)
  );
  c.targetScale = 1 + (-t) * 0.2;
  c.mouthX = level < 0 ? 1 + neg * 1.05 : Math.max(0.5, 1 + t * -0.4);
  c.mouthY = level < 0 ? 1 + neg * 3 : 1;
  c.headStretch = 1.28 + neg * 0.1;
  if (sfx) sfx.setLevel(level);
}

export function updateEnv(dt, level) {
  const T = envTarget(level), E = N.env, k = 1 - Math.exp(-dt * 1.3);
  E.fog = lerp(E.fog, T.fog, k);
  E.amb = lerp(E.amb, T.amb, k);
  E.candle = lerp(E.candle, T.candle, k);
  E.door = lerp(E.door, T.door, k);
  E.red = lerp(E.red, T.red, k);
  E.parts = lerp(E.parts, T.parts, k);
  E.embers = lerp(E.embers, T.embers, k);
  E.doorGlow = lerp(E.doorGlow, T.doorGlow, k);

  N.scene.fog.density = E.fog;
  N.scene.fog.color.lerp(T.fogCol, k);
  N.scene.background.copy(N.scene.fog.color);
  N.amb.intensity = E.amb;
  N.amb.color.lerp(T.ambCol, k);
  N.candleL.color.lerp(T.candCol, k);
  N.ritualMat.color.lerp(T.ritualCol, k);
  N.ritualMat.opacity = lerp(N.ritualMat.opacity, T.ritualOp, k);
  N.cracks.material.opacity = lerp(N.cracks.material.opacity, T.crack, k);
  N.redL.intensity = E.red;
  N.doorL.intensity = E.door + (N.doorOpen > 0 ? N.doorOpen * 160 : 0);
  N.parts.material.opacity = E.parts * 0.92;
  N.embers.material.opacity = E.embers * 0.88;
  const g = E.doorGlow;
  N.doorGlowMat.color.setRGB(g, g * 0.92, g * 0.72);
  N.hope.lamp.userData.light.intensity = level >= 3 ? 9 : 0;
}

export function updateNight(dt, t, level, sfx) {
  const L = N.look;
  L.yaw = lerp(L.yaw, L.tx * 1.5, 1 - Math.exp(-dt * 4));
  L.pitch = lerp(L.pitch, L.ty * 0.6, 1 - Math.exp(-dt * 4));
  N.wake = Math.min(1, N.wake + dt / 3.5);
  const e = 1 - Math.pow(1 - N.wake, 3);
  const base = lerp(-0.9, 0.2, e);
  const cam = N.cam;
  const sh = N.shake > 0 ? N.shake : 0;
  N.shake = Math.max(0, N.shake - dt * 1.5);
  const rollN = Math.max(0, -level);

  cam.rotation.set(
    base + L.pitch + Math.sin(t * 1.2) * 0.004 + rand(-sh, sh) * 0.05,
    L.yaw + rand(-sh, sh) * 0.05,
    rand(-sh, sh) * 0.04 + Math.sin(t * 0.35) * 0.025 * rollN * N.wake,
    'YXZ'
  );
  cam.position.set(rand(-sh, sh) * 0.04, 1.05 + Math.sin(t * 1.2) * 0.012, 1.4);

  updateEnv(dt, level);
  updateEntities(dt, t);

  // Rotación lenta del círculo ritual + flotación de monolitos + cadenas
  N.ritual.rotation.z = t * (level < 0 ? -0.06 : 0.03);
  N.monoliths.forEach(o => {
    o.m.position.y = o.y0 + Math.sin(t * 0.6 + o.ph) * 0.35;
    o.m.rotation.y += dt * 0.12;
  });
  N.chains.forEach(ch => {
    ch.g.rotation.z = Math.sin(t * 0.9 + ch.ph) * 0.045;
    ch.g.rotation.x = Math.cos(t * 0.7 + ch.ph) * 0.03;
  });
  N.mistSprites.forEach(ms => {
    ms.a += ms.speed * dt;
    ms.sp.position.x = Math.cos(ms.a) * ms.rr;
    ms.sp.position.z = Math.sin(ms.a) * ms.rr;
  });

  // Criatura animada
  const c = N.creature;
  const tg = c.targetScale ?? 1;
  const s = lerp(c.g.scale.x, tg, 1 - Math.exp(-dt * 2));
  c.g.scale.setScalar(s);
  c.g.rotation.z = Math.sin(t * 0.6) * 0.015;
  c.head.position.y = 2.78 + Math.sin(t * 0.8) * 0.032;
  c.head.rotation.y = Math.sin(t * 0.3) * 0.12 + L.yaw * -0.14;
  c.head.rotation.z = Math.sin(t * 0.5) * 0.05 + (level < 0 ? Math.sin(t * 0.35) * 0.11 * -level : 0);
  c.headMesh.scale.y = lerp(c.headMesh.scale.y, c.headStretch ?? 1.28, 0.05);
  c.cloakStrips.forEach(st => {
    st.m.rotation.z = Math.sin(t * 1.4 + st.ph) * 0.06;
  });

  const mx = c.mouthX ?? 1;
  let my = c.mouthY ?? 1;
  if (N.talking) my *= 1 + Math.abs(Math.sin(t * 14)) * 2.5;
  c.mouth.scale.set(mx, my, 1);
  c.teeth.scale.set(mx, 1, 1);
  c.jaw.position.y = N.talking ? -0.22 - Math.abs(Math.sin(t * 14)) * 0.075 : -0.22;
  c.jaw.rotation.x = N.talking ? Math.abs(Math.sin(t * 14)) * 0.28 : 0;

  c.fingers.forEach(f => {
    f.rotation.x = -Math.max(0, Math.sin(t * 3 + f.userData.ph)) * 0.42;
  });
  c.blinkT = (c.blinkT ?? 3) - dt;
  if (c.blinkT < 0) { c.blinkT = rand(2, 6); c.blinkLen = 0.12; }
  c.blinkLen = Math.max(0, (c.blinkLen ?? 0) - dt);
  c.eyes.forEach(ey => { ey.scale.y = c.blinkLen > 0 ? 0.1 : 1; });

  if (N.lunge > 0) {
    N.lunge += dt;
    const q = Math.min(1, N.lunge / 1.1);
    c.g.position.z = lerp(-1.85, 0.22, q * q);
    c.head.position.y += q * -0.58;
    c.jaw.rotation.x = 0.5;
  }

  // Vela multicapa y apagones aleatorios en niveles negativos
  const flick = 0.88 + 0.1 * Math.sin(t * 13) + 0.06 * Math.cos(t * 23) + rand(-0.04, 0.04);
  N.blackout = Math.max(0, (N.blackout ?? 0) - dt);
  if (level <= -2 && Math.random() < 0.004 * -level) {
    N.blackout = 0.15;
    if (Math.random() < 0.5 && sfx) sfx.blip();
  }
  const lit = N.blackout <= 0;
  N.candleL.intensity = lit ? N.env.candle * flick : 0.25;
  N.flame.scale.set(0.95, 1.9 * flick, 0.95);
  N.flame.visible = lit;
  N.flameCore.visible = lit;
  N.flameHalo.visible = lit;
  N.flameHalo.material.opacity = 0.72 + flick * 0.2;

  // Figuras de sombra
  const fwd = new THREE.Vector3();
  cam.getWorldDirection(fwd);
  const minR = [99, 5, 4.2, 3.4, 2.4][Math.max(0, -level)] ?? 99;
  N.shadows.forEach(f => {
    if (!f.g.visible) return;
    f.g.position.set(Math.cos(f.ang) * f.rad, 0, Math.sin(f.ang) * f.rad);
    f.g.lookAt(0, 0, 1.4);
    const dir = new THREE.Vector3(f.g.position.x - cam.position.x, 1.5, f.g.position.z - cam.position.z).normalize();
    const seen = dir.dot(fwd) > 0.5;
    if (!seen && f.rad > minR) f.rad -= dt * 0.35;
    f.g.rotation.z = seen ? 0 : Math.sin(t * 2 + f.i) * 0.035;
  });

  N.eyes.forEach(ey => {
    if (!ey.g.visible) return;
    ey.next -= dt;
    if (ey.next < 0) { ey.next = rand(1.5, 6); ey.blink = 0.15; }
    ey.blink = Math.max(0, ey.blink - dt);
    ey.g.scale.y = ey.blink > 0 ? 0.05 : 1;
  });

  // Luciérnagas de esperanza y brasas del abismo
  if (N.env.parts > 0.02) {
    const pa = N.parts.geometry.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      pa.setY(i, pa.getY(i) + Math.sin(t + i) * dt * 0.11);
      pa.setX(i, pa.getX(i) + Math.cos(t * 0.7 + i) * dt * 0.11);
    }
    pa.needsUpdate = true;
  }
  if (N.env.embers > 0.02) {
    const ea = N.embers.geometry.attributes.position;
    for (let i = 0; i < ea.count; i++) {
      let ey = ea.getY(i) + dt * (0.45 + (i % 5) * 0.12);
      if (ey > 5) ey = 0.1;
      ea.setY(i, ey);
      ea.setX(i, ea.getX(i) + Math.sin(t * 1.4 + i) * dt * 0.16);
    }
    ea.needsUpdate = true;
  }

  // Puerta y haz de luz de salida
  const target = N.doorOpen > 0 ? -1.95 : 0;
  N.doorPivot.rotation.y = lerp(N.doorPivot.rotation.y, target, 1 - Math.exp(-dt * 1.5));
  if (N.doorOpen > 0) {
    N.doorOpen += dt;
    N.doorGlowMat.color.setRGB(1, 0.98, 0.9);
    N.doorBeam.material.opacity = Math.min(0.45, N.doorOpen * 0.22);
  }
}
