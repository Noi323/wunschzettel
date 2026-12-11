/* Pixel-Dorf im Schwarzwald: Himmel, Mond, Hügel, Fachwerkhäuser, Bäume.
   Wird vom Intro und vom Fußbereich benutzt. */
(function () {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const SNOW_L = '#f1f5ff', SNOW_M = '#dbe4f8', SNOW_D = '#aebbe0';
  const BEAM = '#4b2d1f';

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  function px(ctx, x, y, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); }
  function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

  const SKY_STOPS = [[0, '#03051a'], [0.42, '#0a0f30'], [0.74, '#171a4b'], [1, '#3d2d68']].map(([t, c]) => [t, hexRgb(c)]);
  function skyAt(t) {
    for (let i = 1; i < SKY_STOPS.length; i++) {
      const [t1, c1] = SKY_STOPS[i], [t0, c0] = SKY_STOPS[i - 1];
      if (t <= t1) { const k = (t - t0) / (t1 - t0); return c0.map((v, j) => Math.round(v + (c1[j] - v) * k)); }
    }
    return SKY_STOPS[SKY_STOPS.length - 1][1];
  }

  function drawSky(ctx, v, R) {
    const W = v.W, H = Math.min(v.H, v.groundY + 6);
    const img = ctx.createImageData(W, H), d = img.data;
    const L = 14, pal = [];
    for (let i = 0; i <= L; i++) pal.push(skyAt(i / L));
    for (let y = 0; y < H; y++) {
      const tt = (y / H) * L, base = Math.floor(tt), fr = tt - base;
      for (let x = 0; x < W; x++) {
        const c = pal[Math.min(L, fr > BAYER[(y & 3) * 4 + (x & 3)] ? base + 1 : base)];
        const k = (y * W + x) * 4;
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const n = Math.round(W * v.groundY / 120);
    for (let i = 0; i < n; i++) {
      const x = (R() * W) | 0, y = (Math.pow(R(), 1.3) * v.groundY * 0.82) | 0, b = R();
      if (b > 0.94 && v.twinkle.length < W / 10) { v.twinkle.push({ x, y, sp: 1 + R() * 2.5, ph: R() * 6.28 }); continue; }
      px(ctx, x, y, b > 0.85 ? '#ffffff' : b > 0.6 ? '#cbd4ff' : b > 0.35 ? '#8a93cc' : '#545c97');
    }
    if (v.moon) drawMoon(ctx, v.moon);
  }

  function drawMoon(ctx, m) {
    const { x: cx, y: cy, r } = m;
    const craters = [[-0.3, -0.25, 0.2], [0.25, 0.3, 0.15], [0.38, -0.35, 0.1], [-0.12, 0.45, 0.1], [-0.45, 0.15, 0.08]];
    for (let y = -r - 10; y <= r + 10; y++) for (let x = -r - 10; x <= r + 10; x++) {
      const d = Math.hypot(x, y), X = cx + x, Y = cy + y;
      if (d <= r) {
        let col = '#fbf3d6';
        if (d > r - 1.2) col = '#efe3bb';
        for (const [a, b, s] of craters) if (Math.hypot(x - a * r, y - b * r) < s * r) col = '#e6d7aa';
        if (x + y * 0.3 < -r * 0.55 && d > r * 0.55) col = '#e9dcb1';
        px(ctx, X, Y, col);
      } else if (d <= r + 3) {
        if (((X + Y) & 1) === 0) px(ctx, X, Y, '#4c5296');
      } else if (d <= r + 8) {
        if ((X & 1) === 0 && (Y & 1) === 0) px(ctx, X, Y, '#2c3172');
      }
    }
  }

  function silTree(ctx, x, baseY, h, col, snow) {
    for (let r = 0; r < h; r++) {
      const t = r / h;
      const w = Math.max(0, Math.round((1 - t) * h * 0.33 * (0.7 + 0.3 * ((r % 3) / 2))));
      rect(ctx, x - w, baseY - r, w * 2 + 1, 1, col);
      if (snow && r % 3 === 2 && w > 0) { px(ctx, x - w, baseY - r, snow); px(ctx, x + w, baseY - r, snow); }
    }
  }

  function drawHills(ctx, v, R) {
    const { W, groundY: g } = v, p1 = R() * 6, p2 = R() * 6;
    const far = [], near = [];
    for (let x = 0; x < W; x++) {
      far[x] = Math.round(g - 24 - 9 * Math.sin(x * 0.019 + p1) - 4 * Math.sin(x * 0.061 + p2));
      near[x] = Math.round(g - 9 - 4 * Math.sin(x * 0.041 + p2 * 1.3) - 2 * Math.sin(x * 0.11));
    }
    for (let x = 0; x < W; x++) { rect(ctx, x, far[x], 1, g - far[x] + 6, '#121842'); if (R() < 0.45) px(ctx, x, far[x], '#252c62'); }
    for (let x = 0; x < W; x++) if (R() < 0.2) silTree(ctx, x, far[x] + 1, 4 + ((R() * 8) | 0), '#0d1236', '#27306a');
    for (let x = 0; x < W; x++) { rect(ctx, x, near[x], 1, g - near[x] + 6, '#171e4c'); if (R() < 0.35) px(ctx, x, near[x], '#2c3471'); }
    for (let x = 0; x < W; x++) if (R() < 0.09) silTree(ctx, x, near[x] + 2, 8 + ((R() * 9) | 0), '#0b0f2c', '#3a4380');
  }

  function drawGround(ctx, v, R) {
    const { W, H, groundY: g } = v, ph = R() * 6;
    const cols = ['#f1f5ff', '#e2e9fa', '#cdd7f2', '#b6c3e6', '#9eacd8'];
    const span = Math.max(10, H - g);
    for (let x = 0; x < W; x++) {
      const top = Math.round(g + Math.sin(x * 0.07 + ph) * 1.2 + Math.sin(x * 0.019) * 1.5);
      for (let y = top; y < H; y++) {
        const t = ((y - top) / span) * (cols.length - 1), b = Math.floor(t), fr = t - b;
        px(ctx, x, y, cols[Math.min(cols.length - 1, fr > BAYER[(y & 3) * 4 + (x & 3)] ? b + 1 : b)]);
      }
      px(ctx, x, top, '#ffffff');
      if (R() < 0.07) px(ctx, x, top + 1 + ((R() * Math.max(1, H - top - 2)) | 0), '#ffffff');
    }
  }

  function makeHouse(cx, baseY, w, wallH, R) {
    const x0 = cx - (w >> 1), eaveY = baseY - wallH, over = 3 + ((R() * 2) | 0);
    const roofH = Math.round(w * 0.45 + R() * 4), ridgeY = eaveY - roofH;
    const topHalf = Math.max(4, Math.round(w * 0.2));
    const nS = Math.max(2, Math.floor((w - 2) / 8)), sx0 = x0 + Math.round((w - nS * 8) / 2);
    const doorSlot = nS > 2 ? 1 + Math.floor(R() * (nS - 2)) : nS - 1;
    const windows = [];
    for (let i = 0; i < nS; i++) if (i !== doorSlot) windows.push({ x: sx0 + i * 8 + 2, y: eaveY + 4, w: 5, h: 5 });
    const chX = cx + Math.round((R() * 2 - 1) * Math.max(0, topHalf - 3));
    return {
      cx, baseY, w, wallH, x0, eaveY, over, roofH, ridgeY, topHalf, nS, sx0, doorSlot, windows,
      wall: R() < 0.5 ? '#e8d5ae' : '#efdfc2',
      door: { x: sx0 + doorSlot * 8 + 2, y: baseY - 9, w: 5, h: 9 },
      chimney: { x: chX, y: ridgeY - 7 }, flash: 0,
    };
  }

  function drawHouse(ctx, h, R) {
    rect(ctx, h.x0, h.eaveY, h.w, h.wallH, h.wall);
    rect(ctx, h.x0, h.eaveY, h.w, 2, '#a88f6b');
    rect(ctx, h.x0, h.baseY - 2, h.w, 2, '#7d7f99');
    rect(ctx, h.x0, h.eaveY, 1, h.wallH - 2, BEAM);
    rect(ctx, h.x0 + h.w - 1, h.eaveY, 1, h.wallH - 2, BEAM);
    for (let i = 0; i <= h.nS; i++) rect(ctx, h.sx0 + i * 8, h.eaveY, 1, h.wallH - 2, BEAM);
    rect(ctx, h.x0, h.eaveY + 2, h.w, 1, BEAM);
    const midY = h.eaveY + 11;
    if (midY < h.baseY - 4) {
      for (let i = 0; i < h.nS; i++) {
        if (i === h.doorSlot) continue;
        const sx = h.sx0 + i * 8;
        rect(ctx, sx, midY, 8, 1, BEAM);
        for (let k = 0; k < 7 && midY + 1 + k < h.baseY - 2; k++) px(ctx, sx + 1 + k, midY + 1 + k, BEAM);
      }
    }
    for (const w of h.windows) {
      rect(ctx, w.x - 1, w.y - 1, w.w + 2, w.h + 2, BEAM);
      rect(ctx, w.x, w.y, w.w, w.h, '#ffc94f');
      rect(ctx, w.x, w.y, 2, 2, '#fff0b0');
      rect(ctx, w.x + 2, w.y, 1, w.h, '#c47a24');
      rect(ctx, w.x, w.y + 2, w.w, 1, '#c47a24');
      rect(ctx, w.x - 1, w.y + w.h + 1, w.w + 2, 1, SNOW_L);
    }
    const d = h.door;
    rect(ctx, d.x - 1, d.y - 1, d.w + 2, d.h + 1, BEAM);
    rect(ctx, d.x, d.y, d.w, d.h, '#7a4425');
    rect(ctx, d.x + 1, d.y + 1, 3, 3, '#2f9a55');
    px(ctx, d.x + 2, d.y + 2, '#7a4425');
    px(ctx, d.x + 2, d.y + 4, '#d8343f');
    px(ctx, d.x + 4, d.y + 5, '#f5c443');

    const r0 = Math.ceil(h.roofH * 0.22);
    for (let r = 0; r <= h.roofH; r++) {
      const y = h.eaveY - 1 - r, t = r / h.roofH;
      const half = Math.round(h.w / 2 + h.over - (h.w / 2 + h.over - h.topHalf) * t);
      const xL = h.cx - half, xR = h.cx + half;
      if (r < r0) {
        rect(ctx, xL, y, xR - xL + 1, 1, r === 0 ? '#3a2015' : (r % 2 ? '#6b3a26' : '#57301f'));
      } else {
        rect(ctx, xL, y, xR - xL + 1, 1, SNOW_L);
        rect(ctx, xL, y, 2, 1, SNOW_D);
        px(ctx, xR, y, SNOW_M);
        if (r % 3 === 0) for (let k = 0; k < 2; k++) px(ctx, xL + 2 + ((R() * (xR - xL - 3)) | 0), y, SNOW_M);
      }
      if (r === r0) for (let x = xL; x <= xR; x++) if (R() < 0.4) px(ctx, x, y + 1, SNOW_L);
    }
    const c = h.chimney;
    rect(ctx, c.x - 2, c.y + 1, 4, h.ridgeY + 3 - (c.y + 1), '#8e3b2e');
    px(ctx, c.x - 1, c.y + 3, '#6a2a20'); px(ctx, c.x + 1, c.y + 5, '#6a2a20'); px(ctx, c.x - 2, c.y + 6, '#6a2a20');
    rect(ctx, c.x - 3, c.y, 6, 2, SNOW_L);
    px(ctx, c.x - 3, c.y + 1, SNOW_D);
    for (let x = h.x0 - h.over + 1; x < h.x0 + h.w + h.over - 1; x += 2 + ((R() * 3) | 0)) {
      const L = 1 + ((R() * 3) | 0);
      for (let k = 0; k < L; k++) px(ctx, x, h.eaveY + k, k === 0 ? '#ffffff' : '#bfe0ff');
    }
    for (let x = h.x0 - 2; x < h.x0 + h.w + 2; x++) {
      if (R() < 0.7) px(ctx, x, h.baseY - 1, SNOW_L);
      if (R() < 0.25) px(ctx, x, h.baseY - 2, SNOW_L);
    }
  }

  const LIGHT_COLS = ['#ff4a4a', '#ffd34a', '#4ad6ff', '#ff7ad1', '#7dff8a'];
  function drawTree(ctx, t, R) {
    rect(ctx, t.x - 1, t.baseY - 3, 3, 3, BEAM);
    const tiers = 3, tierLen = t.h / tiers;
    for (let r = 0; r < t.h; r++) {
      const y = t.baseY - 3 - r, f = (r / tierLen) % 1;
      const half = Math.round((1 - r / t.h) * t.h * 0.36 + (1 - f) * 2);
      rect(ctx, t.x - half, y, half * 2 + 1, 1, '#1f5a3c');
      px(ctx, t.x - half, y, '#163f2b');
      px(ctx, t.x + half, y, '#2c7a50');
      if (f < 1 / tierLen + 0.01) { px(ctx, t.x - half, y, SNOW_L); px(ctx, t.x + half, y, SNOW_L); if (half > 2) px(ctx, t.x - half + 1, y, SNOW_M); }
      if (half > 1 && R() < 0.33) t.lights.push({ x: t.x - half + 1 + ((R() * (half * 2 - 1)) | 0), y, c: LIGHT_COLS[(R() * LIGHT_COLS.length) | 0], ph: R() * 10 });
    }
    const y = t.baseY - 3 - t.h;
    px(ctx, t.x, y - 1, '#f5c443'); px(ctx, t.x - 1, y, '#f5c443'); px(ctx, t.x + 1, y, '#f5c443');
    px(ctx, t.x, y, '#fff3a8'); px(ctx, t.x, y + 1, '#f5c443');
  }

  function Village(W, H, opt) {
    opt = opt || {};
    const R = mulberry32(opt.seed || 11);
    const v = { W, H, twinkle: [], houses: [], trees: [], smoke: [], smokeT: 0 };
    v.groundY = opt.groundY != null ? opt.groundY : H - Math.max(18, Math.round(H * 0.17));
    v.moon = opt.moon || null;
    v.bg = document.createElement('canvas'); v.bg.width = W; v.bg.height = H;
    v.fg = document.createElement('canvas'); v.fg.width = W; v.fg.height = H;
    const b = v.bg.getContext('2d'), f = v.fg.getContext('2d');
    if (opt.sky !== false) drawSky(b, v, R);
    drawHills(b, v, R);
    drawGround(f, v, R);

    const n = opt.houses || Math.max(3, Math.floor(W / 64));
    const slot = W / n;
    for (let i = 0; i < n; i++) {
      const cx = Math.round(slot * (i + 0.5) + (R() - 0.5) * slot * 0.2);
      const w = Math.round(26 + R() * 12);
      const wallH = Math.round(15 + R() * 5);
      v.houses.push(makeHouse(cx, v.groundY + 1, w, wallH, R));
    }
    for (let i = 0; i <= n; i++) {
      const left = i === 0 ? 0 : v.houses[i - 1].x0 + v.houses[i - 1].w + v.houses[i - 1].over;
      const right = i === n ? W : v.houses[i].x0 - v.houses[i].over;
      if (right - left > 16) {
        v.trees.push({ x: Math.round((left + right) / 2), baseY: v.groundY + 2, h: Math.min(26, 12 + ((R() * 12) | 0)), lights: [] });
      }
    }
    v.trees.forEach(t => drawTree(f, t, R));
    v.houses.forEach(h => drawHouse(f, h, R));
    return v;
  }

  /* bewegte Details: Sterne, Fensterlicht, Lichterketten, Rauch */
  function drawLive(ctx, v, t, dt) {
    for (const s of v.twinkle) {
      const a = 0.5 + 0.5 * Math.sin(t * s.sp + s.ph);
      px(ctx, s.x, s.y, '#ffffff');
      if (a > 0.6) {
        ctx.globalAlpha = (a - 0.6) / 0.4;
        px(ctx, s.x - 1, s.y, '#9fb0ff'); px(ctx, s.x + 1, s.y, '#9fb0ff');
        px(ctx, s.x, s.y - 1, '#9fb0ff'); px(ctx, s.x, s.y + 1, '#9fb0ff');
        ctx.globalAlpha = 1;
      }
    }
    for (const h of v.houses) {
      for (const w of h.windows) {
        ctx.globalAlpha = 0.1 + 0.04 * Math.sin(t * 2 + w.x) + h.flash * 0.35;
        rect(ctx, w.x - 3, w.y - 3, w.w + 6, w.h + 6, '#ffc94f');
        if (h.flash > 0) { ctx.globalAlpha = h.flash; rect(ctx, w.x, w.y, w.w, w.h, '#fffbe0'); }
      }
      ctx.globalAlpha = 1;
      h.flash = Math.max(0, h.flash - dt * 1.1);
    }
    for (const tr of v.trees) {
      tr.lights.forEach((l, i) => {
        if (((t * 2.2 + l.ph) | 0) % 3 !== 0) px(ctx, l.x, l.y, l.c);
      });
    }
    v.smokeT += dt;
    if (v.smokeT > 0.22) {
      v.smokeT = 0;
      for (const h of v.houses) v.smoke.push({ x: h.chimney.x + (Math.random() * 2 - 1), y: h.chimney.y - 1, vx: 2 + Math.random() * 3, vy: -(4 + Math.random() * 4), age: 0, life: 2 + Math.random() * 1.4 });
    }
    for (let i = v.smoke.length - 1; i >= 0; i--) {
      const s = v.smoke[i];
      s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx += dt * 1.5;
      if (s.age > s.life) { v.smoke.splice(i, 1); continue; }
      ctx.globalAlpha = (1 - s.age / s.life) * 0.5;
      const sz = s.age < 0.5 ? 1 : s.age < 1.4 ? 2 : 3;
      rect(ctx, s.x - (sz >> 1), s.y - (sz >> 1), sz, sz, '#a7b0d6');
    }
    ctx.globalAlpha = 1;
  }

  window.Village = { create: Village, drawLive, px, rect };
})();
