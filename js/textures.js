import * as THREE from 'three';

const rand = (a, b) => a + Math.random() * (b - a);

export function canvasTex(w, h, draw, rep, isData = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = isData ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rep) t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 4;
  return t;
}

export const glowTex = canvasTex(128, 128, g => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.22, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.55, 'rgba(255,255,255,0.12)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
});

export const mistTex = canvasTex(128, 128, g => {
  for (let i = 0; i < 14; i++) {
    const x = 64 + rand(-24, 24), y = 64 + rand(-24, 24), r = rand(22, 46);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.14)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
});

export const integralSpriteTex = canvasTex(128, 128, g => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  gr.addColorStop(0, 'rgba(255,235,165,0.75)');
  gr.addColorStop(0.45, 'rgba(255,210,110,0.22)');
  gr.addColorStop(1, 'rgba(255,200,90,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,248,220,0.95)';
  g.font = 'italic bold 66px Georgia, serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = '#ffd56b';
  g.shadowBlur = 16;
  g.fillText('∫', 64, 66);
});

export function makeWoodFloorPBR() {
  const rep = [3, 3];
  const map = canvasTex(512, 512, (g, w, h) => {
    const planks = 8, ph = h / planks;
    for (let i = 0; i < planks; i++) {
      const y0 = i * ph;
      const hue = 27 + rand(-3, 3), sat = 42 + rand(-6, 6), lit = 26 + rand(-4, 6);
      g.fillStyle = `hsl(${hue},${sat}%,${lit}%)`;
      g.fillRect(0, y0, w, ph);
      // vetas de madera
      for (let k = 0; k < 22; k++) {
        g.strokeStyle = `rgba(35,15,4,${rand(0.08, 0.24)})`;
        g.lineWidth = rand(0.8, 2.2);
        g.beginPath();
        const yy = y0 + rand(2, ph - 2);
        g.moveTo(0, yy);
        g.bezierCurveTo(w * 0.3, yy + rand(-4, 4), w * 0.7, yy + rand(-4, 4), w, yy + rand(-2, 2));
        g.stroke();
      }
      // junta horizontal y vertical alternada
      g.fillStyle = 'rgba(10,5,2,0.55)';
      g.fillRect(0, y0, w, 2);
      const vx = ((i * 197 + 90) % (w - 80)) + 40;
      g.fillRect(vx, y0, 2, ph);
      // clavos sutiles
      g.fillStyle = 'rgba(20,12,8,0.55)';
      g.beginPath();
      g.arc(vx + 10, y0 + 10, 2, 0, 7);
      g.arc(vx + 10, y0 + ph - 10, 2, 0, 7);
      g.fill();
    }
  }, rep);

  const bumpMap = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#999';
    g.fillRect(0, 0, w, h);
    const planks = 8, ph = h / planks;
    for (let i = 0; i < planks; i++) {
      const y0 = i * ph;
      for (let k = 0; k < 18; k++) {
        g.strokeStyle = `rgba(90,90,90,${rand(0.15, 0.35)})`;
        g.beginPath();
        const yy = y0 + rand(2, ph - 2);
        g.moveTo(0, yy);
        g.lineTo(w, yy + rand(-2, 2));
        g.stroke();
      }
      g.fillStyle = '#181818';
      g.fillRect(0, y0, w, 3);
      const vx = ((i * 197 + 90) % (w - 80)) + 40;
      g.fillRect(vx, y0, 3, ph);
    }
  }, rep, true);

  return { map, bumpMap };
}

