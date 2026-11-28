import * as THREE from 'three';
import { BOOKS } from './books.js';
import { QUESTIONS, TOPICS } from './questions.js';
import { SFX } from './audio.js';

/* ===================== utilidades ===================== */
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
function renderMath(el) {
  if (window.renderMathInElement) {
    try {
      window.renderMathInElement(el, {
        delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
        throwOnError: false
      });
    } catch (e) { /* ignore */ }
  }
}
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rep) t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 4;
  return t;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({
  color, roughness: o.r ?? 0.8, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, map: o.map ?? null,
  transparent: o.tr ?? false, opacity: o.op ?? 1
});
function box(parent, w, h, d, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.material || mat(color, o));
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
}
function cyl(parent, rt, rb, h, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 16), o.material || mat(color, o));
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
}
function sph(parent, r, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 16, o.seg || 16), o.material || mat(color, o));
  m.position.set(x, y, z); m.castShadow = o.cast ?? false; m.receiveShadow = false; parent.add(m); return m;
}
const glowTex = canvasTex(64, 64, g => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});

/* ===================== renderer ===================== */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

/* ===================== estado global ===================== */
let state = 'menu'; // menu, room, reading, confirm, sleeping, night, end
const keys = {};
const read = new Array(8).fill(false);
let activeScene, activeCam;

/* ===================================================================
   HABITACIÓN (tercera persona)
   =================================================================== */
const R = {
  scene: new THREE.Scene(),
  cam: new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 60),
  obst: [], books: [], bedBox: { x0: -4.3, x1: -2.3, z0: -5, z1: -1.65 },
  yaw: 0.15, pitch: 0.38, dist: 4.6,
  player: null, near: { type: null, i: -1 }
};

