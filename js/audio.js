// Motor de audio procedural (WebAudio): sin archivos externos.
export const SFX = (() => {
  let ctx, master, noiseBuf, muted = false, voiceOn = true, lvl = 0, gen = 0;
  let nodes = [], drone = null, wind = null, lp = null, diss = null;

  function init() {
    if (ctx) { ctx.resume(); return; }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.7; master.connect(ctx.destination);
    const len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f, dur, type = 'sine', vol = 0.1, delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, f, q, vol, delay = 0, f2) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(f, t);
    if (f2) bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.3); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(bp); bp.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.random() * 2 - 1; g.connect(p); p.connect(master); }
    else g.connect(master);
    s.start(t); s.stop(t + dur + 0.1);
  }
  function loop(fn, getDelay, my) {
    const run = () => { if (my !== gen) return; fn(); setTimeout(run, getDelay()); };
    setTimeout(run, getDelay());
  }
  function stopAll() {
    gen++;
    nodes.forEach(n => { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
    nodes = []; drone = wind = lp = diss = null;
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  function musicBox(vol = 0.05, low = false) {
    const f = PENTA[Math.floor(Math.random() * PENTA.length)] * (low ? 0.5 : 1);
    tone(f, 2.2, 'sine', vol); tone(f * 2, 1.2, 'triangle', vol * 0.3);
  }

  function startRoom() {
    if (!ctx) return; stopAll(); const my = gen;
    const g = ctx.createGain(); g.gain.value = 0.035; g.connect(master);
    [110, 165, 220.5].forEach(f => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(); nodes.push(o);
    });
    loop(() => musicBox(0.05), () => 1400 + Math.random() * 1800, my);
    loop(() => tone(900 + Math.random() * 50, 0.04, 'square', 0.01), () => 1000, my); // tic del reloj
  }
  function startNight() {
    if (!ctx) return; stopAll(); const my = gen;
    lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.connect(master);
    drone = ctx.createGain(); drone.gain.value = 0.22; drone.connect(lp);
    [55, 56.2, 82.4].forEach(f => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(drone); o.start(); nodes.push(o);
    });
    diss = ctx.createGain(); diss.gain.value = 0; diss.connect(lp);
    [60.6, 85.9].forEach(f => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(diss); o.start(); nodes.push(o); });
    const ns = ctx.createBufferSource(); ns.buffer = noiseBuf; ns.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.7;
    wind = ctx.createGain(); wind.gain.value = 0.05;
    ns.connect(bp); bp.connect(wind); wind.connect(master); ns.start(); nodes.push(ns);
    // latido
    loop(() => { tone(55, 0.2, 'sine', 0.5); tone(50, 0.25, 'sine', 0.4, 0.2); },
      () => lvl < 0 ? 650 - (-lvl) * 90 : 1200 + lvl * 120, my);
    // susurros
    loop(() => { if (lvl < 0) { noise(1.2 + Math.random(), 1800 + Math.random() * 1200, 8, 0.03 + (-lvl) * 0.02, 0, 2500 + Math.random() * 800); } },
      () => 2500 + Math.random() * 3500 - (-lvl) * 400, my);
    // crujidos y gritos lejanos (abismo)
    loop(() => { if (lvl <= -2) { noise(0.7, 90 + Math.random() * 120, 6, 0.18, 0, 60); if (lvl <= -3 && Math.random() < 0.6) { noise(1.6, 700 + Math.random() * 500, 4, 0.08, 0.3, 250); tone(160 + Math.random() * 80, 1.4, 'sawtooth', 0.025, 0.3); } } },
      () => 3500 + Math.random() * 3000 + lvl * 400, my);
    // caja de música (esperanza)
    loop(() => { if (lvl > 0) musicBox(0.02 + lvl * 0.012); }, () => 1800 + Math.random() * 1500, my);
    setLevel(0);
  }
  function setLevel(L) {
    lvl = L; if (!ctx || !lp) return;
    const t = ctx.currentTime;
    lp.frequency.setTargetAtTime(L < 0 ? 160 + (L + 4) * 20 : 220 + L * 160, t, 0.8);
    drone.gain.setTargetAtTime(L < 0 ? 0.22 + (-L) * 0.06 : Math.max(0.03, 0.2 - L * 0.045), t, 0.8);
    diss.gain.setTargetAtTime(L <= -2 ? (-L - 1) * 0.05 : 0, t, 0.8);
    wind.gain.setTargetAtTime(L < 0 ? 0.05 + (-L) * 0.025 : Math.max(0.01, 0.05 - L * 0.01), t, 0.8);
  }

  return {
    init, startRoom, startNight, setLevel, stop: stopAll,
    chime() { tone(660, 0.5, 'sine', 0.15); tone(880, 0.6, 'sine', 0.12, 0.12); tone(1320, 0.9, 'sine', 0.08, 0.24); },
    wrong() { tone(70, 0.9, 'sawtooth', 0.25); tone(73, 0.9, 'sawtooth', 0.2); noise(0.6, 300, 1, 0.2); },
    roar() { tone(55, 1.3, 'sawtooth', 0.3); tone(58, 1.3, 'sawtooth', 0.25); noise(1.1, 400, 1, 0.3, 0, 80); },
    choir() { [392, 494, 587, 784].forEach((f, i) => { tone(f, 3.2, 'sine', 0.05, i * 0.12); tone(f * 2, 2.6, 'triangle', 0.015, i * 0.12); }); },
    blip() { tone(80 + Math.random() * 40, 0.05, 'square', 0.025); },
    sting() { [110, 116.5, 233, 349].forEach(f => tone(f, 1.6, 'sawtooth', 0.22)); noise(1.5, 4000, 0.5, 0.4, 0, 200); },
    page() { noise(0.15, 3000, 1, 0.08); },
    bookGlow() { tone(1200, 0.3, 'sine', 0.05); tone(1600, 0.4, 'sine', 0.04, 0.08); },
    sleep() { [440, 392, 349, 294, 220].forEach((f, i) => tone(f, 2.5, 'sine', 0.06, i * 0.8)); },
    door() { noise(2.5, 200, 1, 0.3, 0, 900); tone(60, 2.5, 'sawtooth', 0.15); },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.7; if (muted) this.cancelSpeech(); return muted; },
    toggleVoice() { voiceOn = !voiceOn; if (!voiceOn) this.cancelSpeech(); return voiceOn; },
    speak(text) {
      if (muted || !voiceOn || !window.speechSynthesis) return;
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'es-ES'; u.pitch = 0.1; u.rate = 0.82; u.volume = 1;
        const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith('es'));
        if (v) u.voice = v;
        speechSynthesis.speak(u);
      } catch (e) {}
    },
    cancelSpeech() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} },
  };
})();