export function makeWallpaperPBR() {
  const rep = [4, 1];
  const map = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#9c8c72';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = 'rgba(255,245,225,0.08)';
      g.fillRect(x, 0, 14, h);
      g.fillStyle = 'rgba(40,30,20,0.06)';
      g.fillRect(x + 14, 0, 2, h);
    }
    // zócalo de madera inferior (wainscoting)
    g.fillStyle = '#4e3522';
    g.fillRect(0, h * 0.72, w, h * 0.28);
    g.fillStyle = '#68472d';
    g.fillRect(0, h * 0.72, w, 6);
    for (let x = 8; x < w; x += 64) {
      g.strokeStyle = '#3b2616';
      g.lineWidth = 3;
      g.strokeRect(x, h * 0.77, 48, h * 0.18);
    }
    // desgaste sutil
    for (let i = 0; i < 65; i++) {
      g.fillStyle = `rgba(60,42,24,${rand(0.04, 0.12)})`;
      g.beginPath();
      g.arc(rand(0, w), rand(0, h * 0.7), rand(2, 7), 0, 7);
      g.fill();
    }
  }, rep);

  const bumpMap = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#888';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = '#9c9c9c';
      g.fillRect(x, 0, 14, h * 0.72);
    }
    g.fillStyle = '#b0b0b0';
    g.fillRect(0, h * 0.72, w, 6);
    for (let x = 8; x < w; x += 64) {
      g.strokeStyle = '#555';
      g.lineWidth = 4;
      g.strokeRect(x, h * 0.77, 48, h * 0.18);
    }
  }, rep, true);

  return { map, bumpMap };
}

export function makeRugTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.fillStyle = '#63223b';
    g.fillRect(0, 0, w, h);
    const rings = [
      [250, '#7c2b4a'], [226, '#d9b56c'], [214, '#541a31'],
      [180, '#2a4168'], [148, '#d9b56c'], [138, '#7c2b4a'],
      [90, '#2a4168'], [52, '#d9b56c'], [30, '#63223b']
    ];
    rings.forEach(([r, col]) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fill();
    });
    // patrón radial tejido
    g.strokeStyle = 'rgba(255,235,180,0.22)';
    g.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 55, cy + Math.sin(a) * 55);
      g.lineTo(cx + Math.cos(a) * 210, cy + Math.sin(a) * 210);
      g.stroke();
    }
  });
}

export function makeQuiltTex() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#244d8a';
    g.fillRect(0, 0, w, h);
    const s = 32;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        if (((x + y) / s) % 2 === 0) {
          g.fillStyle = 'rgba(255,255,255,0.08)';
          g.fillRect(x + 2, y + 2, s - 4, s - 4);
        }
        g.strokeStyle = 'rgba(15,30,60,0.35)';
        g.strokeRect(x, y, s, s);
      }
    }
    // estrellitas sutiles en la colcha
    g.fillStyle = 'rgba(255,235,170,0.35)';
    for (let i = 0; i < 36; i++) {
      g.beginPath();
      g.arc(rand(8, w - 8), rand(8, h - 8), rand(1.2, 2.6), 0, 7);
      g.fill();
    }
  }, [2, 2]);
}

export function makeClockDialTex() {
  return canvasTex(256, 256, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.fillStyle = '#f4edd6';
    g.beginPath();
    g.arc(cx, cy, 122, 0, 7);
    g.fill();
    g.strokeStyle = '#3a2414';
    g.lineWidth = 8;
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = '#2a1a0e';
      g.lineWidth = i % 3 === 0 ? 5 : 2.5;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90);
      g.lineTo(cx + Math.cos(a) * 108, cy + Math.sin(a) * 108);
      g.stroke();
    }
    g.fillStyle = '#2a1a0e';
    g.beginPath();
    g.arc(cx, cy, 7, 0, 7);
    g.fill();
  });
}