function buildRoom() {
  const s = R.scene;
  s.background = new THREE.Color(0x141428);

  // luces
  s.add(new THREE.HemisphereLight(0xb8c4ff, 0x6b5238, 1.9));
  const moon = new THREE.DirectionalLight(0x8ea4ff, 1.1);
  moon.position.set(0, 6, -8); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
  Object.assign(moon.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 20 });
  s.add(moon); s.add(moon.target);

  // texturas
  const wood = canvasTex(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      const l = 38 + Math.random() * 8;
      g.fillStyle = `hsl(28,45%,${l}%)`; g.fillRect(0, i * h / 8, w, h / 8);
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(0, i * h / 8, w, h / 8);
      for (let k = 0; k < 14; k++) { g.strokeStyle = 'rgba(60,30,10,.18)'; g.beginPath(); const y = i * h / 8 + Math.random() * h / 8; g.moveTo(0, y); g.lineTo(w, y + rand(-2, 2)); g.stroke(); }
    }
  }, [3, 3]);
  const paper = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c9b48d'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, 0, 16, h); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(120,90,50,.25)'; g.beginPath(); g.arc(rand(0, w), rand(0, h), 2, 0, 7); g.fill(); }
  }, [3, 1]);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xffffff, { map: wood, r: 0.7 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const wm = mat(0xffffff, { map: paper, r: 0.95 });
  const wallDefs = [[0, 1.6, -5, 0], [0, 1.6, 5, Math.PI], [-5, 1.6, 0, Math.PI / 2], [5, 1.6, 0, -Math.PI / 2]];
  wallDefs.forEach(([x, y, z, ry]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.2), wm); w.position.set(x, y, z); w.rotation.y = ry; w.receiveShadow = true; s.add(w); });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xd8cfc0, { r: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.2; s.add(ceil);
  // zócalo
  box(s, 10, 0.18, 0.05, 0x5a3b22, 0, 0.09, -4.97, { cast: false }); box(s, 10, 0.18, 0.05, 0x5a3b22, 0, 0.09, 4.97, { cast: false });
  box(s, 0.05, 0.18, 10, 0x5a3b22, -4.97, 0.09, 0, { cast: false }); box(s, 0.05, 0.18, 10, 0x5a3b22, 4.97, 0.09, 0, { cast: false });

  // ventana con luna
  box(s, 1.9, 1.5, 0.08, 0x4a3320, 0, 1.9, -4.96);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.3), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1030'); gr.addColorStop(1, '#2a3a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) g.fillRect(rand(0, w), rand(0, h * .8), 1.5, 1.5);
    g.fillStyle = '#f6f0c8'; g.beginPath(); g.arc(88, 36, 14, 0, 7); g.fill(); g.fillStyle = '#2a3a7a'; g.beginPath(); g.arc(94, 32, 12, 0, 7); g.fill();
  }) }));
  glass.position.set(0, 1.9, -4.9); s.add(glass);
  box(s, 0.04, 1.3, 0.04, 0x4a3320, 0, 1.9, -4.88); box(s, 1.7, 0.04, 0.04, 0x4a3320, 0, 1.9, -4.88);
  box(s, 0.35, 1.7, 0.1, 0x8a2f3a, -1.15, 1.85, -4.88); box(s, 0.35, 1.7, 0.1, 0x8a2f3a, 1.15, 1.85, -4.88);
  const moonL = new THREE.PointLight(0x7f95ff, 6, 9, 2); moonL.position.set(0, 2, -3.8); s.add(moonL);

  // alfombra
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.02, 40), mat(0x7a2f4d, { r: 1 }));
  rug.position.set(0, 0.011, 0.6); rug.receiveShadow = true; s.add(rug);
  const rug2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.025, 40), mat(0xe5c27a, { r: 1 })); rug2.position.set(0, 0.013, 0.6); s.add(rug2);

  // CAMA
  const bx = -3.3;
  box(s, 2.0, 0.35, 3.3, 0x6d4326, bx, 0.25, -3.35);
  box(s, 1.9, 0.22, 3.1, 0xf2f2f2, bx, 0.53, -3.35);
  box(s, 1.92, 0.12, 2.0, 0x2e5fa8, bx, 0.68, -2.6);
  box(s, 0.9, 0.16, 0.5, 0xffffff, bx, 0.72, -4.55);
  box(s, 2.0, 1.1, 0.1, 0x6d4326, bx, 0.8, -4.95);
  box(s, 2.0, 0.5, 0.1, 0x6d4326, bx, 0.5, -1.7);
  R.obst.push({ x0: -4.3, x1: -2.3, z0: -5, z1: -1.65 });

  // mesita de noche
  box(s, 0.6, 0.6, 0.6, 0x7b4f2e, -1.7, 0.3, -4.6);
  R.obst.push({ x0: -2.0, x1: -1.4, z0: -4.9, z1: -4.3 });
  cyl(s, 0.07, 0.1, 0.12, 0x222244, -1.9, 0.66, -4.7);
  sph(s, 0.1, 0xfff1c0, -1.9, 0.8, -4.7, { material: new THREE.MeshBasicMaterial({ color: 0xfff1c0 }) });
  const nl = new THREE.PointLight(0xffd9a0, 6, 6, 2); nl.position.set(-1.9, 0.9, -4.6); s.add(nl);

  // ESCRITORIO
  box(s, 2.4, 0.08, 1.1, 0x8a5a35, 2.8, 0.78, -4.3);
  [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([dx, dz]) => box(s, 0.08, 0.76, 0.08, 0x5e3a20, 2.8 + dx, 0.38, -4.3 + dz));
  box(s, 0.9, 0.5, 0.9, 0x7b4f2e, 3.5, 0.5, -4.3 - 0.0, { cast: false }).visible = false;
  R.obst.push({ x0: 1.6, x1: 4.0, z0: -4.85, z1: -3.75 });
  // lámpara de escritorio
  cyl(s, 0.12, 0.15, 0.04, 0x333333, 3.6, 0.84, -4.55); cyl(s, 0.015, 0.015, 0.5, 0x333333, 3.6, 1.08, -4.55);
  const shade = cyl(s, 0.05, 0.2, 0.2, 0xe5a43c, 3.6, 1.36, -4.5, { e: 0x7a4a10, seg: 20 });
  const dl = new THREE.PointLight(0xffd08a, 14, 12, 2); dl.position.set(3.6, 1.25, -4.4); dl.castShadow = false; s.add(dl);
  // cuaderno y lápices decorativos
  box(s, 0.35, 0.02, 0.45, 0xeeeeee, 2.2, 0.83, -4.3).rotation.y = 0.3;
  cyl(s, 0.04, 0.04, 0.12, 0xaa3333, 1.9, 0.88, -4.55);
  // SILLA
  box(s, 0.55, 0.06, 0.55, 0x7b4f2e, 2.8, 0.48, -3.2); box(s, 0.55, 0.6, 0.06, 0x7b4f2e, 2.8, 0.82, -2.95);
  [[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]].forEach(([dx, dz]) => box(s, 0.05, 0.48, 0.05, 0x5e3a20, 2.8 + dx, 0.24, -3.2 + dz));
  R.obst.push({ x0: 2.5, x1: 3.1, z0: -3.5, z1: -2.9 });

  // ESTANTERÍA (pared derecha)
  const sx = 4.65;
  box(s, 0.04, 2.5, 4.0, 0x5a3b22, 4.9, 1.25, 0, { cast: false }); // fondo
  box(s, 0.5, 2.5, 0.06, 0x6d4326, sx, 1.25, -2);
  box(s, 0.5, 2.5, 0.06, 0x6d4326, sx, 1.25, 2);
  [0.05, 0.85, 1.45, 2.05, 2.5].forEach(y => box(s, 0.5, 0.05, 4.0, 0x6d4326, sx, y, 0));
  const cols = [0xa83232, 0x2f5fa0, 0x3c8a4a, 0xc99b2a, 0x6b3a8a, 0x2a8a8a, 0x8a5a2a];
  for (let b = 0; b < 50; b++) {
    const lvl = [0.9, 1.5, 2.1][b % 3]; const z = -1.9 + (b / 50) * 3.8;
    if ((Math.abs(z + 1.1) < 0.3 && lvl === 0.9) || (Math.abs(z - 0.9) < 0.3 && lvl === 1.5)) continue; // huecos para libros
    const h = rand(0.25, 0.45);
    box(s, 0.3, h, 0.06, cols[Math.floor(rand(0, cols.length))], sx, lvl + h / 2 + 0.02, z, { cast: false });
  }
  R.obst.push({ x0: 4.35, x1: 5, z0: -2.05, z1: 2.05 });

  // COFRE DE JUGUETES
  box(s, 1.1, 0.5, 0.6, 0x3c6e9a, -4.2, 0.25, 2.8); box(s, 1.12, 0.08, 0.62, 0x2b4f70, -4.2, 0.54, 2.8);
  R.obst.push({ x0: -4.75, x1: -3.65, z0: 2.5, z1: 3.1 });
  // juguetes
  sph(s, 0.17, 0xd9453d, -2.9, 0.17, 3.6, { cast: true }); box(s, 0.25, 0.25, 0.25, 0x4aa14a, -3.2, 0.125, 3.9).rotation.y = 0.5;
  cyl(s, 0.0, 0.18, 0.35, 0xe5c33a, -2.5, 0.18, 4.2, { seg: 4 });

  // pósters
  [[-4.93, 2.0, -0.3, Math.PI / 2, '#16213e', 'planeta'], [-4.93, 1.7, 1.2, Math.PI / 2, '#2e1a3f', 'estrellas']].forEach(([x, y, z, ry, bg, kind]) => {
    const tex = canvasTex(128, 160, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      if (kind === 'planeta') { g.fillStyle = '#e59a3a'; g.beginPath(); g.arc(64, 70, 30, 0, 7); g.fill(); g.strokeStyle = '#f6dca0'; g.lineWidth = 4; g.beginPath(); g.ellipse(64, 70, 52, 12, -0.4, 0, 7); g.stroke(); }
      else { g.fillStyle = '#ffe9a0'; for (let i = 0; i < 25; i++) g.fillRect(rand(5, 120), rand(5, 150), 3, 3); }
      g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(kind.toUpperCase(), 22, 148);
    });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({ map: tex })); p.position.set(x + 0.02, y, z); p.rotation.y = ry; s.add(p);
  });
  // reloj de pared
  const clk = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshBasicMaterial({ color: 0xf2eed8 })); clk.position.set(-2, 2.7, -4.96); s.add(clk);
  R.clockHand = box(s, 0.015, 0.16, 0.01, 0x111111, -2, 2.74, -4.95, { cast: false });

  // LIBROS interactivos
  const bookPos = [
    [3.0, 0.86, -4.3, 0.3],       // 1 escritorio
    [-1.7, 0.64, -4.6, -0.4],     // 2 mesita
    [4.6, 0.93, -1.1, Math.PI / 2],   // 3 estante
    [4.6, 1.53, 0.9, Math.PI / 2],    // 4 estante alto
    [0.4, 0.05, 1.1, 0.7],        // 5 alfombra
    [-4.2, 0.62, 2.8, -0.2],      // 6 cofre
    [-3.3, 0.78, -2.5, 0.2],      // 7 cama
    [0.0, 0.05, -4.1, 1.2],       // 8 bajo ventana
  ];
  BOOKS.forEach((bk, i) => {
    const g = new THREE.Group();
    const [x, y, z, ry] = bookPos[i];
    g.position.set(x, y, z); g.rotation.y = ry;
    box(g, 0.34, 0.07, 0.46, bk.color, 0, 0.035, 0);
    box(g, 0.3, 0.05, 0.44, 0xf4ecd0, 0.015, 0.035, 0.01, { cast: false });
    box(g, 0.04, 0.075, 0.46, bk.color, -0.16, 0.036, 0, { cast: false });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe3a0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9 }));
    halo.scale.set(1.0, 1.0, 1); halo.position.y = 0.25; g.add(halo);
    const pl = new THREE.PointLight(0xffe3a0, 1.8, 2.2, 2); pl.position.y = 0.3; g.add(pl);
    s.add(g);
    R.books.push({ g, halo, pl, x, z, y, i });
  });

  // JUGADOR (niño)
  R.player = makeKid();
  R.player.g.position.set(0.5, 0, 2.6);
  s.add(R.player.g);
}

function makeKid() {
  const g = new THREE.Group();
  const skin = 0xf1c9a5;
  const torso = cyl(g, 0.2, 0.22, 0.5, 0x4a78c2, 0, 0.78, 0, { cast: true });
  const head = sph(g, 0.21, skin, 0, 1.2, 0, { cast: true, seg: 20 });
  const hair = sph(g, 0.225, 0x4b2e1a, 0, 1.25, -0.03, { cast: true, seg: 20 }); hair.scale.set(1, 0.85, 1);
  sph(g, 0.03, 0x111111, -0.08, 1.2, 0.19); sph(g, 0.03, 0x111111, 0.08, 1.2, 0.19);
  const mk = (x, y, w, h, c) => { const p = new THREE.Group(); p.position.set(x, y, 0); const m = box(p, w, h, w, c, 0, -h / 2, 0); g.add(p); return p; };
  const legL = mk(-0.09, 0.55, 0.12, 0.5, 0x2b3f74), legR = mk(0.09, 0.55, 0.12, 0.5, 0x2b3f74);
  const armL = mk(-0.27, 0.98, 0.1, 0.4, 0x4a78c2), armR = mk(0.27, 0.98, 0.1, 0.4, 0x4a78c2);
  return { g, legL, legR, armL, armR, phase: 0 };
}

