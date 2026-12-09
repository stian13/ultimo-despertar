import * as THREE from 'three';
import { BOOKS } from './books.js';
import {
  canvasTex, glowTex, integralSpriteTex,
  makeWoodFloorPBR, makeWallpaperPBR, makeRugTex, makeQuiltTex,
  makeClockDialTex, makePosterTex, makeWindowGlassTex, makeBookCoverTex
} from './textures.js';

const rand = (a, b) => a + Math.random() * (b - a);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({
  color,
  roughness: o.r ?? 0.78,
  metalness: o.m ?? 0.04,
  emissive: o.e ?? 0x000000,
  emissiveIntensity: o.ei ?? 1,
  map: o.map ?? null,
  bumpMap: o.bumpMap ?? null,
  bumpScale: o.bs ?? 0.015,
  transparent: o.tr ?? false,
  opacity: o.op ?? 1
});

function box(parent, w, h, d, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), o.material || mat(color, o));
  m.position.set(x, y, z);
  m.castShadow = o.cast ?? true;
  m.receiveShadow = o.recv ?? true;
  parent.add(m);
  return m;
}
function cyl(parent, rt, rb, h, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg || 16), o.material || mat(color, o));
  m.position.set(x, y, z);
  m.castShadow = o.cast ?? true;
  m.receiveShadow = o.recv ?? true;
  parent.add(m);
  return m;
}
function sph(parent, r, color, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 16, o.seg || 16), o.material || mat(color, o));
  m.position.set(x, y, z);
  m.castShadow = o.cast ?? false;
  m.receiveShadow = o.recv ?? false;
  parent.add(m);
  return m;
}

export const R = {
  scene: new THREE.Scene(),
  cam: new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 60),
  obst: [],
  books: [],
  bedBox: { x0: -4.3, x1: -2.3, z0: -5, z1: -1.65 },
  yaw: 0.18,
  pitch: 0.36,
  dist: 4.5,
  player: null,
  near: { type: null, i: -1 },
  clockHand: null,
  clockMinHand: null,
  dust: null
};

