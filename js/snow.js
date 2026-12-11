/* Live-Schnee in zwei Ebenen. Flocken der vorderen Ebene bleiben auf
   Elementen mit [data-cap] liegen und werden beim Drüberfahren abgeschüttelt. */
(function () {
  const back = document.getElementById('snowBack');
  const front = document.getElementById('snowFront');
  const bctx = back.getContext('2d'), fctx = front.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FRONT_Z = 0.56, CW = 3, MAXH = 12;

  let W = 0, H = 0, dpr = 1, t = 0, last = 0, running = false;
  let flakes = [], targets = [], bits = [];
  let mouseWind = 0, lastPX = null, lastScroll = scrollY;

  const dot = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,.9)');
    g.addColorStop(0.55, 'rgba(235,242,255,.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return c;
  })();
  const crystal = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const d = c.getContext('2d');
    d.translate(32, 32); d.strokeStyle = 'rgba(255,255,255,.95)'; d.lineCap = 'round'; d.lineWidth = 3.2;
    d.shadowColor = 'rgba(200,225,255,.9)'; d.shadowBlur = 6;
    for (let i = 0; i < 6; i++) {
      d.rotate(Math.PI / 3);
      d.beginPath();
      d.moveTo(0, 0); d.lineTo(0, -26);
      d.moveTo(0, -11); d.lineTo(-7, -18); d.moveTo(0, -11); d.lineTo(7, -18);
      d.moveTo(0, -19); d.lineTo(-4, -24); d.moveTo(0, -19); d.lineTo(4, -24);
      d.stroke();
    }
    return c;
  })();

  function make(anyY) {
    const z = Math.pow(Math.random(), 1.5);
    const cr = z > 0.8 && Math.random() < 0.3;
    const r = cr ? 3.5 + Math.random() * 4 : 0.7 + z * 2.6 + (z > 0.93 ? Math.random() * 3 : 0);
    return {
      x: Math.random() * W, y: anyY ? Math.random() * H : -10 - Math.random() * 60,
      z, r, cr, vy: 16 + z * 60 + Math.random() * 10,
      ph: Math.random() * 6.28, sw: 0.5 + Math.random() * 1.3, amp: 8 + Math.random() * 22,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.4,
      a: 0.35 + z * 0.6,
    };
  }

  function resize() {
    const oldW = W || innerWidth, oldH = H || innerHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    for (const c of [back, front]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const f of flakes) { f.x *= W / oldW; f.y *= H / oldH; }
    const want = Math.round(Math.min(340, Math.max(90, W * H / 6200)) * (reduce ? 0.35 : 1));
    while (flakes.length < want) flakes.push(make(true));
    flakes.length = want;
  }

  function setTargets(els) {
    const old = new Map(targets.map(o => [o.el, o]));
    targets = [...els].map(el => old.get(el) || { el, cols: null, inset: +el.dataset.capInset || 8, rotEl: el.closest('[data-rot]') });
  }

  function geom(o) {
    const r = o.el.getBoundingClientRect();
    if (r.bottom < -40 || r.top > H + 40 || r.width === 0) { o.vis = false; return; }
    o.vis = true;
    let ang = 0;
    if (o.rotEl) {
      const m = getComputedStyle(o.rotEl).transform;
      if (m && m !== 'none') { const v = m.slice(m.indexOf('(') + 1, -1).split(',').map(Number); ang = Math.atan2(v[1], v[0]); }
    }
    o.w = o.el.offsetWidth; o.h = o.el.offsetHeight;
    o.cx = r.left + r.width / 2; o.cy = r.top + r.height / 2;
    o.cos = Math.cos(ang); o.sin = Math.sin(ang); o.ang = ang;
    const n = Math.max(2, Math.floor((o.w - 2 * o.inset) / CW));
    if (!o.cols || o.cols.length !== n) {
      o.cols = new Float32Array(n);
      o.n = n;
      if (!o.seeded) { o.seeded = true; const ph = Math.random() * 6; for (let i = 0; i < n; i++) o.cols[i] = maxH(o, i) * (0.42 + 0.18 * Math.sin(i * 0.35 + ph) + Math.random() * 0.12); }
    }
    o.n = n;
  }

  const maxH = (o, i) => Math.min(MAXH, 1.2 + Math.min(i, o.n - 1 - i) * 0.85);

  function toLocal(o, x, y) {
    const dx = x - o.cx, dy = y - o.cy;
    return [dx * o.cos + dy * o.sin, -dx * o.sin + dy * o.cos];
  }

  function collide(f, x0, y0) {
    for (const o of targets) {
      if (!o.vis) continue;
      const [lx, ly] = toLocal(o, f.x, f.y);
      const i = Math.floor((lx + o.w / 2 - o.inset) / CW);
      if (i < 0 || i >= o.n) continue;
      const surf = -o.h / 2 - o.cols[i];
      if (ly < surf) continue;
      const [, ly0] = toLocal(o, x0, y0);
      if (ly0 > surf + 0.5) continue;
      const add = Math.max(0.6, f.r * 0.75);
      const c = o.cols;
      c[i] = Math.min(maxH(o, i), c[i] + add);
      if (i > 0) c[i - 1] = Math.min(maxH(o, i - 1), c[i - 1] + add * 0.5);
      if (i < o.n - 1) c[i + 1] = Math.min(maxH(o, i + 1), c[i + 1] + add * 0.5);
      return true;
    }
    return false;
  }

  function drawCap(o) {
    const c = o.cols, n = o.n;
    let sum = 0; for (let i = 0; i < n; i++) sum += c[i];
    if (sum < 0.4) return;
    for (let i = 1; i < n - 1; i++) c[i] += (c[i - 1] + c[i + 1] - 2 * c[i]) * 0.04;
    const top = -o.h / 2, x0 = -o.w / 2 + o.inset;
    fctx.save();
    fctx.translate(o.cx, o.cy); fctx.rotate(o.ang);
    fctx.beginPath();
    fctx.moveTo(x0 - 1, top + 1);
    let px = x0 - 1, py = top;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * CW + CW / 2, y = top - c[i];
      fctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x; py = y;
    }
    fctx.quadraticCurveTo(px, py, x0 + n * CW + 1, top);
    fctx.lineTo(x0 + n * CW + 1, top + 1);
    fctx.closePath();
    const g = fctx.createLinearGradient(0, top - MAXH, 0, top + 1);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#f1f6ff'); g.addColorStop(1, '#cfdcf3');
    fctx.fillStyle = g;
    fctx.shadowColor = 'rgba(190,215,255,.55)'; fctx.shadowBlur = 6;
    fctx.fill();
    fctx.restore();
  }

  function shake(el) {
    const o = targets.find(o => o.el === el);
    if (!o || !o.vis || !o.cols) return;
    const top = -o.h / 2, x0 = -o.w / 2 + o.inset;
    for (let i = 0; i < o.n; i++) {
      const h = o.cols[i];
      if (h < 0.6) continue;
      const k = 1 + ((h / 2.2) | 0);
      for (let j = 0; j < k; j++) {
        const lx = x0 + i * CW + Math.random() * CW, ly = top - Math.random() * h;
        bits.push({
          x: o.cx + lx * o.cos - ly * o.sin, y: o.cy + lx * o.sin + ly * o.cos,
          vx: (Math.random() - 0.5) * 80, vy: -30 - Math.random() * 70,
          r: 0.9 + Math.random() * 1.6, life: 1.2 + Math.random() * 0.6,
        });
      }
    }
    o.cols.fill(0);
  }

  function drawFlake(ctx, f) {
    if (f.cr) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(crystal, -f.r, -f.r, f.r * 2, f.r * 2);
      ctx.restore();
      return;
    }
    const s = f.r * 3.2;
    ctx.globalAlpha = f.a * (f.z > 0.93 ? 0.5 : 1);
    ctx.drawImage(dot, f.x - s / 2, f.y - s / 2, s, s);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now; t += dt;
    mouseWind *= Math.exp(-dt * 1.1);
    const wind = Math.sin(t * 0.11) * 14 + Math.sin(t * 0.037 + 2) * 10 + mouseWind;

    for (const o of targets) geom(o);
    bctx.clearRect(0, 0, W, H);
    fctx.clearRect(0, 0, W, H);

    for (const f of flakes) {
      const x0 = f.x, y0 = f.y;
      f.y += f.vy * dt;
      f.x += (wind * (0.35 + f.z) + Math.cos(t * f.sw + f.ph) * f.amp * (0.4 + f.z)) * dt;
      f.rot += f.vr * dt;
      if (f.z > FRONT_Z && f.y > 0 && collide(f, x0, y0)) { Object.assign(f, make(false)); continue; }
      if (f.y > H + 14) Object.assign(f, make(false));
      else if (f.y < -90) f.y += H + 90;
      if (f.x < -24) f.x += W + 48; else if (f.x > W + 24) f.x -= W + 48;
      drawFlake(f.z > FRONT_Z ? fctx : bctx, f);
    }
    bctx.globalAlpha = 1; fctx.globalAlpha = 1;

    for (const o of targets) if (o.vis) drawCap(o);

    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.vy += 340 * dt; b.vx *= 0.99; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || b.y > H + 10) { bits.splice(i, 1); continue; }
      fctx.globalAlpha = Math.min(1, b.life * 1.5);
      const s = b.r * 3;
      fctx.drawImage(dot, b.x - s / 2, b.y - s / 2, s, s);
    }
    fctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true; last = 0;
    requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  addEventListener('pointermove', e => {
    if (lastPX != null) mouseWind = Math.max(-150, Math.min(150, mouseWind + (e.clientX - lastPX) * 0.8));
    lastPX = e.clientX;
  }, { passive: true });
  addEventListener('scroll', () => {
    const dy = scrollY - lastScroll; lastScroll = scrollY;
    for (const f of flakes) f.y -= dy * (0.12 + f.z * 0.3);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false; else start();
  });

  resize();
  window.Snow = { start, setTargets, shake };
})();