function collides(x, z) {
  const r = 0.3;
  if (Math.abs(x) > 4.6 || Math.abs(z) > 4.6) return true;
  for (const o of R.obst) if (x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r) return true;
  return false;
}
function distToBox(x, z, b) {
  const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1);
  return Math.hypot(dx, dz);
}

let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
addEventListener('pointerup', () => dragging = false);
addEventListener('pointermove', e => {
  if (dragging && (state === 'room' || state === 'menu')) {
    R.yaw -= (e.clientX - lastX) * 0.005; R.pitch = clamp(R.pitch + (e.clientY - lastY) * 0.004, 0.12, 1.0);
    lastX = e.clientX; lastY = e.clientY;
  }
});

function updateRoom(dt, t) {
  const p = R.player;
  if (state === 'menu') { R.yaw += dt * 0.12; }
  let moving = false;
  if (state === 'room') {
    const fw = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const rt = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    if (fw || rt) {
      const sy = Math.sin(R.yaw), cy = Math.cos(R.yaw);
      let dx = -sy * fw + cy * rt, dz = -cy * fw - sy * rt;
      const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      const sp = 2.7 * dt, pos = p.g.position;
      if (!collides(pos.x + dx * sp, pos.z)) pos.x += dx * sp;
      if (!collides(pos.x, pos.z + dz * sp)) pos.z += dz * sp;
      const target = Math.atan2(dx, dz);
      let diff = target - p.g.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      p.g.rotation.y += diff * Math.min(1, dt * 12);
      moving = true;
    }
  }
  p.phase += moving ? dt * 9 : 0;
  const sw = moving ? Math.sin(p.phase) * 0.7 : 0;
  p.legL.rotation.x = sw; p.legR.rotation.x = -sw; p.armL.rotation.x = -sw * 0.8; p.armR.rotation.x = sw * 0.8;
  p.g.position.y = moving ? Math.abs(Math.sin(p.phase)) * 0.03 : 0;

  // cámara
  const tp = p.g.position;
  const cp = Math.cos(R.pitch), sp2 = Math.sin(R.pitch);
  let cx = tp.x + Math.sin(R.yaw) * R.dist * cp, cz = tp.z + Math.cos(R.yaw) * R.dist * cp;
  let cyy = tp.y + 1.1 + R.dist * sp2;
  cx = clamp(cx, -4.7, 4.7); cz = clamp(cz, -4.7, 4.7); cyy = clamp(cyy, 0.6, 3.0);
  R.cam.position.lerp(new THREE.Vector3(cx, cyy, cz), Math.min(1, dt * 10));
  R.cam.lookAt(tp.x, tp.y + 1.0, tp.z);

  // libros
  R.books.forEach(b => {
    b.halo.position.y = 0.28 + Math.sin(t * 2 + b.i) * 0.05;
    const on = !read[b.i];
    b.halo.material.opacity = on ? 0.75 + Math.sin(t * 3 + b.i) * 0.2 : 0.18;
    b.pl.intensity = on ? 1.8 : 0.3;
  });
  if (R.clockHand) R.clockHand.rotation.z = -t * 0.3;

  // interacción cercana
  R.near = { type: null, i: -1 };
  if (state === 'room') {
    let best = 1.7;
    R.books.forEach(b => { const d = Math.hypot(b.x - tp.x, b.z - tp.z); if (d < best) { best = d; R.near = { type: 'book', i: b.i }; } });
    if (R.near.type === null && distToBox(tp.x, tp.z, R.bedBox) < 0.85) R.near = { type: 'bed', i: -1 };
  }
  const pr = $('prompt');
  if (R.near.type === 'book') { pr.textContent = `[E] Leer: ${BOOKS[R.near.i].title}${read[R.near.i] ? ' ✓' : ''}`; pr.classList.remove('hidden'); }
  else if (R.near.type === 'bed') { pr.textContent = '[E] Acostarse y dormir 🌙'; pr.classList.remove('hidden'); }
  else pr.classList.add('hidden');
}

/* ===== libros UI ===== */
let curBook = 0, curPage = 0;
function openBook(i) {
  state = 'reading'; curBook = i; curPage = 0;
  $('bookUI').classList.remove('hidden'); $('prompt').classList.add('hidden');
  $('bookTitle').textContent = `📖 ${BOOKS[i].title}`;
  showPage(); SFX.page();
  if (!read[i]) { read[i] = true; SFX.bookGlow(); updateBookCount(); }
}
function showPage() {
  const b = BOOKS[curBook];
  $('bookBody').innerHTML = b.pages[curPage];
  renderMath($('bookBody')); $('bookBody').scrollTop = 0;
  $('bookPage').textContent = `Página ${curPage + 1} / ${b.pages.length}`;
  $('bookPrev').disabled = curPage === 0; $('bookNext').disabled = curPage === b.pages.length - 1;
}
function closeBook() { if (state !== 'reading') return; $('bookUI').classList.add('hidden'); state = 'room'; SFX.page(); }
function updateBookCount() {
  const n = read.filter(Boolean).length; $('bc').textContent = n;
  if (n === 8) $('objective').innerHTML = '✨ Has leído todos los libros. Ve a la cama y descansa… si te atreves.';
}
$('bookClose').onclick = closeBook;
$('bookPrev').onclick = () => { if (curPage > 0) { curPage--; showPage(); SFX.page(); } };
$('bookNext').onclick = () => { if (curPage < BOOKS[curBook].pages.length - 1) { curPage++; showPage(); SFX.page(); } };
$('prompt').onclick = () => interact();

function interact() {
  if (state !== 'room') return;
  if (R.near.type === 'book') openBook(R.near.i);
  else if (R.near.type === 'bed') {
    const n = read.filter(Boolean).length;
    if (n < 8) {
      state = 'confirm';
      $('confirmText').textContent = `Solo has leído ${n} de 8 libros. En la pesadilla no podrás consultarlos. ¿Quieres dormir ya?`;
      $('confirm').classList.remove('hidden');
    } else goSleep();
  }
}
$('confirmNo').onclick = () => { $('confirm').classList.add('hidden'); state = 'room'; };
$('confirmYes').onclick = () => { $('confirm').classList.add('hidden'); goSleep(); };

addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyE' || e.code === 'Enter') { if (state === 'room') interact(); else if (state === 'reading') closeBook(); }
  if (e.code === 'Escape') { if (state === 'reading') closeBook(); if (state === 'confirm') $('confirmNo').click(); }
  if (state === 'reading') {
    if (e.code === 'ArrowRight') $('bookNext').click();
    if (e.code === 'ArrowLeft') $('bookPrev').click();
  }
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => keys[e.code] = false);

/* ===================================================================
   TRANSICIÓN
   =================================================================== */