export function makePosterTex(kind) {
  return canvasTex(256, 320, (g, w, h) => {
    if (kind === 'planeta') {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#0d1430');
      gr.addColorStop(1, '#1d2d5a');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.75)';
      for (let i = 0; i < 55; i++) g.fillRect(rand(6, w - 6), rand(6, h - 50), rand(1, 2.5), rand(1, 2.5));
      const pg = g.createRadialGradient(112, 126, 8, 128, 140, 58);
      pg.addColorStop(0, '#ffd480');
      pg.addColorStop(0.6, '#d97a2b');
      pg.addColorStop(1, '#662610');
      g.fillStyle = pg;
      g.beginPath();
      g.arc(128, 140, 56, 0, 7);
      g.fill();
      g.strokeStyle = 'rgba(250,224,160,0.85)';
      g.lineWidth = 7;
      g.beginPath();
      g.ellipse(128, 140, 102, 22, -0.35, 0, 7);
      g.stroke();
      g.fillStyle = '#f6ebd2';
      g.font = 'bold 20px Georgia, serif';
      g.textAlign = 'center';
      g.fillText('SATURNO', 128, 286);
    } else if (kind === 'calculo') {
      g.fillStyle = '#182b22';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.lineWidth = 2;
      g.strokeRect(10, 10, w - 20, h - 20);
      // gráfica bajo la curva estilo tiza
      g.strokeStyle = 'rgba(255,255,255,0.7)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(32, 220); g.lineTo(224, 220);
      g.moveTo(46, 236); g.lineTo(46, 96);
      g.stroke();
      g.fillStyle = 'rgba(130,220,180,0.32)';
      g.beginPath();
      g.moveTo(64, 220);
      for (let x = 64; x <= 200; x += 8) {
        const t = (x - 64) / 136;
        const y = 210 - Math.sin(t * Math.PI) * 85 - t * 20;
        g.lineTo(x, y);
      }
      g.lineTo(200, 220);
      g.closePath();
      g.fill();
      g.strokeStyle = '#ffe29a';
      g.lineWidth = 3.5;
      g.beginPath();
      for (let x = 52; x <= 212; x += 6) {
        const t = (x - 64) / 136;
        const y = 210 - Math.sin(Math.max(0, t) * Math.PI) * 85 - Math.max(0, t) * 20;
        if (x === 52) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      g.fillStyle = '#f2f0e4';
      g.font = 'italic 30px Georgia, serif';
      g.textAlign = 'center';
      g.fillText('∫ f(x) dx', 128, 66);
      g.font = '15px Georgia, serif';
      g.fillStyle = '#cbe2d5';
      g.fillText('APUNTES DE CÁLCULO', 128, 282);
    } else {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#130c24');
      gr.addColorStop(1, '#2c1747');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,220,150,0.45)';
      g.lineWidth = 1.5;
      const pts = [[50, 80], [95, 65], [140, 95], [190, 70], [165, 145], [105, 165], [60, 140]];
      g.beginPath();
      pts.forEach(([x, y], idx) => idx ? g.lineTo(x, y) : g.moveTo(x, y));
      g.closePath();
      g.stroke();
      pts.forEach(([x, y]) => {
        g.fillStyle = '#fff5cc';
        g.beginPath();
        g.arc(x, y, 4.5, 0, 7);
        g.fill();
      });
      for (let i = 0; i < 45; i++) {
        g.fillStyle = 'rgba(255,240,200,0.6)';
        g.fillRect(rand(8, w - 8), rand(8, h - 55), 2, 2);
      }
      g.fillStyle = '#ffe8b8';
      g.font = 'bold 18px Georgia, serif';
      g.textAlign = 'center';
      g.fillText('CONSTELACIONES', 128, 286);
    }
  });
}

export function makeWindowGlassTex() {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#070b22');
    gr.addColorStop(0.55, '#172554');
    gr.addColorStop(1, '#2c3d75');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(255,255,255,${rand(0.4, 0.95)})`;
      const r = rand(0.8, 2);
      g.fillRect(rand(0, w), rand(0, h * 0.85), r, r);
    }
    // halo lunar
    const mg = g.createRadialGradient(178, 72, 10, 178, 72, 74);
    mg.addColorStop(0, 'rgba(255,248,210,0.45)');
    mg.addColorStop(1, 'rgba(255,248,210,0)');
    g.fillStyle = mg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#faf0cb';
    g.beginPath();
    g.arc(178, 72, 26, 0, 7);
    g.fill();
    g.fillStyle = '#15224c';
    g.beginPath();
    g.arc(189, 64, 22, 0, 7);
    g.fill();
    // silueta sutil de árboles/tejados lejanos
    g.fillStyle = '#070b1a';
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 18) {
      g.lineTo(x, h - 22 - Math.sin(x * 0.08) * 14 - rand(0, 10));
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();
  });
}

export function makeBookCoverTex(hexColor) {
  const c = new THREE.Color(hexColor);
  return canvasTex(128, 192, (g, w, h) => {
    g.fillStyle = `#${c.getHexString()}`;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(0, 0, 16, h);
    g.strokeStyle = 'rgba(245,212,130,0.8)';
    g.lineWidth = 3;
    g.strokeRect(22, 14, w - 34, h - 28);
    g.fillStyle = 'rgba(250,224,148,0.88)';
    g.font = 'italic bold 48px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('∫', w * 0.56, h * 0.45);
    g.fillRect(36, h * 0.72, w - 60, 4);
    g.fillRect(46, h * 0.78, w - 80, 3);
  });
}