export function buildRoom() {
  const s = R.scene;
  s.background = new THREE.Color(0x0b0e1f);
  s.fog = new THREE.FogExp2(0x0b0e1f, 0.032);

  // Iluminación ambiental + luz lunar direccional suave
  s.add(new THREE.HemisphereLight(0x9fb4ff, 0x5c422c, 1.45));
  const moon = new THREE.DirectionalLight(0x9cb4ff, 1.35);
  moon.position.set(0.4, 5.8, -8.5);
  moon.target.position.set(0, 0.3, 1.0);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.bias = -0.0005;
  Object.assign(moon.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 22 });
  s.add(moon);
  s.add(moon.target);

  // Materiales PBR procedurales
  const woodPBR = makeWoodFloorPBR();
  const paperPBR = makeWallpaperPBR();
  const darkWood = mat(0x5b3820, { r: 0.65, m: 0.05 });
  const warmWood = mat(0x74492b, { r: 0.62, m: 0.04 });
  const brass = mat(0xd8b15a, { r: 0.28, m: 0.85 });

  // Piso, paredes, techo y molduras
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    mat(0xffffff, { map: woodPBR.map, bumpMap: woodPBR.bumpMap, bs: 0.025, r: 0.58 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  s.add(floor);

  const wallMat = mat(0xffffff, { map: paperPBR.map, bumpMap: paperPBR.bumpMap, bs: 0.018, r: 0.92 });
  [
    [0, 1.6, -5, 0],
    [0, 1.6, 5, Math.PI],
    [-5, 1.6, 0, Math.PI / 2],
    [5, 1.6, 0, -Math.PI / 2]
  ].forEach(([x, y, z, ry]) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.2), wallMat);
    w.position.set(x, y, z);
    w.rotation.y = ry;
    w.receiveShadow = true;
    s.add(w);
  });

  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mat(0xc7bfb2, { r: 1 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = 3.2;
  s.add(ceil);

  // Zócalos y molduras superiores
  [
    [10, 0.16, 0.06, 0, 0.08, -4.97],
    [10, 0.16, 0.06, 0, 0.08, 4.97],
    [0.06, 0.16, 10, -4.97, 0.08, 0],
    [0.06, 0.16, 10, 4.97, 0.08, 0],
    [10, 0.1, 0.08, 0, 3.15, -4.96],
    [10, 0.1, 0.08, 0, 3.15, 4.96],
    [0.08, 0.1, 10, -4.96, 3.15, 0],
    [0.08, 0.1, 10, 4.96, 3.15, 0]
  ].forEach(([w, h, d, x, y, z]) => box(s, w, h, d, 0, x, y, z, { material: darkWood, cast: false }));

  // VENTANA CON LUNA Y HAZ DE LUZ VOLUMÉTRICA
  box(s, 2.05, 1.65, 0.1, 0, 0, 1.92, -4.95, { material: darkWood });
  box(s, 2.2, 0.08, 0.2, 0, 0, 1.09, -4.9, { material: darkWood }); // alféizar
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 1.38),
    new THREE.MeshBasicMaterial({ map: makeWindowGlassTex() })
  );
  glass.position.set(0, 1.92, -4.89);
  s.add(glass);
  // cruceta de ventana
  box(s, 0.045, 1.38, 0.05, 0, 0, 1.92, -4.87, { material: darkWood, cast: false });
  box(s, 1.78, 0.045, 0.05, 0, 0, 1.92, -4.87, { material: darkWood, cast: false });
  // barra y cortinas
  const rod = cyl(s, 0.022, 0.022, 2.8, 0, 0, 2.86, -4.84, { material: brass, seg: 12 });
  rod.rotation.z = Math.PI / 2;
  sph(s, 0.045, 0, -1.42, 2.86, -4.84, { material: brass });
  sph(s, 0.045, 0, 1.42, 2.86, -4.84, { material: brass });
  const curtainMat = mat(0x7c2532, { r: 0.92 });
  [-1.12, 1.12].forEach(cx => {
    for (let fold = -1; fold <= 1; fold++) {
      cyl(s, 0.08, 0.11, 1.95, 0, cx + fold * 0.11, 1.88, -4.83, { material: curtainMat, seg: 12 });
    }
  });
  // haz de luz lunar diagonal
  const beamGeo = new THREE.ConeGeometry(2.1, 6.2, 24, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x8eaaff,
    transparent: true,
    opacity: 0.055,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.set(0, 1.2, -2.5);
  beam.rotation.x = -0.95;
  s.add(beam);
  const moonL = new THREE.PointLight(0x88a4ff, 6.5, 10, 2);
  moonL.position.set(0, 2.0, -3.7);
  s.add(moonL);

  // Motas de polvo flotando en la luz de luna
  const dpGeo = new THREE.BufferGeometry();
  const dn = 95, dArr = new Float32Array(dn * 3);
  for (let i = 0; i < dn; i++) {
    dArr[i * 3] = rand(-4.2, 4.2);
    dArr[i * 3 + 1] = rand(0.3, 2.9);
    dArr[i * 3 + 2] = rand(-4.4, 3.8);
  }
  dpGeo.setAttribute('position', new THREE.BufferAttribute(dArr, 3));
  R.dust = new THREE.Points(dpGeo, new THREE.PointsMaterial({
    map: glowTex,
    color: 0xcbd9ff,
    size: 0.055,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  s.add(R.dust);

  // ALFOMBRA TEJIDA
  const rug = new THREE.Mesh(
    new THREE.CylinderGeometry(1.78, 1.82, 0.024, 48),
    mat(0xffffff, { map: makeRugTex(), r: 0.98 })
  );
  rug.position.set(0, 0.012, 0.65);
  rug.receiveShadow = true;
  s.add(rug);

  // CAMA DETALLADA
  const bx = -3.3;
  // patas y postes del cabecero/piecero
  [[-0.95, -4.92], [0.95, -4.92]].forEach(([dx, pz]) => {
    box(s, 0.12, 1.35, 0.12, 0, bx + dx, 0.675, pz, { material: darkWood });
    sph(s, 0.08, 0, bx + dx, 1.38, pz, { material: warmWood, cast: true });
  });
  [[-0.95, -1.7], [0.95, -1.7]].forEach(([dx, pz]) => {
    box(s, 0.12, 0.72, 0.12, 0, bx + dx, 0.36, pz, { material: darkWood });
    sph(s, 0.075, 0, bx + dx, 0.75, pz, { material: warmWood, cast: true });
  });
  box(s, 1.9, 0.9, 0.08, 0, bx, 0.85, -4.93, { material: warmWood }); // cabecero
  box(s, 1.9, 0.36, 0.08, 0, bx, 0.45, -1.7, { material: warmWood }); // piecero
  box(s, 1.98, 0.24, 3.22, 0, bx, 0.3, -3.31, { material: darkWood }); // bastidor
  box(s, 1.86, 0.24, 3.08, 0xf2eee6, bx, 0.52, -3.32, { r: 0.95 }); // colchón
  // colcha con textura acolchada
  const quiltMat = mat(0xffffff, { map: makeQuiltTex(), r: 0.9 });
  box(s, 1.92, 0.13, 2.08, 0, bx, 0.68, -2.74, { material: quiltMat });
  box(s, 1.93, 0.06, 0.26, 0xeae5db, bx, 0.68, -3.86, { r: 0.95 }); // doblez sábana
  // dos almohadas suaves
  const p1 = box(s, 0.74, 0.15, 0.48, 0xfaf7ef, bx - 0.44, 0.71, -4.54, { r: 0.95 });
  p1.rotation.set(0.14, 0.06, 0);
  const p2 = box(s, 0.74, 0.15, 0.48, 0xfaf7ef, bx + 0.44, 0.71, -4.54, { r: 0.95 });
  p2.rotation.set(0.14, -0.06, 0);
  R.obst.push({ x0: -4.3, x1: -2.3, z0: -5, z1: -1.65 });

  // MESITA DE NOCHE Y LÁMPARA
  box(s, 0.64, 0.6, 0.62, 0, -1.7, 0.3, -4.6, { material: warmWood });
  box(s, 0.54, 0.2, 0.03, 0, -1.7, 0.42, -4.28, { material: darkWood }); // cajón
  sph(s, 0.025, 0, -1.7, 0.42, -4.25, { material: brass });
  R.obst.push({ x0: -2.02, x1: -1.38, z0: -4.92, z1: -4.28 });
  // lámpara clásica con pantalla
  cyl(s, 0.08, 0.11, 0.06, 0, -1.9, 0.63, -4.7, { material: brass, seg: 14 });
  cyl(s, 0.025, 0.025, 0.14, 0, -1.9, 0.72, -4.7, { material: brass, seg: 10 });
  const nShade = cyl(s, 0.09, 0.16, 0.2, 0xffe4ad, -1.9, 0.86, -4.7, { e: 0xffb850, ei: 0.55, r: 0.8, seg: 18 });
  nShade.castShadow = false;
  const nl = new THREE.PointLight(0xffcf87, 5.5, 6.5, 2);
  nl.position.set(-1.9, 0.9, -4.55);
  s.add(nl);

  // ESCRITORIO DETALLADO
  box(s, 2.45, 0.08, 1.12, 0, 2.8, 0.78, -4.3, { material: warmWood });
  [[-1.12, -0.46], [1.12, -0.46], [-1.12, 0.46], [1.12, 0.46]].forEach(([dx, dz]) => {
    box(s, 0.09, 0.76, 0.09, 0, 2.8 + dx, 0.38, -4.3 + dz, { material: darkWood });
  });
  // cajonera lateral del escritorio
  box(s, 0.65, 0.52, 0.92, 0, 3.6, 0.48, -4.3, { material: darkWood });
  [0.58, 0.36].forEach(cy => {
    box(s, 0.56, 0.16, 0.03, 0, 3.6, cy, -3.83, { material: warmWood });
    sph(s, 0.022, 0, 3.6, cy, -3.8, { material: brass });
  });
  R.obst.push({ x0: 1.56, x1: 4.05, z0: -4.88, z1: -3.72 });

  // Lámpara de escritorio articulada
  cyl(s, 0.12, 0.14, 0.04, 0x25272e, 3.62, 0.84, -4.56, { m: 0.5, r: 0.4 });
  const arm1 = cyl(s, 0.015, 0.015, 0.32, 0x353842, 3.62, 0.99, -4.6, { m: 0.6 }); arm1.rotation.x = -0.25;
  const arm2 = cyl(s, 0.015, 0.015, 0.3, 0x353842, 3.62, 1.22, -4.53, { m: 0.6 }); arm2.rotation.x = 0.45;
  const shade = cyl(s, 0.05, 0.19, 0.19, 0xdfa244, 3.62, 1.32, -4.43, { e: 0x995812, ei: 0.8, seg: 20 });
  shade.rotation.x = 0.25;
  sph(s, 0.045, 0xfff5d6, 3.62, 1.26, -4.42, { material: new THREE.MeshBasicMaterial({ color: 0xfff5d6 }) });
  const dl = new THREE.PointLight(0xffcb80, 12, 11, 2);
  dl.position.set(3.6, 1.22, -4.32);
  s.add(dl);

  // Cuaderno abierto con apuntes, hojas sueltas y vaso de lápices
  const nb = box(s, 0.44, 0.02, 0.34, 0xf6f0de, 2.15, 0.83, -4.25, { r: 0.9 }); nb.rotation.y = 0.22;
  box(s, 0.015, 0.024, 0.34, 0x3b2a1c, 2.15, 0.832, -4.25, { cast: false }).rotation.y = 0.22;
  const sheet = box(s, 0.24, 0.008, 0.32, 0xfaf7ef, 2.55, 0.825, -4.45, { cast: false }); sheet.rotation.y = -0.35;
  cyl(s, 0.045, 0.042, 0.13, 0x9a2e2e, 1.88, 0.885, -4.56, { seg: 12 });
  [[-0.012, 0.1, 0xe8b923], [0.014, -0.14, 0x3a70b8], [0.0, 0.06, 0x3aa055]].forEach(([ox, rz, col]) => {
    const pen = cyl(s, 0.007, 0.007, 0.18, col, 1.88 + ox, 0.94, -4.56, { seg: 6, cast: false });
    pen.rotation.z = rz;
  });

  // SILLA DE ESCRITORIO
  box(s, 0.56, 0.06, 0.54, 0, 2.8, 0.48, -3.22, { material: warmWood });
  box(s, 0.48, 0.03, 0.46, 0x2e5388, 2.8, 0.52, -3.22, { r: 0.9 }); // cojín
  [[-0.23, -0.22], [0.23, -0.22], [-0.23, 0.22], [0.23, 0.22]].forEach(([dx, dz]) => {
    box(s, 0.05, 0.48, 0.05, 0, 2.8 + dx, 0.24, -3.22 + dz, { material: darkWood });
  });
  // respaldo con barrotes
  [-0.23, 0.23].forEach(dx => box(s, 0.05, 0.62, 0.05, 0, 2.8 + dx, 0.8, -2.97, { material: darkWood }));
  box(s, 0.54, 0.1, 0.05, 0, 2.8, 1.08, -2.97, { material: warmWood });
  [-0.1, 0, 0.1].forEach(dx => cyl(s, 0.015, 0.015, 0.52, 0, 2.8 + dx, 0.78, -2.97, { material: darkWood, seg: 8 }));
  R.obst.push({ x0: 2.48, x1: 3.12, z0: -3.52, z1: -2.92 });

  // ESTANTERÍA CON MOLDURA Y LIBROS DECORATIVOS VARIADOS
  const sx = 4.65;
  box(s, 0.05, 2.58, 4.05, 0, 4.91, 1.29, 0, { material: darkWood, cast: false });
  box(s, 0.54, 2.58, 0.07, 0, sx, 1.29, -2, { material: warmWood });
  box(s, 0.54, 2.58, 0.07, 0, sx, 1.29, 2, { material: warmWood });
  box(s, 0.6, 0.09, 4.14, 0, sx - 0.02, 2.58, 0, { material: darkWood }); // cornisa superior
  [0.05, 0.85, 1.45, 2.05, 2.5].forEach(y => box(s, 0.5, 0.05, 4.0, 0, sx, y, 0, { material: warmWood }));
  const cols = [0x9e2f2f, 0x2b5996, 0x347c42, 0xb88b26, 0x623482, 0x257c7c, 0x7d5024, 0x823052];
  for (let b = 0; b < 54; b++) {
    const lvl = [0.88, 1.48, 2.08][b % 3];
    const z = -1.88 + (b / 54) * 3.76;
    if ((Math.abs(z + 1.1) < 0.34 && lvl === 0.88) || (Math.abs(z - 0.9) < 0.34 && lvl === 1.48)) continue;
    const h = rand(0.24, 0.44);
    const th = rand(0.045, 0.075);
    const bk = box(s, 0.28, h, th, cols[b % cols.length], sx + rand(-0.02, 0.02), lvl + h / 2 + 0.01, z, { cast: false, r: 0.7 });
    if (b % 9 === 0) bk.rotation.x = rand(-0.18, 0.18);
  }
  R.obst.push({ x0: 4.34, x1: 5, z0: -2.06, z1: 2.06 });

  // COFRE DE JUGUETES Y JUGUETES
  box(s, 1.12, 0.5, 0.62, 0x35628a, -4.2, 0.25, 2.8, { r: 0.6 });
  box(s, 1.16, 0.09, 0.66, 0x264968, -4.2, 0.54, 2.8, { r: 0.55 });
  box(s, 0.14, 0.1, 0.04, 0, -4.2, 0.48, 2.48, { material: brass, cast: false }); // cierre frontal
  R.obst.push({ x0: -4.78, x1: -3.62, z0: 2.46, z1: 3.14 });
  // juguetes sobre el suelo
  sph(s, 0.17, 0xd43f38, -2.9, 0.17, 3.6, { cast: true, r: 0.4 });
  const blk1 = box(s, 0.24, 0.24, 0.24, 0x459a45, -3.25, 0.12, 3.92); blk1.rotation.y = 0.5;
  const blk2 = box(s, 0.2, 0.2, 0.2, 0xe0aa30, -3.18, 0.34, 3.9); blk2.rotation.y = -0.3;
  cyl(s, 0.0, 0.18, 0.34, 0xe5c33a, -2.52, 0.17, 4.18, { seg: 4 });

  // PÓSTERS ENMARCADOS
  const posters = [
    [-4.94, 1.98, -0.4, Math.PI / 2, 'planeta'],
    [-4.94, 1.72, 1.15, Math.PI / 2, 'estrellas'],
    [-1.4, 1.98, 4.94, Math.PI, 'calculo']
  ];
  posters.forEach(([x, y, z, ry, kind]) => {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    pg.rotation.y = ry;
    box(pg, 0.88, 1.08, 0.03, 0, 0, 0, 0, { material: darkWood, cast: false });
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.98),
      new THREE.MeshStandardMaterial({ map: makePosterTex(kind), roughness: 0.6 })
    );
    p.position.z = 0.018;
    pg.add(p);
    s.add(pg);
  });

  // RELOJ DE PARED CLÁSICO
  const clkGroup = new THREE.Group();
  clkGroup.position.set(-2.0, 2.66, -4.94);
  cyl(clkGroup, 0.26, 0.26, 0.06, 0, 0, 0, 0, { material: darkWood, seg: 28, cast: false }).rotation.x = Math.PI / 2;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.22, 28), new THREE.MeshBasicMaterial({ map: makeClockDialTex() }));
  dial.position.z = 0.033;
  clkGroup.add(dial);
  R.clockMinHand = new THREE.Group();
  R.clockMinHand.position.z = 0.038;
  box(R.clockMinHand, 0.018, 0.13, 0.008, 0x1a1410, 0, 0.055, 0, { cast: false });
  clkGroup.add(R.clockMinHand);
  R.clockHand = new THREE.Group();
  R.clockHand.position.z = 0.042;
  box(R.clockHand, 0.01, 0.17, 0.008, 0x8b1e1e, 0, 0.075, 0, { cast: false });
  clkGroup.add(R.clockHand);
  s.add(clkGroup);

  // 8 LIBROS INTERACTIVOS CON PORTADA DORADA Y SÍMBOLO FLOTANTE
  const bookPos = [
    [3.0, 0.86, -4.3, 0.3],         // 1 escritorio
    [-1.7, 0.64, -4.6, -0.4],       // 2 mesita
    [4.6, 0.91, -1.1, Math.PI / 2], // 3 estante
    [4.6, 1.51, 0.9, Math.PI / 2],  // 4 estante alto
    [0.45, 0.045, 1.1, 0.7],        // 5 alfombra
    [-4.2, 0.62, 2.8, -0.2],        // 6 cofre
    [2.45, 0.045, 2.5, 0.4],        // 7 suelo, esquina derecha (lejos de la cama)
    [0.0, 0.045, -4.05, 1.2],       // 8 bajo ventana
  ];
  BOOKS.forEach((bk, i) => {
    const g = new THREE.Group();
    const [x, y, z, ry] = bookPos[i];
    g.position.set(x, y, z);
    g.rotation.y = ry;
    const coverMat = mat(0xffffff, { map: makeBookCoverTex(bk.color), r: 0.45, m: 0.15, e: bk.color, ei: 0.18 });
    box(g, 0.35, 0.018, 0.47, 0, 0, 0.068, 0, { material: coverMat });
    box(g, 0.35, 0.018, 0.47, bk.color, 0, 0.01, 0, { r: 0.6 });
    box(g, 0.31, 0.046, 0.44, 0xf5ecd0, 0.015, 0.04, 0, { cast: false, r: 0.95 });
    box(g, 0.045, 0.076, 0.47, bk.color, -0.16, 0.04, 0, { cast: false, r: 0.5 });

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xffdf8e, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9
    }));
    halo.scale.set(1.1, 1.1, 1);
    halo.position.y = 0.28;
    g.add(halo);

    const glyph = new THREE.Sprite(new THREE.SpriteMaterial({
      map: integralSpriteTex, color: 0xfff0b8, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9
    }));
    glyph.scale.set(0.38, 0.38, 1);
    glyph.position.y = 0.34;
    g.add(glyph);

    const pl = new THREE.PointLight(0xffe196, 1.9, 2.4, 2);
    pl.position.y = 0.32;
    g.add(pl);
    s.add(g);
    R.books.push({ g, halo, glyph, pl, coverMat, x, z, y, i });
  });

  // JUGADOR (niño estilizado)
  R.player = makeKid();
  R.player.g.position.set(0.5, 0, 2.6);
  s.add(R.player.g);
}