const lidT = $('lidT'), lidB = $('lidB');
function lids(pct, secs = 1.2) {
  lidT.style.transition = lidB.style.transition = `height ${secs}s ease-in-out`;
  lidT.style.height = lidB.style.height = pct + '%';
}
async function goSleep() {
  state = 'sleeping';
  $('hudRoom').classList.add('hidden'); $('prompt').classList.add('hidden');
  SFX.sleep();
  // el niño se acerca a la cama visualmente: simple fade de párpados con parpadeos
  lids(30, 1.4); await sleep(1500);
  lids(8, 0.9); await sleep(1000);
  lids(40, 1.2); await sleep(1300);
  lids(18, 0.8); await sleep(900);
  lids(50.5, 1.8); await sleep(2000);
  const st = $('sleepText'); st.classList.remove('hidden'); st.textContent = 'Duermes…'; await sleep(2200);
  st.textContent = 'Algo te observa en la oscuridad…'; SFX.stop(); await sleep(2600);
  st.classList.add('hidden');
  startNightmare();
}

/* ===================================================================
   MUNDO DE LAS PESADILLAS (primera persona)
   =================================================================== */
const N = {
  scene: new THREE.Scene(),
  cam: new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 80),
  creature: null, shadows: [], eyes: [], silhouettes: [], hope: {}, door: null,
  look: { yaw: 0, pitch: 0, tx: 0, ty: 0 }, wake: 0, talking: false, lunge: 0, doorOpen: 0, shake: 0,
  env: { fog: 0.085, amb: 0.45, candle: 14, door: 0, parts: 0, red: 0, doorGlow: 0.1 }
};
let level = 0, asked = 0, correctCount = 0;