export function makeNightStonePBR() {
  const rep = [12, 12];
  const map = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#1f1d1b';
    g.fillRect(0, 0, w, h);
    // baldosas irregulares rotas
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        const v = Math.floor(rand(24, 42));
        g.fillStyle = `rgb(${v},${v - 2},${v - 3})`;
        g.fillRect(x + 2, y + 2, 60, 60);
      }
    }
    for (let i = 0; i < 1200; i++) {
      const v = Math.floor(rand(14, 65));
      g.fillStyle = `rgba(${v},${v - 2},${v - 4},0.45)`;
      g.fillRect(rand(0, w), rand(0, h), rand(1, 4), rand(1, 4));
    }
    g.strokeStyle = 'rgba(0,0,0,0.75)';
    g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      let x = rand(0, w), y = rand(0, h);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += rand(-35, 35);
        y += rand(-35, 35);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }, rep);

  const bumpMap = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#888';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#222';
    g.lineWidth = 4;
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        g.strokeRect(x, y, 64, 64);
      }
    }
    for (let i = 0; i < 900; i++) {
      const v = Math.floor(rand(90, 175));
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(rand(0, w), rand(0, h), rand(2, 5), rand(2, 5));
    }
  }, rep, true);

  return { map, bumpMap };
}

export function makeRitualCircleTex() {
  return canvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 4;
    [238, 224, 172, 118].forEach((r, idx) => {
      g.lineWidth = idx === 0 ? 5 : 2.5;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
    });
    // octágono interior
    g.lineWidth = 2;
    for (let s = 0; s < 2; s++) {
      g.beginPath();
      for (let i = 0; i <= 4; i++) {
        const a = (i / 4) * Math.PI * 2 + s * (Math.PI / 4);
        const x = cx + Math.cos(a) * 172, y = cy + Math.sin(a) * 172;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    // símbolos de cálculo alrededor del anillo
    const glyphs = ['∫', 'dx', 'Σ', '∞', 'π', '∂', 'lim', 'Δ'];
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.font = 'italic bold 24px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    glyphs.forEach((sym, i) => {
      const a = (i / glyphs.length) * Math.PI * 2;
      g.save();
      g.translate(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198);
      g.rotate(a + Math.PI / 2);
      g.fillText(sym, 0, 0);
      g.restore();
    });
  });
}

export function makeCreatureSkinPBR() {
  const map = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#aba496';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 45; i++) {
      g.strokeStyle = `rgba(55,40,45,${rand(0.12, 0.34)})`;
      g.lineWidth = rand(0.6, 2);
      let x = rand(0, w), y = rand(0, h);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += rand(-20, 20);
        y += rand(-20, 20);
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 180; i++) {
      g.fillStyle = `rgba(30,25,22,${rand(0.05, 0.16)})`;
      g.beginPath();
      g.arc(rand(0, w), rand(0, h), rand(1, 5), 0, 7);
      g.fill();
    }
  });

  const bumpMap = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#888';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 45; i++) {
      g.strokeStyle = 'rgba(40,40,40,0.45)';
      g.lineWidth = 1.5;
      let x = rand(0, w), y = rand(0, h);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += rand(-20, 20);
        y += rand(-20, 20);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }, null, true);

  return { map, bumpMap };
}