function makeKid() {
  const g = new THREE.Group();
  const skinMat = mat(0xf2cbb0, { r: 0.72 });
  const shirtMat = mat(0x3a67b0, { r: 0.85 });
  const stripeMat = mat(0xe6eefc, { r: 0.85 });
  const pantsMat = mat(0x25355e, { r: 0.9 });
  const shoeMat = mat(0x8c362e, { r: 0.7 });
  const hairMat = mat(0x3f2412, { r: 0.88 });

  // Torso redondeado con franja de pijama/suéter
  const torso = cyl(g, 0.17, 0.21, 0.48, 0, 0, 0.78, 0, { material: shirtMat, seg: 18 });
  cyl(g, 0.188, 0.198, 0.09, 0, 0, 0.78, 0, { material: stripeMat, seg: 18, cast: false });
  cyl(g, 0.11, 0.15, 0.08, 0, 0, 1.03, 0, { material: stripeMat, seg: 14, cast: false }); // cuello
  cyl(g, 0.06, 0.07, 0.1, 0, 0, 1.07, 0, { material: skinMat, seg: 12 }); // nuca

  // Cabeza y rostro expresivo
  const head = new THREE.Group();
  head.position.set(0, 1.24, 0);
  g.add(head);
  sph(head, 0.22, 0, 0, 0, 0, { material: skinMat, cast: true, seg: 24 });
  // orejas
  sph(head, 0.045, 0, -0.21, -0.01, 0, { material: skinMat, seg: 10 });
  sph(head, 0.045, 0, 0.21, -0.01, 0, { material: skinMat, seg: 10 });
  // cabello despeinado por capas
  const hairTop = sph(head, 0.232, 0, 0, 0.055, -0.03, { material: hairMat, cast: true, seg: 20 });
  hairTop.scale.set(1.02, 0.86, 1.04);
  [[-0.08, 0.22, 0.11, 0.25], [0.06, 0.23, 0.12, -0.2], [0.0, 0.21, -0.14, 0.1]].forEach(([hx, hy, hz, rz]) => {
    const tuft = sph(head, 0.075, 0, hx, hy, hz, { material: hairMat, seg: 10 });
    tuft.scale.set(1.2, 0.7, 1.1);
    tuft.rotation.z = rz;
  });

  // ojos con esclerótica, iris y brillo
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xf8f8f8 });
  const eyePupil = new THREE.MeshBasicMaterial({ color: 0x1a1512 });
  const eyes = [];
  [-0.078, 0.078].forEach(ex => {
    const eg = new THREE.Group();
    eg.position.set(ex, 0.01, 0.19);
    const ew = sph(eg, 0.036, 0, 0, 0, 0, { material: eyeWhite, seg: 12 });
    ew.scale.set(0.95, 1.1, 0.6);
    const ep = sph(eg, 0.022, 0, 0, 0, 0.014, { material: eyePupil, seg: 10 });
    ep.scale.set(1, 1, 0.6);
    sph(eg, 0.008, 0xffffff, 0.008, 0.01, 0.025, { material: eyeWhite, seg: 6 });
    head.add(eg);
    eyes.push(eg);
  });

  // Extremidades articuladas con zapatos / manos
  const mkLeg = x => {
    const p = new THREE.Group();
    p.position.set(x, 0.56, 0);
    cyl(p, 0.068, 0.058, 0.44, 0, 0, -0.22, 0, { material: pantsMat, seg: 12 });
    const shoe = box(p, 0.11, 0.09, 0.19, 0, 0, -0.49, 0.03, { material: shoeMat });
    shoe.castShadow = true;
    g.add(p);
    return p;
  };
  const mkArm = x => {
    const p = new THREE.Group();
    p.position.set(x, 0.96, 0);
    sph(p, 0.065, 0, 0, -0.02, 0, { material: shirtMat, seg: 10 });
    cyl(p, 0.055, 0.046, 0.34, 0, 0, -0.2, 0, { material: shirtMat, seg: 12 });
    sph(p, 0.048, 0, 0, -0.39, 0, { material: skinMat, seg: 10 });
    g.add(p);
    return p;
  };

  return {
    g,
    head,
    eyes,
    torso,
    legL: mkLeg(-0.095),
    legR: mkLeg(0.095),
    armL: mkArm(-0.235),
    armR: mkArm(0.235),
    phase: 0,
    blinkT: 3,
    blinkLen: 0
  };
}