function buildNight() {
  const s = N.scene;
  s.fog = new THREE.FogExp2(0x07070c, 0.085);
  s.background = new THREE.Color(0x07070c);

  N.amb = new THREE.AmbientLight(0x8890b0, 0.45); s.add(N.amb);
  N.candleL = new THREE.PointLight(0xffa550, 14, 22, 2); N.candleL.position.set(-0.4, 1.12, 0.1); N.candleL.castShadow = true; N.candleL.shadow.mapSize.set(512, 512); s.add(N.candleL);
  N.redL = new THREE.PointLight(0xff1010, 0, 12, 2); N.redL.position.set(0, 0.3, -1.2); s.add(N.redL);
  N.doorL = new THREE.PointLight(0xffe6b0, 0, 40, 2); N.doorL.position.set(5.5, 2, -9.5); s.add(N.doorL);

  const stone = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2a2724'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { const v = Math.floor(rand(20, 70)); g.fillStyle = `rgb(${v},${v - 3},${v - 6})`; g.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 4)); }
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(rand(0, w), rand(0, h)); for (let k = 0; k < 5; k++) g.lineTo(rand(0, w), rand(0, h)); g.stroke(); }
  }, [14, 14]);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), mat(0xffffff, { map: stone, r: 0.95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const wallM = mat(0xffffff, { map: stone, r: 1 }); wallM.side = THREE.BackSide;
  s.add(new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 14, 32, 1, true), wallM)).position.y = 7;
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(30, 24), mat(0x050505)); ceil.rotation.x = Math.PI / 2; ceil.position.y = 12; s.add(ceil);

  // estructuras deterioradas
  for (let i = 0; i < 18; i++) {
    const a = rand(0, Math.PI * 2), rr = rand(8, 20), h = rand(3, 10);
    const p = box(s, rand(0.6, 1.4), h, rand(0.6, 1.4), 0x3a3631, Math.cos(a) * rr, h / 2 - rand(0, 1), Math.sin(a) * rr, { r: 1 });
    p.rotation.set(rand(-0.12, 0.12), rand(0, 3), rand(-0.12, 0.12));
  }
  for (let i = 0; i < 4; i++) { // arcos rotos
    const a = (i / 4) * Math.PI * 2 + 0.5, rr = 14; const gx = Math.cos(a) * rr, gz = Math.sin(a) * rr;
    const ag = new THREE.Group(); ag.position.set(gx, 0, gz); ag.rotation.y = -a + Math.PI / 2;
    box(ag, 0.9, 7, 0.9, 0x38342f, -2, 3.5, 0, { r: 1 }); box(ag, 0.9, 5, 0.9, 0x38342f, 2, 2.5, 0, { r: 1 });
    box(ag, 5.4, 0.8, 0.9, 0x38342f, 0.2, 7.1, 0, { r: 1 }).rotation.z = 0.08; s.add(ag);
  }
  // cadenas colgando
  for (let i = 0; i < 14; i++) {
    const a = rand(0, 6.28), rr = rand(4, 12);
    const c = cyl(s, 0.03, 0.03, rand(4, 8), 0x3a3a3a, Math.cos(a) * rr, 8, Math.sin(a) * rr, { m: 0.6, r: 0.5, seg: 5 }); c.position.y = 12 - c.geometry.parameters.height / 2;
  }

  // MESA
  const woodT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a3322'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(20,10,0,${rand(.1, .4)})`; g.beginPath(); const y = rand(0, h); g.moveTo(0, y); g.lineTo(w, y + rand(-6, 6)); g.stroke(); } }, [2, 1]);
  const tm = mat(0xffffff, { map: woodT, r: 0.9 });
  box(s, 3.2, 0.12, 1.6, 0, 0, 0.78, 0, { material: tm });
  [[-1.45, -0.65], [1.45, -0.65], [-1.45, 0.65], [1.45, 0.65]].forEach(([x, z]) => box(s, 0.12, 0.72, 0.12, 0x3a2818, x, 0.36, z));
  // vela
  cyl(s, 0.045, 0.05, 0.28, 0xe8dcc0, -0.4, 0.98, 0.1, { seg: 10 });
  N.flame = sph(s, 0.035, 0xffd27a, -0.4, 1.15, 0.1, { material: new THREE.MeshBasicMaterial({ color: 0xffc060 }) }); N.flame.scale.set(1, 1.7, 1);
  const fh = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffa040, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); fh.scale.set(0.6, 0.6, 1); fh.position.set(-0.4, 1.15, 0.1); s.add(fh);
  // objetos viejos sobre la mesa
  cyl(s, 0.2, 0.17, 0.03, 0xaaa89a, 0.7, 0.86, 0.2, { m: 0.3 }); cyl(s, 0.07, 0.06, 0.12, 0x6a5a48, 0.9, 0.9, -0.3);
  box(s, 0.3, 0.05, 0.4, 0x3a1818, -1.0, 0.87, -0.2).rotation.y = 0.6;

  // PROPS DE ESPERANZA
  const teddy = new THREE.Group(); teddy.position.set(-0.95, 0.84, 0.45);
  sph(teddy, 0.12, 0x8b5a2b, 0, 0.14, 0); sph(teddy, 0.09, 0x8b5a2b, 0, 0.3, 0); sph(teddy, 0.035, 0x8b5a2b, -0.07, 0.37, 0); sph(teddy, 0.035, 0x8b5a2b, 0.07, 0.37, 0);
  sph(teddy, 0.04, 0xd8b080, 0, 0.28, 0.08); sph(teddy, 0.015, 0x111111, -0.035, 0.32, 0.08); sph(teddy, 0.015, 0x111111, 0.035, 0.32, 0.08);
  sph(teddy, 0.05, 0x8b5a2b, -0.13, 0.17, 0.02); sph(teddy, 0.05, 0x8b5a2b, 0.13, 0.17, 0.02);
  teddy.rotation.y = 0.4; teddy.visible = false; s.add(teddy); N.hope.teddy = teddy;

  const frame = new THREE.Group(); frame.position.set(0.15, 0.84, -0.3);
  box(frame, 0.4, 0.3, 0.03, 0x6d4326, 0, 0.17, 0); frame.rotation.y = 0.15;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshBasicMaterial({ map: canvasTex(136, 96, (g, w, h) => {
    g.fillStyle = '#e9d6a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e5fa8'; g.fillRect(8, 56, 60, 28); g.fillStyle = '#fff'; g.fillRect(8, 50, 60, 10);
    g.fillStyle = '#112'; g.fillRect(84, 12, 40, 36); g.fillStyle = '#f6f0c8'; g.beginPath(); g.arc(112, 24, 6, 0, 7); g.fill();
    g.fillStyle = '#8a5a35'; g.fillRect(80, 60, 50, 6);
  }) })); pic.position.set(0, 0.17, 0.02); frame.add(pic);
  frame.visible = false; s.add(frame); N.hope.frame = frame;

  const lamp = new THREE.Group(); lamp.position.set(1.0, 0.84, 0.35);
  cyl(lamp, 0.09, 0.12, 0.05, 0x555555, 0, 0.03, 0); sph(lamp, 0.12, 0xfff0c0, 0, 0.2, 0, { material: new THREE.MeshBasicMaterial({ color: 0xfff0c0 }) });
  const ll = new THREE.PointLight(0xffe2a0, 8, 14, 2); ll.position.y = 0.3; lamp.add(ll); lamp.userData.light = ll;
  lamp.visible = false; s.add(lamp); N.hope.lamp = lamp;

  // partículas luciérnagas
  const pg = new THREE.BufferGeometry(); const pn = 140, arr = new Float32Array(pn * 3);
  for (let i = 0; i < pn; i++) { arr[i * 3] = rand(-5, 5); arr[i * 3 + 1] = rand(0.5, 4); arr[i * 3 + 2] = rand(-6, 3); }
  pg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  N.parts = new THREE.Points(pg, new THREE.PointsMaterial({ map: glowTex, color: 0xffe9a0, size: 0.18, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.add(N.parts);

  // PUERTA de salida
  const door = new THREE.Group(); door.position.set(5.5, 0, -9.5); door.rotation.y = Math.atan2(-5.5, 11);
  box(door, 0.3, 4.6, 0.4, 0x2a2018, -1.35, 2.3, 0); box(door, 0.3, 4.6, 0.4, 0x2a2018, 1.35, 2.3, 0); box(door, 3.0, 0.3, 0.4, 0x2a2018, 0, 4.55, 0);
  N.doorGlowMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 4.4), N.doorGlowMat); gl.position.set(0, 2.2, -0.1); door.add(gl);
  const pivot = new THREE.Group(); pivot.position.set(-1.2, 0, 0.1); door.add(pivot);
  box(pivot, 2.4, 4.4, 0.12, 0x5a3b22, 1.2, 2.2, 0); box(pivot, 0.1, 0.1, 0.1, 0xd8b040, 2.1, 2.1, 0.1, { m: 0.8 });
  N.doorPivot = pivot; s.add(door);

  // CRIATURA
  buildCreature();

  // figuras de sombra
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Group();
    const bm = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1 });
    cyl(f, 0.18, 0.3, 1.9, 0, 0, 0.95, 0, { material: bm, seg: 8 }); sph(f, 0.2, 0, 0, 2.05, 0, { material: bm }).scale.set(0.8, 1.2, 0.8);
    const em = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff2020 : 0xffffff, fog: false });
    sph(f, 0.03, 0, -0.07, 2.1, 0.14, { material: em }); sph(f, 0.03, 0, 0.07, 2.1, 0.14, { material: em });
    box(f, 0.07, 1.6, 0.07, 0x000000, -0.35, 1.2, 0, { material: bm }); box(f, 0.07, 1.6, 0.07, 0x000000, 0.35, 1.2, 0, { material: bm });
    f.visible = false;
    s.add(f);
    N.shadows.push({ g: f, ang: (i / 9) * Math.PI * 2 + rand(-0.3, 0.3), rad: rand(7, 12), i });
  }
  // ojos observando
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group(); const a = rand(0, 6.28), rr = rand(8, 18);
    g.position.set(Math.cos(a) * rr, rand(0.6, 4), Math.sin(a) * rr);
    const m = new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xffd040 : 0xff3030, fog: false });
    sph(g, 0.06, 0, -0.14, 0, 0, { material: m, seg: 8 }); sph(g, 0.06, 0, 0.14, 0, 0, { material: m, seg: 8 });
    g.lookAt(0, 1.05, 1.4); g.visible = false; s.add(g); N.eyes.push({ g, next: rand(1, 5), blink: 0 });
  }
  // siluetas en las paredes
  const silTex = canvasTex(128, 256, (g, w, h) => {
    const gr = g.createRadialGradient(64, 128, 5, 64, 128, 110); gr.addColorStop(0, 'rgba(150,25,25,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(64, 60, 18, 26, 0, 0, 7); g.fill(); g.fillRect(52, 80, 24, 100);
    g.lineWidth = 7; g.strokeStyle = '#000'; g.beginPath(); g.moveTo(52, 90); g.lineTo(10, 170); g.moveTo(76, 90); g.lineTo(118, 170); g.moveTo(58, 180); g.lineTo(50, 250); g.moveTo(70, 180); g.lineTo(78, 250); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(55, 55, 6, 4); g.fillRect(68, 55, 6, 4);
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3; const rr = 23.5;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(4, 8), new THREE.MeshBasicMaterial({ map: silTex, transparent: true, depthWrite: false, opacity: 0 }));
    p.position.set(Math.cos(a) * rr, 4.5, Math.sin(a) * rr); p.lookAt(0, 4.5, 0); p.visible = false; s.add(p); N.silhouettes.push(p);
  }
}

