/* Intro: Der Weihnachtsmann fliegt übers Dorf, wirft Geschenke in die
   Schornsteine, dann zoomt die Kamera ins warme Fenster. */
(function () {
  const { S, drawSleigh } = window.Pix;
  const { px, rect } = window.Village;

  const T0 = 0.7;        // Schlitten startet
  const DUR = 5.6;       // Flugdauer
  const T_TITLE = 5.3;   // Schriftzug
  const T_ZOOM = 7.6;    // Kamerafahrt ins Fenster
  const GRAV = 150;

  let root, stage, cv, ctx, titleEl, flashEl, skipBtn, soundBtn;
  let v, W, H, deerN, groupW, yLow, rise, pStart, origin;
  let t = 0, last = 0, raf = 0, st = null, onDone = null;
  let presents = [], sparks = [], hearts = [], flakes = [];

  const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  function pathY(p) { return yLow - rise * smooth((p - pStart) / (1 - pStart)); }
  function pathX(p) { return -groupW - 8 + (W + groupW + 16) * p; }

  function setup() {
    const vw = innerWidth, vh = innerHeight;
    if (vw >= vh) { H = 180; W = Math.round(180 * vw / vh); } else { W = 180; H = Math.round(180 * vh / vw); }
    cv.width = W; cv.height = H;
    ctx.imageSmoothingEnabled = false;
    const portrait = H > W;
    const groundY = H - Math.max(22, Math.round(H * (portrait ? 0.14 : 0.17)));
    deerN = W < 240 ? 1 : 2;
    groupW = 31 + deerN * 19 - 3;
    yLow = groundY - (portrait ? 120 : 86);

    const moonR = portrait ? 16 : 14;
    const moonX = Math.round(W * (portrait ? 0.7 : 0.8));
    const moonY = Math.max(moonR + 8, Math.round(H * (portrait ? 0.16 : 0.2)));
    const pm = (moonX - groupW / 2 + groupW + 8) / (W + groupW + 16);
    pStart = Math.max(0.3, Math.min(0.6, pm - 0.3));
    const em = smooth((pm - pStart) / (1 - pStart));
    rise = Math.max(10, (yLow + 10 - moonY) / Math.max(0.2, em));

    v = window.Village.create(W, H, { seed: 24, groundY, moon: { x: moonX, y: moonY, r: moonR } });

    let best = v.houses[0];
    for (const h of v.houses) if (Math.abs(h.cx - W / 2) < Math.abs(best.cx - W / 2)) best = h;
    const win = best.windows[Math.floor(best.windows.length / 2)] || best.windows[0];
    origin = { x: ((win.x + win.w / 2) / W) * 100, y: ((win.y + win.h / 2) / H) * 100 };

    flakes = [];
    const nf = Math.round(W * H / 500);
    for (let i = 0; i < nf; i++) flakes.push(newFlake(true));
  }

  function newFlake(any) {
    const near = Math.random() < 0.25;
    return { x: Math.random() * W, y: any ? Math.random() * H : -2, vy: near ? 18 + Math.random() * 10 : 7 + Math.random() * 8, near, ph: Math.random() * 6.28 };
  }

  function burst(x, y, n, cols, power) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = power * (0.4 + Math.random() * 0.8);
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - power * 0.5, life: 0.6 + Math.random() * 0.7, age: 0, c: cols[(Math.random() * cols.length) | 0], g: 60 });
    }
  }

  function update(dt) {
    const p = Math.max(0, Math.min(1, (t - T0) / DUR));
    const vx = (W + groupW + 16) / DUR;
    const sx = pathX(p), sy = pathY(p);
    st.sleigh = { sx, sy, p };

    if (t > T0 && p < 1) {
      const chims = v.houses.map(h => h);
      while (st.next < chims.length) {
        const h = chims[st.next];
        const sackX = sx + 4, sackY = sy + 10;
        const fall = h.chimney.y - sackY;
        if (fall < 6) { if (sackX > h.chimney.x) { st.next++; continue; } break; }
        const T = Math.sqrt((2 * fall) / GRAV);
        if (sackX + vx * T >= h.chimney.x) {
          presents.push({ x: sackX - 3, y: sackY - 3, vx, vy: 0, h, img: S.gifts[st.next % S.gifts.length] });
          st.next++;
        } else break;
      }
      if (Math.random() < 0.9) {
        sparks.push({ x: sx + 2 + Math.random() * 3, y: sy + 18 + Math.random() * 2, vx: -6 - Math.random() * 10, vy: 3 + Math.random() * 6, life: 0.6 + Math.random() * 0.8, age: 0, c: Math.random() < 0.6 ? '#ffe07a' : '#ffffff', g: 4 });
      }
    }

    for (let i = presents.length - 1; i >= 0; i--) {
      const g = presents[i];
      g.vy += GRAV * dt; g.x += g.vx * dt; g.y += g.vy * dt;
      if (g.y + 7 >= g.h.chimney.y + 2) {
        presents.splice(i, 1);
        g.h.flash = 1;
        burst(g.h.chimney.x, g.h.chimney.y - 1, 16, ['#ffe07a', '#ffffff', '#ff6b6b', '#7fe0ee'], 26);
        hearts.push({ x: g.h.chimney.x - 3, y: g.h.chimney.y - 10, age: 0 });
        window.Sound && window.Sound.pling();
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.age += dt; s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.age > s.life) sparks.splice(i, 1);
    }
    for (let i = hearts.length - 1; i >= 0; i--) { hearts[i].age += dt; hearts[i].y -= 9 * dt; if (hearts[i].age > 1.3) hearts.splice(i, 1); }

    for (const f of flakes) {
      f.y += f.vy * dt; f.x += Math.sin(t * 1.3 + f.ph) * 4 * dt + 3 * dt;
      if (f.y > H) Object.assign(f, newFlake(false));
      if (f.x > W) f.x -= W;
    }
  }

  function render(dt) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(v.bg, 0, 0);
    for (const f of flakes) if (!f.near) px(ctx, f.x, f.y, '#aeb8e6');
    ctx.drawImage(v.fg, 0, 0);
    window.Village.drawLive(ctx, v, t, dt);
    for (const g of presents) ctx.drawImage(g.img, Math.round(g.x), Math.round(g.y));
    if (st.sleigh && t > T0 - 0.1) drawSleigh(ctx, st.sleigh.sx, st.sleigh.sy + Math.round(Math.sin(t * 5) * 1.5), t, deerN);
    for (const s of sparks) {
      const k = s.age / s.life;
      ctx.globalAlpha = 1 - k * k;
      px(ctx, s.x, s.y, s.c);
      if (k < 0.3) { px(ctx, s.x - 1, s.y, s.c); px(ctx, s.x + 1, s.y, s.c); px(ctx, s.x, s.y - 1, s.c); px(ctx, s.x, s.y + 1, s.c); }
    }
    for (const h of hearts) {
      ctx.globalAlpha = h.age < 0.2 ? h.age / 0.2 : Math.max(0, 1 - (h.age - 0.7) / 0.6);
      ctx.drawImage(S.heart, Math.round(h.x), Math.round(h.y));
    }
    ctx.globalAlpha = 1;
    for (const f of flakes) if (f.near) { px(ctx, f.x, f.y, '#ffffff'); }
  }

  function timeline() {
    if (!st.bells && t >= T0) { st.bells = true; window.Sound && window.Sound.bells(); }
    if (!st.title && t >= T_TITLE) { st.title = true; titleEl.classList.add('show'); }
    if (st.zoomAt == null && t >= T_ZOOM) zoom(1.7);
    if (st.zoomAt != null) {
      const z = t - st.zoomAt;
      if (!st.flashed && z >= st.zoomDur * 0.55) { st.flashed = true; flashEl.classList.remove('out'); flashEl.classList.add('on'); }
      if (z >= st.zoomDur * 0.55 + 0.6) finish();
    }
  }

  function zoom(dur) {
    st.zoomAt = t; st.zoomDur = dur;
    stage.style.transformOrigin = origin.x + '% ' + origin.y + '%';
    stage.style.transitionDuration = dur + 's';
    stage.classList.add('zoom');
    titleEl.classList.add('out');
    skipBtn.disabled = true;
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; t += dt;
    update(dt); render(dt); timeline();
    if (!st.finished) raf = requestAnimationFrame(loop);
  }

  function finish() {
    st.finished = true;
    cancelAnimationFrame(raf);
    document.body.classList.remove('is-intro');
    root.classList.remove('is-on');
    root.hidden = true;
    stage.style.transitionDuration = '0s';
    stage.classList.remove('zoom');
    titleEl.classList.remove('show', 'out');
    flashEl.classList.remove('on');
    flashEl.classList.add('out');
    setTimeout(() => flashEl.classList.remove('out'), 1300);
    onDone && onDone();
  }

  function splitTitle() {
    titleEl.querySelectorAll('[data-split]').forEach(el => {
      const text = el.textContent; el.textContent = '';
      [...text].forEach((ch, i) => {
        const s = document.createElement('span');
        s.className = 'ch'; s.style.setProperty('--i', i);
        s.textContent = ch === ' ' ? ' ' : ch;
        el.appendChild(s);
      });
    });
  }

  function updateSoundBtn() {
    const on = window.Sound && window.Sound.isOn();
    soundBtn.textContent = on ? '♪ Ton aus' : '♪ Ton an';
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function init() {
    root = document.getElementById('intro');
    stage = document.getElementById('introStage');
    cv = document.getElementById('introCanvas');
    ctx = cv.getContext('2d');
    titleEl = document.getElementById('introTitle');
    flashEl = document.getElementById('flash');
    skipBtn = document.getElementById('introSkip');
    soundBtn = document.getElementById('introSound');
    splitTitle();
    skipBtn.addEventListener('click', () => { if (st && st.zoomAt == null) zoom(0.9); });
    soundBtn.addEventListener('click', () => { window.Sound.toggle(); updateSoundBtn(); });
    addEventListener('resize', () => { if (st && !st.finished && st.zoomAt == null) setup(); });
    addEventListener('keydown', e => { if (st && !st.finished && st.zoomAt == null && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zoom(0.9); } });
  }

  function start(cb) {
    onDone = cb;
    if (!root) init();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.hidden = true; document.body.classList.remove('is-intro'); cb && cb(); return;
    }
    document.body.classList.add('is-intro');
    root.hidden = false;
    skipBtn.disabled = false;
    updateSoundBtn();
    presents = []; sparks = []; hearts = [];
    st = { next: 0, zoomAt: null, finished: false };
    setup();
    t = 0; last = performance.now();
    requestAnimationFrame(() => root.classList.add('is-on'));
    raf = requestAnimationFrame(loop);
  }

  window.Intro = { start, refreshSound: () => soundBtn && updateSoundBtn() };
})();