export function collides(x, z) {
  const r = 0.3;
  if (Math.abs(x) > 4.6 || Math.abs(z) > 4.6) return true;
  for (const o of R.obst) {
    if (x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r) return true;
  }
  return false;
}

function distToBox(x, z, b) {
  const dx = Math.max(b.x0 - x, 0, x - b.x1);
  const dz = Math.max(b.z0 - z, 0, z - b.z1);
  return Math.hypot(dx, dz);
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ===== Animación de acostarse en la cama ===== */
const BED_LIE = { x: -3.3, y: 0.97, z: -3.16 }; // niño tumbado boca arriba, cabeza sobre la almohada
const sMix = (a, b, t) => a + (b - a) * t;
const sEase = q => (q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2);
const sNorm = a => Math.atan2(Math.sin(a), Math.cos(a));
const SLEEP_WALK = 0.6, SLEEP_HOP = 1.0;

export function startSleepAnim() {
  const g = R.player.g, p = g.position, b = R.bedBox;
  const nx = clamp(p.x, b.x0, b.x1), nz = clamp(p.z, b.z0, b.z1);
  const dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz) || 1;
  const stand = { x: nx + (dx / d) * 0.42, z: nz + (dz / d) * 0.42 };
  R.sleep = {
    t: 0,
    from: { x: p.x, z: p.z, ry: g.rotation.y },
    stand,
    facing: Math.atan2(nx - stand.x, nz - stand.z)
  };
}