function limb(parent, a, b, r, material) {
  const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, len, 8), material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true; parent.add(m); return m;
}
function buildCreature() {
  const c = { g: new THREE.Group(), fingers: [], eyesExtra: [] };
  c.g.position.set(0, 0, -1.8);
  const skin = new THREE.MeshStandardMaterial({ color: 0xb4ae9f, roughness: 0.85 });
  const robe = new THREE.MeshStandardMaterial({ color: 0x0b0a12, roughness: 1 });
  c.skin = skin;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.0, 2.2, 14), robe); body.position.y = 1.1; body.castShadow = true; c.g.add(body);
  const sh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), robe); sh.scale.set(1.3, 0.6, 0.7); sh.position.y = 2.15; c.g.add(sh);
  const neck = cyl(c.g, 0.1, 0.12, 0.5, 0, 0, 2.3, 0, { material: skin, seg: 8 });
  c.head = new THREE.Group(); c.head.position.set(0, 2.75, 0); c.g.add(c.head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), skin); hm.scale.set(0.85, 1.25, 0.9); hm.castShadow = true; c.head.add(hm); c.headMesh = hm;
  c.eyeMat = new THREE.MeshBasicMaterial({ color: 0xffc040, fog: false });
  const eyePos = [[-0.13, 0.1, 0.27], [0.13, 0.1, 0.27], [-0.22, 0.3, 0.2], [0.22, 0.3, 0.2], [0, 0.38, 0.25], [0, -0.02, 0.31]];
  c.eyes = [];
  eyePos.forEach((p, i) => { const e = sph(c.head, i < 2 ? 0.06 : 0.04, 0, p[0], p[1], p[2], { material: c.eyeMat, seg: 10 }); c.eyes.push(e); if (i >= 2) { e.visible = false; c.eyesExtra.push(e); } });
  // boca
  c.mouth = box(c.head, 0.2, 0.025, 0.02, 0x000000, 0, -0.18, 0.3, { material: new THREE.MeshBasicMaterial({ color: 0x050000 }), cast: false });
  c.teeth = new THREE.Group(); c.teeth.position.set(0, -0.18, 0.31); c.head.add(c.teeth);
  for (let i = -5; i <= 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.06, 4), new THREE.MeshBasicMaterial({ color: 0xe8e4d0 })); t.position.set(i * 0.022, -0.02 + (i % 2 ? 0.0 : 0.02), 0); t.rotation.x = Math.PI; c.teeth.add(t); }
  c.teeth.visible = false;
  // brazos largos y manos
  [-1, 1].forEach(sd => {
    const s0 = new THREE.Vector3(sd * 0.7, 2.1, 0), h0 = new THREE.Vector3(sd * 0.5, 0.86, 1.15);
    const mid = new THREE.Vector3(sd * 1.0, 1.2, 0.5);
    limb(c.g, s0, mid, 0.07, skin); limb(c.g, mid, h0, 0.055, skin);
    const hand = new THREE.Group(); hand.position.copy(h0); c.g.add(hand);
    box(hand, 0.14, 0.03, 0.16, 0, 0, 0, 0, { material: skin });
    for (let f = 0; f < 5; f++) {
      const fp = new THREE.Group(); fp.position.set((f - 2) * 0.03, 0.0, 0.08); hand.add(fp);
      const fm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.28, 5), skin); fm.rotation.x = Math.PI / 2; fm.position.z = 0.14; fp.add(fm);
      fp.userData.ph = f * 0.9 + sd; c.fingers.push(fp);
    }
  });
  N.creature = c; N.scene.add(c.g);
}

/* ---------- entorno según nivel ---------- */
const COL = { dark: new THREE.Color(0x000000), mid: new THREE.Color(0x07070c), hope: new THREE.Color(0x7d8fb5) };
function envTarget(L) {
  const t = L / 4;
  const fogCol = t < 0 ? COL.dark.clone().lerp(COL.mid, 1 + t) : COL.mid.clone().lerp(COL.hope, t);
  const ambCol = t < 0 ? new THREE.Color(0x8890b0).lerp(new THREE.Color(0x703030), -t) : new THREE.Color(0x8890b0).lerp(new THREE.Color(0xffe2b0), t);
  return {
    fog: 0.085 - 0.055 * t, fogCol, amb: 0.45 + 1.3 * Math.max(t, 0) - 0.3 * Math.max(-t, 0), ambCol,
    candle: 14 + 10 * t, door: Math.max(0, t) * 90, red: Math.max(0, -t) * 14,
    parts: Math.max(0, t), doorGlow: 0.08 + 0.92 * Math.max(0, t)
  };
}
function applyLevelDiscrete() {
  const L = level;
  N.hope.teddy.visible = L >= 1; N.hope.frame.visible = L >= 2; N.hope.lamp.visible = L >= 3;
  const neg = Math.max(0, -L);
  const nShadows = [0, 2, 4, 6, 9][neg]; N.shadows.forEach((s, i) => s.g.visible = i < nShadows);
  const nEyes = [0, 3, 7, 11, 16][neg]; N.eyes.forEach((e, i) => e.g.visible = i < nEyes);
  N.silhouettes.forEach((p, i) => { p.visible = i < neg * 2; p.material.opacity = Math.min(0.9, 0.3 + neg * 0.2); });
  const c = N.creature;
  c.eyesExtra.forEach((e, i) => e.visible = i < neg);
  c.teeth.visible = L <= -2;
  const t = L / 4;
  c.eyeMat.color.set(L < 0 ? 0xff1818 : L === 0 ? 0xffc040 : 0xbfe8ff);
  c.skin.color.set(L < 0 ? new THREE.Color(0xb4ae9f).lerp(new THREE.Color(0x6a5a5a), -t) : new THREE.Color(0xb4ae9f).lerp(new THREE.Color(0xd8d2c4), t));
  c.targetScale = 1 + (-t) * 0.2;
  c.mouthX = L < 0 ? 1 + neg * 1.1 : Math.max(0.5, 1 + t * -0.4);
  c.mouthY = L < 0 ? 1 + neg * 3 : 1;
  c.headStretch = 1.25 + neg * 0.1;
  SFX.setLevel(L);
}
function updateEnv(dt) {
  const T = envTarget(level), E = N.env, k = 1 - Math.exp(-dt * 1.3);
  E.fog = lerp(E.fog, T.fog, k); E.amb = lerp(E.amb, T.amb, k); E.candle = lerp(E.candle, T.candle, k);
  E.door = lerp(E.door, T.door, k); E.red = lerp(E.red, T.red, k); E.parts = lerp(E.parts, T.parts, k); E.doorGlow = lerp(E.doorGlow, T.doorGlow, k);
  N.scene.fog.density = E.fog; N.scene.fog.color.lerp(T.fogCol, k); N.scene.background.copy(N.scene.fog.color);
  N.amb.intensity = E.amb; N.amb.color.lerp(T.ambCol, k);
  N.redL.intensity = E.red; N.doorL.intensity = E.door + (N.doorOpen > 0 ? N.doorOpen * 150 : 0);
  N.parts.material.opacity = E.parts * 0.9;
  const g = E.doorGlow; N.doorGlowMat.color.setRGB(g, g * 0.92, g * 0.7);
  N.hope.lamp.userData.light.intensity = level >= 3 ? 8 : 0;
}

