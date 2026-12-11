/* Live-Schnee in zwei Ebenen. Flocken der vorderen Ebene bleiben auf
   Elementen mit [data-cap] liegen und werden beim Drüberfahren abgeschüttelt. */
(function () {
  const back = document.getElementById('snowBack');
  const front = document.getElementById('snowFront');
  const bctx = back.getContext('2d'), fctx = front.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FRONT_Z = 0.56, CW = 3, MAXH = 30;

  let W = 0, H = 0, dpr = 1, t = 0, last = 0, running = false;
  let flakes = [], targets = [], bits = [];
  // Schneewehe am unteren Bildschirmrand, wächst mit der Zeit
  const ground = { ground: true, el: null, inset: 0, cols: null, vis: true };
  let mouseWind = 0, lastPX = null, lastScroll = scrollY;
  // Scrollen: nur eine sanfte, gedämpfte Tiefenwirkung statt harter Sprünge
  let scrollV = 0, scrollAcc = 0;
  // Schwerkraft in Bildschirm-Koordinaten (Neigung am Handy), Ziel + geglättet
  let gtx = 0, gty = 1, gx = 0, gy = 1, lastShakeAll = 0;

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
      land: Math.random() < 0.45,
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
    const want = Math.round(Math.min(650, Math.max(230, W * H / 2700)) * (reduce ? 0.35 : 1));
    while (flakes.length < want) flakes.push(make(true));
    flakes.length = want;
  }

  function setTargets(els) {
    const old = new Map(targets.map(o => [o.el, o]));
    targets = [...els].map(el => old.get(el) || { el, cols: null, inset: +el.dataset.capInset || 8, rotEl: el.closest('[data-rot]') });
    targets.push(ground);
  }

  function geom(o) {
    if (o.ground) {
      o.w = W; o.h = 0; o.cx = W / 2; o.cy = H; o.cos = 1; o.sin = 0; o.ang = 0;
      const n = Math.max(2, Math.floor(W / CW));
      if (!o.cols || o.cols.length !== n) {
        const old = o.cols; o.cols = new Float32Array(n); o.n = n;
        const top = W < 600 ? 16 : 24, ph = Math.random() * 6;
        o.mx = new Float32Array(n);
        for (let i = 0; i < n; i++) o.mx[i] = Math.min(top * (0.75 + 0.25 * Math.sin(i * 0.045 + ph)), 1 + Math.min(i, n - 1 - i) * 0.5);
        if (old) for (let i = 0; i < n; i++) o.cols[i] = Math.min(o.mx[i], old[Math.floor(i * old.length / n)]);
      }
      return;
    }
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
      o.mx = new Float32Array(n);
      const ph = Math.random() * 6;
      for (let i = 0; i < n; i++) o.mx[i] = Math.min(MAXH * (0.82 + 0.18 * Math.sin(i * 0.11 + ph)), 1.2 + Math.min(i, n - 1 - i) * 1.1);
      if (!o.seeded) { o.seeded = true; for (let i = 0; i < n; i++) o.cols[i] = Math.min(o.mx[i], 5 * (0.6 + 0.3 * Math.sin(i * 0.35 + ph) + Math.random() * 0.2)); }
    }
    o.n = n;
  }

  const maxH = (o, i) => o.mx[i];

  function toLocal(o, x, y) {
    const dx = x - o.cx, dy = y - o.cy;
    return [dx * o.cos + dy * o.sin, -dx * o.sin + dy * o.cos];
  }

  function collide(f, x0, y0) {
    for (const o of targets) {
      if (!o.vis || (!f.land && !o.ground)) continue;
      const [lx, ly] = toLocal(o, f.x, f.y);
      const i = Math.floor((lx + o.w / 2 - o.inset) / CW);
      if (i < 0 || i >= o.n) continue;
      const surf = -o.h / 2 - o.cols[i];
      if (ly < surf) continue;
      const [, ly0] = toLocal(o, x0, y0);
      if (ly0 > surf + 0.5) continue;
      const add = Math.max(0.9, f.r * 1.05);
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
    const g = fctx.createLinearGradient(0, top - (o.ground ? 24 : MAXH), 0, top + 1);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#f1f6ff'); g.addColorStop(1, '#cfdcf3');
    fctx.fillStyle = g;
    fctx.shadowColor = 'rgba(190,215,255,.55)'; fctx.shadowBlur = 6;
    fctx.fill();
    fctx.restore();
  }

  function shake(el) { shakeObj(targets.find(o => o.el === el)); }
  function shakeObj(o) {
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

  // Neue Flocke am Rand gegenüber der Fallrichtung einsetzen
  function respawn(f, gdx, gdy) {
    const ax = Math.abs(gdx), ay = Math.abs(gdy);
    if (Math.random() * (ax + ay) < ay) {
      f.x = Math.random() * W; f.y = gdy > 0 ? -10 - Math.random() * 40 : H + 10 + Math.random() * 40;
    } else {
      f.y = Math.random() * H; f.x = gdx > 0 ? -20 - Math.random() * 30 : W + 20 + Math.random() * 30;
    }
  }

  // Liegender Schnee rutscht ab, wenn der Anhänger (durchs Neigen) zu schräg steht
  function slide(o, gdx, gdy, dt) {
    if (!o.cols) return false;
    const lgx = gdx * o.cos + gdy * o.sin, lgy = -gdx * o.sin + gdy * o.cos;
    const slope = Math.atan2(Math.abs(lgx), lgy);
    // ab ca. 19° Schräglage rutscht er, je steiler desto schneller (px/s)
    const v = Math.min(170, (slope - 0.33) * 450);
    if (v <= 0) return false;
    const f = Math.min(0.92, v * dt / CW);
    const c = o.cols, n = o.n, dir = lgx >= 0 ? 1 : -1;
    const top = -o.h / 2, x0 = -o.w / 2 + o.inset;
    let spilled = 0;
    for (let s = 0; s < n; s++) {
      const i = dir > 0 ? n - 1 - s : s;
      const m = c[i] * f * (0.75 + Math.random() * 0.25);
      if (m <= 0) continue;
      c[i] -= m;
      const j = i + dir;
      if (j < 0 || j >= n) spilled += m; else c[j] += m;
    }
    o.spill = (o.spill || 0) + spilled;
    while (o.spill > 2) {
      o.spill -= 2;
      const lx = dir > 0 ? x0 + n * CW : x0, ly = top - Math.random() * 6;
      bits.push({
        x: o.cx + lx * o.cos - ly * o.sin, y: o.cy + lx * o.sin + ly * o.cos,
        vx: dir * (o.cos * 40) + (Math.random() - 0.5) * 30, vy: dir * (o.sin * 40) + (Math.random() - 0.5) * 30,
        r: 0.9 + Math.random() * 1.6, life: 1.2 + Math.random() * 0.6,
      });
    }
    return true;
  }

  // Der feine Schnee, den man nicht einzeln sieht, lässt die Haufen langsam wachsen
  function dust(o, dt) {
    const c = o.cols, mx = o.mx, k = dt * (o.ground ? 0.16 : 0.34);
    for (let i = 0; i < o.n; i++) if (c[i] < mx[i]) c[i] = Math.min(mx[i], c[i] + k * Math.random() * 2);
  }

  function shakeAll() {
    for (const o of targets) if (o.vis) shakeObj(o);
  }

  // Handy-Neigung: Schwerkraftrichtung aus beta/gamma, passend zur Bildschirmdrehung
  function onOrient(e) {
    if (e.beta == null || e.gamma == null) return;
    const b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
    const dx = Math.sin(g) * Math.cos(b), dy = -Math.sin(b);
    const ang = ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * Math.PI / 180;
    const sx = dx * Math.cos(ang) - dy * Math.sin(ang);
    const sy = -(dx * Math.sin(ang) + dy * Math.cos(ang));
    const mag = Math.hypot(sx, sy);
    // flach liegendes Handy: Richtung unklar, dann eher normal nach unten
    gtx = sx; gty = sy + Math.max(0, 0.35 - mag);
  }

  // Kräftiges Schütteln wirft den Schnee von allen Anhängern
  function onMotion(e) {
    const a = e.acceleration;
    if (!a || a.x == null) return;
    const m = Math.hypot(a.x, a.y, a.z);
    const now = performance.now();
    if (m > 16 && now - lastShakeAll > 700) { lastShakeAll = now; shakeAll(); }
  }

  let sensorsOn = false;
  function enableSensors() {
    if (sensorsOn) return;
    sensorsOn = true;
    addEventListener('deviceorientation', onOrient);
    addEventListener('devicemotion', onMotion);
  }
  // iPhone fragt nach Erlaubnis, das geht nur direkt nach einem Tippen
  function askSensors() {
    const DO = window.DeviceOrientationEvent, DM = window.DeviceMotionEvent;
    const needs = (DO && typeof DO.requestPermission === 'function') || (DM && typeof DM.requestPermission === 'function');
    if (!needs) { enableSensors(); return; }
    const reqs = [];
    if (DO && DO.requestPermission) reqs.push(DO.requestPermission().catch(() => 'denied'));
    if (DM && DM.requestPermission) reqs.push(DM.requestPermission().catch(() => 'denied'));
    Promise.all(reqs).then(r => { if (r.includes('granted')) enableSensors(); });
    removeEventListener('touchend', askSensors, true);
    removeEventListener('click', askSensors, true);
  }
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
    addEventListener('touchend', askSensors, true);
    addEventListener('click', askSensors, true);
  } else if (window.DeviceOrientationEvent) {
    enableSensors();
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

    const k = Math.min(1, dt * 3.5);
    gx += (gtx - gx) * k; gy += (gty - gy) * k;
    const gl = Math.hypot(gx, gy) || 1, gdx = gx / gl, gdy = gy / gl;
    // Scroll-Tempo glätten und begrenzen, dann abklingen lassen
    scrollV += (Math.max(-900, Math.min(900, scrollAcc / Math.max(dt, 0.008))) - scrollV) * Math.min(1, dt * 10);
    scrollAcc = 0;
    scrollV *= Math.exp(-dt * 5);

    for (const f of flakes) {
      const x0 = f.x, y0 = f.y;
      const lat = wind * (0.35 + f.z) + Math.cos(t * f.sw + f.ph) * f.amp * (0.4 + f.z);
      f.x += (gdx * f.vy + gdy * lat) * dt;
      f.y += (gdy * f.vy - gdx * lat) * dt - scrollV * (0.03 + f.z * 0.1) * dt;
      f.rot += f.vr * dt;
      if (f.z > FRONT_Z && collide(f, x0, y0)) { respawn(f, gdx, gdy); f.land = Math.random() < 0.45; continue; }
      if (f.y > H + 14) { f.y = -14; f.x = Math.random() * W; f.land = Math.random() < 0.45; }
      else if (f.y < -60) { f.y = H + 14; f.x = Math.random() * W; }
      if (f.x < -24) { f.x = W + 24; f.y = Math.random() * H; }
      else if (f.x > W + 24) { f.x = -24; f.y = Math.random() * H; }
      drawFlake(f.z > FRONT_Z ? fctx : bctx, f);
    }
    bctx.globalAlpha = 1; fctx.globalAlpha = 1;

    for (const o of targets) if (o.vis) { if (!slide(o, gdx, gdy, dt)) dust(o, dt); drawCap(o); }

    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.vx += gdx * 340 * dt; b.vy += gdy * 340 * dt; b.vx *= 0.99; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.life <= 0 || b.y > H + 10 || b.y < -40 || b.x < -20 || b.x > W + 20) { bits.splice(i, 1); continue; }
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
    scrollAcc += scrollY - lastScroll; lastScroll = scrollY;
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false; else start();
  });

  resize();
  window.Snow = { start, setTargets, shake, _g: () => [gx, gy] };
})();