function driveSleep(dt, t) {
  const S = R.sleep, p = R.player, g = p.g;
  S.t += dt;
  // la cámara se coloca para ver la cama desde el lado de la habitación
  const k = Math.min(1, dt * 2.2);
  R.yaw += sNorm(0.55 - R.yaw) * k;
  R.pitch = sMix(R.pitch, 0.72, k);
  R.dist = sMix(R.dist, 3.9, k);

  if (S.t < SLEEP_WALK) {
    // 1) camina hasta el borde de la cama mirando hacia ella
    const q = sEase(S.t / SLEEP_WALK);
    g.position.x = sMix(S.from.x, S.stand.x, q);
    g.position.z = sMix(S.from.z, S.stand.z, q);
    g.rotation.set(0, S.from.ry + sNorm(S.facing - S.from.ry) * Math.min(1, q * 1.6), 0);
    const sw = Math.sin(S.t * 9.5 * 1.6) * 0.65;
    p.legL.rotation.x = sw; p.legR.rotation.x = -sw;
    p.armL.rotation.x = -sw * 0.78; p.armR.rotation.x = sw * 0.78;
    g.position.y = Math.abs(Math.sin(S.t * 15)) * 0.03;
  } else if (S.t < SLEEP_WALK + SLEEP_HOP) {
    // 2) salta a la cama y se tumba boca arriba
    const q = (S.t - SLEEP_WALK) / SLEEP_HOP, e = sEase(q);
    g.position.x = sMix(S.stand.x, BED_LIE.x, e);
    g.position.z = sMix(S.stand.z, BED_LIE.z, e);
    g.position.y = sMix(0, BED_LIE.y, e) + Math.sin(Math.PI * q) * 0.35;
    g.rotation.set(-Math.PI / 2 * e, S.facing * (1 - e), 0);
    p.legL.rotation.x = p.legR.rotation.x = -0.5 * Math.sin(Math.PI * q);
    p.armL.rotation.x = p.armR.rotation.x = -0.8 * Math.sin(Math.PI * q);
  } else {
    // 3) ya acostado: respira y cierra los ojos
    g.position.set(BED_LIE.x, BED_LIE.y + Math.sin(t * 1.6) * 0.004, BED_LIE.z);
    g.rotation.set(-Math.PI / 2, 0, 0);
    p.legL.rotation.x = p.legR.rotation.x = 0;
    p.armL.rotation.x = p.armR.rotation.x = 0;
    p.head.rotation.y = 0;
    const c = Math.min(1, (S.t - SLEEP_WALK - SLEEP_HOP) * 2.5);
    p.eyes.forEach(e => { e.scale.y = sMix(1, 0.08, c); });
  }
}