function updateNight(dt, t) {
  const L = N.look;
  L.yaw = lerp(L.yaw, L.tx * 1.5, 1 - Math.exp(-dt * 4));
  L.pitch = lerp(L.pitch, L.ty * 0.6, 1 - Math.exp(-dt * 4));
  N.wake = Math.min(1, N.wake + dt / 3.5);
  const e = 1 - Math.pow(1 - N.wake, 3);
  const base = lerp(-0.9, 0.2, e);
  const cam = N.cam;
  const sh = N.shake > 0 ? N.shake : 0; N.shake = Math.max(0, N.shake - dt * 1.5);
  cam.rotation.set(base + L.pitch + Math.sin(t * 1.2) * 0.004 + rand(-sh, sh) * 0.05, L.yaw + rand(-sh, sh) * 0.05, rand(-sh, sh) * 0.04, 'YXZ');
  cam.position.set(rand(-sh, sh) * 0.04, 1.05 + Math.sin(t * 1.2) * 0.012, 1.4);

  updateEnv(dt);

  // criatura
  const c = N.creature;
  const tg = c.targetScale ?? 1; const s = lerp(c.g.scale.x, tg, 1 - Math.exp(-dt * 2)); c.g.scale.setScalar(s);
  c.g.rotation.z = Math.sin(t * 0.6) * 0.015;
  c.head.position.y = 2.75 + Math.sin(t * 0.8) * 0.03;
  c.head.rotation.y = Math.sin(t * 0.3) * 0.12 + L.yaw * -0.1; c.head.rotation.z = Math.sin(t * 0.5) * 0.05 + (level < 0 ? Math.sin(t * 0.3) * 0.1 * -level : 0);
  c.headMesh.scale.y = lerp(c.headMesh.scale.y, c.headStretch ?? 1.25, 0.05);
  const mx = c.mouthX ?? 1; let my = c.mouthY ?? 1;
  if (N.talking) my *= 1 + Math.abs(Math.sin(t * 14)) * 2.5;
  c.mouth.scale.set(mx, my, 1); c.teeth.scale.set(mx, 1, 1);
  c.fingers.forEach(f => { f.rotation.x = -Math.max(0, Math.sin(t * 3 + f.userData.ph)) * 0.4; });
  c.blinkT = (c.blinkT ?? 3) - dt; if (c.blinkT < 0) { c.blinkT = rand(2, 6); c.blinkLen = 0.12; }
  c.blinkLen = Math.max(0, (c.blinkLen ?? 0) - dt); c.eyes.forEach(ey => ey.scale.y = c.blinkLen > 0 ? 0.1 : 1);
  if (N.lunge > 0) { // abalanzarse sobre el jugador
    N.lunge += dt; const q = Math.min(1, N.lunge / 1.1);
    c.g.position.z = lerp(-1.8, 0.2, q * q); c.g.position.y = 0; c.head.position.y += q * -0.6;
  }
  // vela
  const flick = 0.9 + 0.1 * Math.sin(t * 13) + rand(-0.05, 0.05);
  N.blackout = Math.max(0, (N.blackout ?? 0) - dt);
  if (level <= -2 && Math.random() < 0.004 * -level) { N.blackout = 0.15; if (Math.random() < 0.5) SFX.blip(); }
  N.candleL.intensity = N.blackout > 0 ? 0.3 : N.env.candle * flick;
  N.flame.scale.set(1, 1.7 * flick, 1); N.flame.visible = N.blackout <= 0;

  // figuras de sombra: se acercan cuando no las miras
  const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
  const minR = [99, 5, 4.2, 3.4, 2.4][Math.max(0, -level)] ?? 99;
  N.shadows.forEach(f => {
    if (!f.g.visible) return;
    f.g.position.set(Math.cos(f.ang) * f.rad, 0, Math.sin(f.ang) * f.rad);
    f.g.lookAt(0, 0, 1.4);
    const dir = new THREE.Vector3(f.g.position.x - cam.position.x, 1.5, f.g.position.z - cam.position.z).normalize();
    const seen = dir.dot(fwd) > 0.5;
    if (!seen && f.rad > minR) f.rad -= dt * 0.35;
    if (seen) f.g.rotation.z = 0; else f.g.rotation.z = Math.sin(t * 2 + f.i) * 0.03;
  });
  N.eyes.forEach(ey => {
    if (!ey.g.visible) return;
    ey.next -= dt; if (ey.next < 0) { ey.next = rand(1.5, 6); ey.blink = 0.15; }
    ey.blink = Math.max(0, ey.blink - dt); ey.g.scale.y = ey.blink > 0 ? 0.05 : 1;
  });
  // luciérnagas
  if (N.env.parts > 0.02) {
    const pa = N.parts.geometry.attributes.position;
    for (let i = 0; i < pa.count; i++) { pa.setY(i, pa.getY(i) + Math.sin(t + i) * dt * 0.1); pa.setX(i, pa.getX(i) + Math.cos(t * 0.7 + i) * dt * 0.1); }
    pa.needsUpdate = true;
  }
  // puerta
  const target = N.doorOpen > 0 ? -1.9 : 0; N.doorPivot.rotation.y = lerp(N.doorPivot.rotation.y, target, 1 - Math.exp(-dt * 1.5));
  if (N.doorOpen > 0) { N.doorOpen += dt; N.doorGlowMat.color.setRGB(1, 1, 1); }
}

/* ---------- escalera HUD ---------- */
function buildLadder() {
  const l = $('ladder'); l.innerHTML = '';
  for (let v = 4; v >= -4; v--) {
    const d = document.createElement('div'); d.className = 'step ' + (v > 0 ? 'up' : v < 0 ? 'down' : 'mid'); d.dataset.v = v;
    d.textContent = v === 4 ? '☀ DESPERTAR' : v === -4 ? '☠ EL ABISMO' : v === 0 ? '● Estás aquí (inicio)' : (v > 0 ? `▲ Escalón +${v}` : `▼ Escalón ${v}`);
    l.appendChild(d);
  }
  updateLadder();
}
function updateLadder() {
  document.querySelectorAll('#ladder .step').forEach(d => d.classList.toggle('active', Number(d.dataset.v) === level));
}
function popup(text, color) {
  const p = $('pop'); p.textContent = text; p.style.color = color; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
}

/* ---------- diálogo de la criatura ---------- */
let skipFn = null;
function say(text, wait = false) {
  return new Promise(res => {
    const box = $('subtitle'), tx = $('subText'), nx = $('subNext');
    box.classList.remove('hidden'); nx.classList.add('hidden'); tx.textContent = '';
    SFX.speak(text);
    let i = 0, done = false; N.talking = true;
    const finish = () => {
      if (done) return; done = true; clearInterval(iv); tx.textContent = text; N.talking = false; skipFn = null;
      if (wait) { nx.classList.remove('hidden'); nx.onclick = () => { nx.classList.add('hidden'); SFX.cancelSpeech(); res(); }; }
      else res();
    };
    const iv = setInterval(() => { i++; tx.textContent = text.slice(0, i); if (i % 3 === 0) SFX.blip(); if (i >= text.length) finish(); }, 30);
    skipFn = finish;
  });
}
$('subtitle').addEventListener('click', () => { if (skipFn) skipFn(); });

