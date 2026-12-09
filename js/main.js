import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { BOOKS } from './books.js';
import { QUESTIONS, TOPICS } from './questions.js';
import { SFX } from './audio.js';
import { R, buildRoom, updateRoom, startSleepAnim } from './room.js';
import { N, buildNight, applyLevelDiscrete, updateEnv, updateNight } from './nightmare.js';

/* ===================== utilidades ===================== */
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

function renderMath(el) {
  if (window.renderMathInElement) {
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch (e) { /* ignore */ }
  }
}

/* ===================== renderer & post-procesado ===================== */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const HorrorPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.028 },
    uChroma: { value: 0.0006 },
    uDark: { value: 0.18 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrain;
    uniform float uChroma;
    uniform float uDark;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec2 dir = vUv - 0.5;
      float d = length(dir);
      vec2 off = dir * uChroma * (1.0 + d * 2.2);
      float r = texture2D(tDiffuse, vUv + off).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - off).b;
      vec3 col = vec3(r, g, b);

      float noise = (hash(vUv * vec2(800.0, 600.0) + fract(uTime * 17.3)) - 0.5) * uGrain;
      col += noise;

      float vig = smoothstep(0.32, 0.92, d);
      col *= 1.0 - vig * uDark;

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `
};

/* ===================== estado global ===================== */
let state = 'menu'; // menu, room, reading, confirm, sleeping, night, ending, end
const keys = {};
const read = new Array(8).fill(false);
let activeScene, activeCam;
let isTouch = matchMedia('(pointer:coarse)').matches;
if (isTouch) document.body.classList.add('touch');
addEventListener('touchstart', () => {
  if (!isTouch) { isTouch = true; document.body.classList.add('touch'); }
}, { passive: true });
const joy = { x: 0, y: 0 };
const ACT = () => (isTouch ? 'Toca' : '[E]');

let level = 0, asked = 0, correctCount = 0;

/* ===================== controles de cámara / táctil ===================== */
let dragging = false, dragId = null, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', e => {
  dragging = true; dragId = e.pointerId; lastX = e.clientX; lastY = e.clientY;
});
addEventListener('pointerup', e => { if (e.pointerId === dragId) dragging = false; });
addEventListener('pointercancel', e => { if (e.pointerId === dragId) dragging = false; });
addEventListener('pointermove', e => {
  if (dragging && e.pointerId === dragId && (state === 'room' || state === 'menu')) {
    R.yaw -= (e.clientX - lastX) * 0.005;
    R.pitch = clamp(R.pitch + (e.clientY - lastY) * 0.004, 0.12, 1.0);
    lastX = e.clientX; lastY = e.clientY;
  }
  if (e.pointerType === 'touch' && e.target === canvas && (state === 'night' || state === 'ending')) {
    N.look.tx = -((e.clientX / innerWidth) - 0.5) * 2;
    N.look.ty = -((e.clientY / innerHeight) - 0.5) * 2 * 0.6;
  }
});

(function setupTouch() {
  const joyEl = $('joy'), knob = $('knob'), pad = $('lookpad');
  let jid = null, lid = null, lx = 0, ly = 0;
  const jmove = e => {
    const r = joyEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const m = Math.hypot(dx, dy), max = 50;
    if (m > max) { dx = dx / m * max; dy = dy / m * max; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    joy.x = dx / max; joy.y = dy / max;
  };
  const jend = () => { jid = null; joy.x = joy.y = 0; knob.style.transform = ''; };
  joyEl.addEventListener('pointerdown', e => { jid = e.pointerId; joyEl.setPointerCapture(e.pointerId); jmove(e); e.preventDefault(); });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === jid) jmove(e); });
  joyEl.addEventListener('pointerup', jend);
  joyEl.addEventListener('pointercancel', jend);
  pad.addEventListener('pointerdown', e => { lid = e.pointerId; lx = e.clientX; ly = e.clientY; pad.setPointerCapture(e.pointerId); e.preventDefault(); });
  pad.addEventListener('pointermove', e => {
    if (e.pointerId !== lid) return;
    R.yaw -= (e.clientX - lx) * 0.008;
    R.pitch = clamp(R.pitch + (e.clientY - ly) * 0.006, 0.12, 1.0);
    lx = e.clientX; ly = e.clientY;
  });
  const lend = () => { lid = null; };
  pad.addEventListener('pointerup', lend);
  pad.addEventListener('pointercancel', lend);
  $('touchE').addEventListener('pointerdown', e => { e.preventDefault(); interact(); });
})();

/* ===================== libros UI ===================== */
let curBook = 0, curPage = 0;
function openBook(i) {
  state = 'reading'; curBook = i; curPage = 0;
  $('bookUI').classList.remove('hidden');
  $('prompt').classList.add('hidden');
  $('bookTitle').textContent = `📖 ${BOOKS[i].title}`;
  showPage();
  SFX.page();
  if (!read[i]) { read[i] = true; SFX.bookGlow(); updateBookCount(); }
}
function showPage() {
  const b = BOOKS[curBook];
  $('bookBody').innerHTML = b.pages[curPage];
  renderMath($('bookBody'));
  $('bookBody').scrollTop = 0;
  $('bookPage').textContent = `Página ${curPage + 1} / ${b.pages.length}`;
  $('bookPrev').disabled = curPage === 0;
  $('bookNext').disabled = curPage === b.pages.length - 1;
}
function closeBook() {
  if (state !== 'reading') return;
  $('bookUI').classList.add('hidden');
  state = 'room';
  SFX.page();
}
function updateBookCount() {
  const n = read.filter(Boolean).length;
  $('bc').textContent = n;
  const fill = $('bcFill');
  if (fill) fill.style.width = `${(n / 8) * 100}%`;
  if (n === 8) {
    $('objective').innerHTML = '✨ Has leído todos los libros. Ve a la cama y descansa… si te atreves.';
  }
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
  if (e.code === 'KeyE' || e.code === 'Enter') {
    if (state === 'room') interact();
    else if (state === 'reading') closeBook();
  }
  if (e.code === 'Escape') {
    if (state === 'reading') closeBook();
    if (state === 'confirm') $('confirmNo').click();
  }
  if (state === 'reading') {
    if (e.code === 'ArrowRight') $('bookNext').click();
    if (e.code === 'ArrowLeft') $('bookPrev').click();
  }
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });

/* ===================== transición dormir ===================== */
const lidT = $('lidT'), lidB = $('lidB');
function lids(pct, secs = 1.2) {
  lidT.style.transition = lidB.style.transition = `height ${secs}s ease-in-out`;
  lidT.style.height = lidB.style.height = pct + '%';
}
async function goSleep() {
  state = 'sleeping';
  $('hudRoom').classList.add('hidden');
  $('prompt').classList.add('hidden');
  SFX.sleep();
  startSleepAnim();            // el niño camina hasta la cama y se acuesta
  await sleep(3100);
  lids(30, 1.4); await sleep(1500);
  lids(8, 0.9); await sleep(1000);
  lids(40, 1.2); await sleep(1300);
  lids(18, 0.8); await sleep(900);
  lids(50.5, 1.8); await sleep(2000);
  const st = $('sleepText');
  st.classList.remove('hidden');
  st.textContent = 'Duermes…';
  await sleep(2200);
  st.textContent = 'Algo te observa en la oscuridad…';
  SFX.stop();
  await sleep(2600);
  st.classList.add('hidden');
  startNightmare();
}

/* ===================== escalera HUD & diálogo ===================== */
function buildLadder() {
  const l = $('ladder');
  l.innerHTML = '';
  for (let v = 4; v >= -4; v--) {
    const d = document.createElement('div');
    d.className = 'step ' + (v > 0 ? 'up' : v < 0 ? 'down' : 'mid');
    d.dataset.v = v;
    d.textContent = v === 4 ? '☀ DESPERTAR' : v === -4 ? '☠ EL ABISMO' : v === 0 ? '● Punto medio' : (v > 0 ? `▲ Escalón +${v}` : `▼ Escalón ${v}`);
    l.appendChild(d);
  }
  updateLadder();
}
function updateLadder() {
  document.querySelectorAll('#ladder .step').forEach(d => d.classList.toggle('active', Number(d.dataset.v) === level));
}
function popup(text, color) {
  const p = $('pop');
  p.textContent = text;
  p.style.color = color;
  p.classList.remove('show');
  void p.offsetWidth;
  p.classList.add('show');
}

let skipFn = null;
function say(text, wait = false) {
  return new Promise(res => {
    const box = $('subtitle'), tx = $('subText'), nx = $('subNext');
    box.classList.remove('hidden');
    nx.classList.add('hidden');
    tx.textContent = '';
    SFX.speak(text);
    let i = 0, done = false;
    N.talking = true;
    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(iv);
      tx.textContent = text;
      N.talking = false;
      skipFn = null;
      if (wait) {
        nx.classList.remove('hidden');
        nx.onclick = () => { nx.classList.add('hidden'); SFX.cancelSpeech(); res(); };
      } else res();
    };
    const iv = setInterval(() => {
      i++;
      tx.textContent = text.slice(0, i);
      if (i % 3 === 0) SFX.blip();
      if (i >= text.length) finish();
    }, 30);
    skipFn = finish;
  });
}
$('subtitle').addEventListener('click', () => { if (skipFn) skipFn(); });

/* ===================== preguntas y desenlaces ===================== */
const used = new Set();
function pickQuestion() {
  const target = asked < 3 ? 1 : asked < 7 ? 2 : 3;
  const all = QUESTIONS.map((_, i) => i);
  let pool = all.filter(i => !used.has(i) && QUESTIONS[i].d <= target);
  const exact = pool.filter(i => QUESTIONS[i].d === target);
  if (exact.length && Math.random() < 0.65) pool = exact;
  if (!pool.length) pool = all.filter(i => !used.has(i));
  if (!pool.length) { used.clear(); pool = all; }
  const idx = pool[Math.floor(Math.random() * pool.length)];
  used.add(idx);
  return QUESTIONS[idx];
}
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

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
    const cont = $('qOpts');
    cont.innerHTML = '';
    $('qFeed').classList.add('hidden');
    $('qNext').classList.add('hidden');
    const btns = opts.map(op => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = op.o;
      cont.appendChild(b);
      return b;
    });
    $('quiz').classList.remove('hidden');
    renderMath($('quiz'));
    btns.forEach((b, i) => b.onclick = () => {
      btns.forEach(x => x.disabled = true);
      const ok = opts[i].ok;
      btns.forEach((x, j) => {
        if (opts[j].ok) x.classList.add('good');
        else if (j === i) x.classList.add('bad');
      });
      const feed = $('qFeed');
      feed.classList.remove('hidden');
      feed.style.borderLeftColor = ok ? '#4f4' : '#f55';
      const correctText = opts.find(o => o.ok).o;
      feed.innerHTML = ok
        ? `<b class="ok">✔ ¡Correcto!</b> Asciendes un escalón.<br><i>Procedimiento:</i> ${q.exp}`
        : `<b class="no">✘ Incorrecto.</b> Desciendes un escalón. La respuesta correcta era: <b>${correctText}</b><br><i>Así se resuelve:</i> ${q.exp}`;
      renderMath(feed);
      if (ok) correctCount++;
      level = clamp(level + (ok ? 1 : -1), -4, 4);
      applyLevelDiscrete(level, SFX);
      updateLadder();
      if (ok) { SFX.chime(); SFX.choir(); popup('▲ ASCIENDES', '#ffe9a8'); }
      else { SFX.wrong(); SFX.roar(); popup('▼ DESCIENDES', '#ff4040'); N.shake = 0.9; }
      if (Math.abs(level) < 4) {
        const lines = REACT[ok ? 'correct' : 'wrong'];
        say(pickR(lines[clamp(Math.abs(level), 0, 3)] ?? lines[0]));
      }
      const nx = $('qNext');
      nx.classList.remove('hidden');
      nx.textContent = Math.abs(level) === 4 ? 'Continuar ▶' : 'Siguiente pregunta ▶';
      nx.onclick = () => { $('quiz').classList.add('hidden'); res(); };
    });
  });
}

async function startNightmare() {
  activeScene = N.scene;
  activeCam = N.cam;
  if (renderPass) { renderPass.scene = activeScene; renderPass.camera = activeCam; }
  state = 'night';
  document.body.classList.add('night');
  level = 0; asked = 0; correctCount = 0; N.wake = 0;
  applyLevelDiscrete(level, SFX);
  updateEnv(10, level);
  SFX.startNight();
  buildLadder();
  lids(0, 3.5);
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
  SFX.door();
  N.doorOpen = 0.01;
  N.shake = 0.5;
  N.look.tx = -0.5;
  await sleep(2500);
  $('flash').style.opacity = 1;
  await sleep(3200);
  $('subtitle').classList.add('hidden');
  $('ladder').classList.add('hidden');
  SFX.stop();
  SFX.cancelSpeech();
  showEnd(true);
}

async function defeat() {
  state = 'ending';
  $('ladder').classList.add('hidden');
  await say('Has llegado al fondo… Bienvenido a casa.', true);
  await say('Ahora eres… mío.', false);
  SFX.sting();
  N.lunge = 0.001;
  N.shake = 1.2;
  N.look.tx = 0;
  N.look.ty = 0;
  await sleep(1400);
  lids(50.5, 0.4);
  await sleep(800);
  $('subtitle').classList.add('hidden');
  SFX.stop();
  SFX.cancelSpeech();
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
  $('end').style.background = win ? 'radial-gradient(circle at 50% 35%, rgba(255,248,225,.97), rgba(236,216,172,.97))' : 'radial-gradient(circle at 50% 35%, rgba(24,4,6,.96), rgba(0,0,0,.98))';
  $('end').querySelector('h1').style.color = win ? '#b57b14' : '#c62828';
  $('end').querySelector('.desc').style.color = win ? '#4a3a20' : '#bbb';
  $('end').classList.remove('hidden');
}

$('restartBtn').onclick = () => location.reload();

/* ===================== arranque y bucle ===================== */
addEventListener('mousemove', e => {
  if (state !== 'night' && state !== 'ending') return;
  if (e.target !== canvas) return;
  N.look.tx = -((e.clientX / innerWidth) - 0.5) * 2;
  N.look.ty = -((e.clientY / innerHeight) - 0.5) * 2 * 0.6;
});

$('btnSnd').onclick = e => {
  const m = SFX.toggleMute();
  e.currentTarget.classList.toggle('off', m);
  e.currentTarget.textContent = m ? '🔇' : '🔊';
};
$('btnVoice').onclick = e => {
  const v = SFX.toggleVoice();
  e.currentTarget.classList.toggle('off', !v);
};

$('startBtn').onclick = () => {
  SFX.init();
  SFX.startRoom();
  $('menu').classList.add('hidden');
  $('hudRoom').classList.remove('hidden');
  state = 'room';
};

buildRoom();
buildNight();
activeScene = R.scene;
activeCam = R.cam;
R.player.g.position.set(0.5, 0, 2.6);

// Configurar pipeline de postprocesado con respaldo directo
let composer = null, renderPass = null, bloomPass = null, horrorPass = null;
try {
  composer = new EffectComposer(renderer);
  renderPass = new RenderPass(activeScene, activeCam);
  bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.55, 0.82);
  horrorPass = new ShaderPass(HorrorPostShader);
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(horrorPass);
  composer.addPass(outputPass);
} catch (e) {
  composer = null;
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  [R.cam, N.cam].forEach(c => { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); });
  if (composer) composer.setSize(innerWidth, innerHeight);
  if (bloomPass) bloomPass.resolution.set(innerWidth, innerHeight);
});

let last = performance.now(), T = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  T += dt;

  if (activeScene === R.scene) {
    updateRoom(dt, T, { state, keys, joy, read, actLabel: ACT, promptEl: $('prompt') });
    if (bloomPass && horrorPass) {
      bloomPass.strength = lerp(bloomPass.strength, 0.28, 0.08);
      bloomPass.threshold = 0.84;
      horrorPass.uniforms.uTime.value = T;
      horrorPass.uniforms.uGrain.value = 0.024;
      horrorPass.uniforms.uChroma.value = 0.0005;
      horrorPass.uniforms.uDark.value = 0.22;
    }
  } else {
    updateNight(dt, T, level, SFX);
    if (bloomPass && horrorPass) {
      const neg = Math.max(0, -level), pos = Math.max(0, level);
      bloomPass.strength = lerp(bloomPass.strength, 0.42 + pos * 0.055 + neg * 0.03, 0.06);
      bloomPass.threshold = 0.72;
      horrorPass.uniforms.uTime.value = T;
      horrorPass.uniforms.uGrain.value = 0.042 + neg * 0.015;
      horrorPass.uniforms.uChroma.value = 0.0008 + neg * 0.0012 + (N.shake || 0) * 0.006;
      horrorPass.uniforms.uDark.value = 0.28 + neg * 0.08 - pos * 0.04;
    }
  }

  if (composer) composer.render();
  else renderer.render(activeScene, activeCam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