export function updateRoom(dt, t, { state, keys, joy, read, actLabel, promptEl }) {
  const p = R.player;
  if (state === 'menu') R.yaw += dt * 0.11;

  let moving = false;
  if (state === 'room') {
    const jd = Math.hypot(joy.x, joy.y) > 0.2;
    const fw = clamp((keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + (jd ? -joy.y : 0), -1, 1);
    const rt = clamp((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + (jd ? joy.x : 0), -1, 1);
    if (Math.abs(fw) > 0.01 || Math.abs(rt) > 0.01) {
      const sy = Math.sin(R.yaw), cy = Math.cos(R.yaw);
      let dx = -sy * fw + cy * rt, dz = -cy * fw - sy * rt;
      const l = Math.hypot(dx, dz);
      dx /= l; dz /= l;
      const sp = 2.75 * dt, pos = p.g.position;
      if (!collides(pos.x + dx * sp, pos.z)) pos.x += dx * sp;
      if (!collides(pos.x, pos.z + dz * sp)) pos.z += dz * sp;
      const target = Math.atan2(dx, dz);
      let diff = target - p.g.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      p.g.rotation.y += diff * Math.min(1, dt * 12);
      moving = true;
    }
  }

  // Animación del niño (caminar + respiración + parpadeo)
  p.phase += moving ? dt * 9.5 : 0;
  const sw = moving ? Math.sin(p.phase) * 0.65 : 0;
  p.legL.rotation.x = sw;
  p.legR.rotation.x = -sw;
  p.armL.rotation.x = -sw * 0.78;
  p.armR.rotation.x = sw * 0.78;
  p.g.position.y = moving ? Math.abs(Math.sin(p.phase)) * 0.032 : 0;
  p.head.position.y = 1.24 + Math.sin(t * 2.2) * 0.008;
  p.head.rotation.y = moving ? 0 : Math.sin(t * 0.9) * 0.08;

  p.blinkT -= dt;
  if (p.blinkT < 0) { p.blinkT = rand(2.5, 5.5); p.blinkLen = 0.11; }
  p.blinkLen = Math.max(0, p.blinkLen - dt);
  p.eyes.forEach(e => { e.scale.y = p.blinkLen > 0 ? 0.12 : 1; });

  if (R.sleep) driveSleep(dt, t);

  // Cámara orbital suavizada
  const tp = p.g.position;
  const cp = Math.cos(R.pitch), sp2 = Math.sin(R.pitch);
  let cx = tp.x + Math.sin(R.yaw) * R.dist * cp;
  let cz = tp.z + Math.cos(R.yaw) * R.dist * cp;
  let cyy = tp.y + 1.15 + R.dist * sp2;
  cx = clamp(cx, -4.65, 4.65);
  cz = clamp(cz, -4.65, 4.65);
  cyy = clamp(cyy, 0.65, 2.95);
  R.cam.position.lerp(new THREE.Vector3(cx, cyy, cz), Math.min(1, dt * 10));
  R.cam.lookAt(tp.x, R.sleep ? 0.75 : tp.y + 1.05, tp.z);

  // Libros brillantes + símbolo integral flotante
  R.books.forEach(b => {
    const on = !read[b.i];
    const bob = Math.sin(t * 2.2 + b.i) * 0.045;
    b.halo.position.y = 0.26 + bob;
    b.glyph.position.y = 0.36 + bob * 1.4;
    b.halo.material.opacity = on ? 0.72 + Math.sin(t * 3.2 + b.i) * 0.2 : 0.12;
    b.glyph.material.opacity = on ? 0.85 + Math.sin(t * 2.6 + b.i) * 0.15 : 0;
    b.glyph.material.color.setHex(on ? 0xfff0b8 : 0x6ef0a0);
    b.pl.intensity = on ? 2.0 : 0.25;
    b.coverMat.emissiveIntensity = on ? 0.22 + Math.sin(t * 3 + b.i) * 0.08 : 0.04;
  });

  if (R.clockHand) R.clockHand.rotation.z = -t * 0.35;
  if (R.clockMinHand) R.clockMinHand.rotation.z = -t * 0.04;

  // Polvo flotando en el rayo lunar
  if (R.dust) {
    const pos = R.dust.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let py = pos.getY(i) + Math.sin(t * 0.8 + i) * dt * 0.05;
      if (py > 2.95) py = 0.3;
      pos.setY(i, py);
      pos.setX(i, pos.getX(i) + Math.cos(t * 0.4 + i) * dt * 0.03);
    }
    pos.needsUpdate = true;
  }

  // Interacción cercana: gana el objetivo MÁS CERCANO (libro o cama)
  R.near = { type: null, i: -1 };
  if (state === 'room') {
    let best = 1.5;
    R.books.forEach(b => {
      const d = Math.hypot(b.x - tp.x, b.z - tp.z);
      if (d < best) { best = d; R.near = { type: 'book', i: b.i }; }
    });
    const bd = distToBox(tp.x, tp.z, R.bedBox);
    if (bd < 0.9 && bd < best) R.near = { type: 'bed', i: -1 };
  }

  document.body.classList.toggle('touch-room', state === 'room');
  document.body.classList.toggle('near-act', state === 'room' && R.near.type !== null);
  if (R.near.type === 'book') {
    promptEl.textContent = `${actLabel()} Leer: ${BOOKS[R.near.i].title}${read[R.near.i] ? ' ✓' : ''}`;
    promptEl.classList.remove('hidden');
  } else if (R.near.type === 'bed') {
    promptEl.textContent = `${actLabel()} Acostarse y dormir 🌙`;
    promptEl.classList.remove('hidden');
  } else {
    promptEl.classList.add('hidden');
  }
}