/* ---------- preguntas ---------- */
const used = new Set();
function pickQuestion() {
  const target = asked < 3 ? 1 : asked < 7 ? 2 : 3;
  const all = QUESTIONS.map((_, i) => i);
  let pool = all.filter(i => !used.has(i) && QUESTIONS[i].d <= target);
  const exact = pool.filter(i => QUESTIONS[i].d === target);
  if (exact.length && Math.random() < 0.65) pool = exact;
  if (!pool.length) pool = all.filter(i => !used.has(i));
  if (!pool.length) { used.clear(); pool = all; }
  const idx = pool[Math.floor(Math.random() * pool.length)]; used.add(idx); return QUESTIONS[idx];
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const REACT = {
  correct: [
    ['Hmm… correcto. Pero no te confíes, pequeño.', 'Qué molesto. Sube, pues.', 'Tu mente es más afilada de lo que creía.'],
    ['Ascender no te salvará tan fácil…', 'Ya lo sé, ya lo sé… sigue.'],
    ['Esa luz… ¿la ves? Aparta la vista.', 'Esto… esto no debería pasar.'],
    ['¡No! Estás demasiado cerca de la salida…', 'Un escalón más y… no lo permitiré.'],
  ],
  wrong: [
    ['Incorrecto. Baja, baja un poquito más.', 'Qué decepción… desciende.', 'Tu error alimenta mi mundo.'],
    ['Siente cómo se apaga la luz…', 'Más oscuridad para ti, pequeño.'],
    ['Escucha… ¿oyes los susurros? Son tus errores.', 'Ya casi eres mío…'],
    ['Un fallo más y no habrá retorno.', 'Mira a tu alrededor… ya vienen por ti.'],
  ],
};
const pickR = a => a[Math.floor(Math.random() * a.length)];

function ask(q) {
  return new Promise(res => {
    asked++;
    const opts = shuffle(q.opts.map((o, i) => ({ o, ok: i === 0 })));
    $('qMeta').textContent = `PREGUNTA ${asked} · ${TOPICS[q.topic].toUpperCase()} · ${'★'.repeat(q.d)}${'☆'.repeat(3 - q.d)}`;
    $('qText').innerHTML = q.text;
    const cont = $('qOpts'); cont.innerHTML = '';
    $('qFeed').classList.add('hidden'); $('qNext').classList.add('hidden');
    const btns = opts.map(op => {
      const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = op.o; cont.appendChild(b); return b;
    });
    $('quiz').classList.remove('hidden');
    renderMath($('quiz'));
    btns.forEach((b, i) => b.onclick = () => {
      btns.forEach(x => x.disabled = true);
      const ok = opts[i].ok;
      btns.forEach((x, j) => { if (opts[j].ok) x.classList.add('good'); else if (j === i) x.classList.add('bad'); });
      const feed = $('qFeed'); feed.classList.remove('hidden');
      feed.style.borderLeftColor = ok ? '#4f4' : '#f55';
      const correctText = opts.find(o => o.ok).o;
      feed.innerHTML = ok
        ? `<b class="ok">✔ ¡Correcto!</b> Ascendes un escalón.<br><i>Procedimiento:</i> ${q.exp}`
        : `<b class="no">✘ Incorrecto.</b> Desciendes un escalón. La respuesta correcta era: <b>${correctText}</b><br><i>Así se resuelve:</i> ${q.exp}`;
      renderMath(feed);
      if (ok) correctCount++;
      const old = level; level = clamp(level + (ok ? 1 : -1), -4, 4);
      applyLevelDiscrete(); updateLadder();
      if (ok) { SFX.chime(); popup('▲ ASCIENDES', '#ffe9a8'); }
      else { SFX.wrong(); popup('▼ DESCIENDES', '#ff4040'); N.shake = 0.6; }
      if (Math.abs(level) < 4) {
        const lines = REACT[ok ? 'correct' : 'wrong'];
        say(pickR(lines[clamp(Math.abs(level), 0, 3)] ?? lines[0]));
      }
      const nx = $('qNext'); nx.classList.remove('hidden');
      nx.textContent = Math.abs(level) === 4 ? 'Continuar ▶' : 'Siguiente pregunta ▶';
      nx.onclick = () => { $('quiz').classList.add('hidden'); res(); };
    });
  });
}

async function startNightmare() {
  activeScene = N.scene; activeCam = N.cam; state = 'night';
  document.body.classList.add('night');
  level = 0; asked = 0; correctCount = 0; N.wake = 0;
  applyLevelDiscrete(); updateEnv(10);
  SFX.startNight(); buildLadder();
  lids(0, 3.5); // despertar: los párpados se abren
  await sleep(3200);
  $('ladder').classList.remove('hidden');
  await say('Por fin despiertas…', true);
  await say('Estás en mi mundo, pequeño. Aquí viven todas tus pesadillas… y yo soy quien las cuida.', true);
  await say('Solo existe una forma de salir: tu conocimiento. Responde mis preguntas de cálculo integral.', true);
  await say('Frente a ti hay una escalera de ocho escalones. Estás justo en medio. Cada respuesta correcta te hará subir un escalón. Cada error… te hará descender.', true);
  await say('Sube cuatro escalones y despertarás en tu cama. Desciende cuatro… y te quedarás conmigo para siempre.', true);
  await say('No puedes pelear. No puedes huir. Solo puedes pensar. Empecemos.', true);
  $('subtitle').classList.add('hidden');
  while (Math.abs(level) < 4) {
    await ask(pickQuestion());
  }
  if (level >= 4) victory(); else defeat();
}

async function victory() {
  state = 'ending';
  $('subtitle').classList.remove('hidden');
  await say('No… ¡No puede ser! ¡Estabas destinado a quedarte aquí!', true);
  await say('La salida… se está abriendo. Vete. ¡VETE!', false);
  SFX.door(); N.doorOpen = 0.01; N.shake = 0.5;
  // la cámara mira hacia la puerta
  N.look.tx = -0.5;
  await sleep(2500);
  $('flash').style.opacity = 1; await sleep(3200);
  $('subtitle').classList.add('hidden'); $('ladder').classList.add('hidden');
  SFX.stop(); SFX.cancelSpeech();
  showEnd(true);
}
async function defeat() {
  state = 'ending';
  $('ladder').classList.add('hidden');
  await say('Has llegado al fondo… Bienvenido a casa.', true);
  await say('Ahora eres… mío.', false);
  SFX.sting(); N.lunge = 0.001; N.shake = 1.2; N.look.tx = 0; N.look.ty = 0;
  await sleep(1400);
  lids(50.5, 0.4); await sleep(800);
  $('subtitle').classList.add('hidden');
  SFX.stop(); SFX.cancelSpeech();
  showEnd(false);
}
function showEnd(win) {
  state = 'end';
  const pct = asked ? Math.round(100 * correctCount / asked) : 0;
  $('endTitle').textContent = win ? '¡HAS DESPERTADO!' : 'ATRAPADO PARA SIEMPRE';
  $('endText').textContent = win
    ? 'Abres los ojos. La luz de la mañana entra por la ventana de tu habitación. Era solo una pesadilla… y tu conocimiento fue el camino para escapar.'
    : 'La oscuridad te rodea. La criatura sonríe mientras tu habitación se desvanece. Quizá, si hubieras estudiado un poco más…';
  $('endStats').textContent = `Preguntas respondidas: ${asked} · Aciertos: ${correctCount} (${pct}%)`;
  document.body.classList.remove('night');
  $('end').style.background = win ? 'rgba(255,248,225,.95)' : 'rgba(0,0,0,.95)';
  $('end').querySelector('h1').style.color = win ? '#c28a1a' : '#b33';
  $('end').querySelector('.desc').style.color = win ? '#4a3a20' : '#bbb';
  $('end').classList.remove('hidden');
}
$('restartBtn').onclick = () => location.reload();

/* ===================================================================
   ARRANQUE Y BUCLE
   =================================================================== */
addEventListener('mousemove', e => {
  if (state !== 'night' && state !== 'ending') return;
  if (e.target !== canvas) return;
  N.look.tx = -((e.clientX / innerWidth) - 0.5) * 2;
  N.look.ty = -((e.clientY / innerHeight) - 0.5) * 2 * 0.6;
});
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  [R.cam, N.cam].forEach(c => { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); });
});
$('btnSnd').onclick = e => { const m = SFX.toggleMute(); e.currentTarget.classList.toggle('off', m); e.currentTarget.textContent = m ? '🔇' : '🔊'; };
$('btnVoice').onclick = e => { const v = SFX.toggleVoice(); e.currentTarget.classList.toggle('off', !v); };

$('startBtn').onclick = () => {
  SFX.init(); SFX.startRoom();
  $('menu').classList.add('hidden'); $('hudRoom').classList.remove('hidden');
  state = 'room';
};

buildRoom(); buildNight();
activeScene = R.scene; activeCam = R.cam;
R.player.g.position.set(0.5, 0, 2.6);

let last = performance.now(), T = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  if (activeScene === R.scene) updateRoom(dt, T); else updateNight(dt, T);
  renderer.render(activeScene, activeCam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
