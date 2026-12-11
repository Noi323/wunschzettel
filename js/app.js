(function () {
  const D = window.WUNSCHZETTEL;
  const $ = s => document.querySelector(s);
  const CATS = D.kategorien;
  const PRIO = { 3: 'Herzenswunsch', 2: 'Würde mich sehr freuen', 1: 'Kleine Freude' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const wishes = D.wuensche.map((w, i) => ({ ...w, order: i }));
  const featured = wishes.find(w => w.featured) || wishes.find(w => w.prio === 3) || wishes[0];
  let filter = 'alle';

  /* ---------- Sterne ---------- */
  function buildStars() {
    const box = $('#stars');
    const n = Math.round(Math.min(220, innerWidth * innerHeight / 7000));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      const big = Math.random() < 0.08;
      s.className = 'star' + (big ? ' big' : '');
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.pow(Math.random(), 1.4) * 90}%;--s:${big ? 3 : Math.random() < 0.5 ? 1 : 2}px;--o:${0.35 + Math.random() * 0.6};--d:${2 + Math.random() * 5}s;--dl:${-Math.random() * 6}s`;
      frag.appendChild(s);
    }
    box.appendChild(frag);
  }

  /* ---------- Lichterkette ---------- */
  const BULBS = ['#ff4b55', '#ffcf4a', '#3ee08f', '#4ab8ff', '#ff79c8', '#ffa040'];
  function buildGarland() {
    const el = $('#garland');
    const W = el.clientWidth;
    const sags = W < 640 ? 2 : W < 1100 ? 3 : 4;
    const seg = W / sags, sag = W < 640 ? 30 : 44, top = 4;
    let path = '', html = '', k = 0;
    for (let s = 0; s < sags; s++) {
      const x0 = s * seg, x1 = (s + 1) * seg, mid = (x0 + x1) / 2;
      path += `M${x0},${top} Q${mid},${top + sag * 2} ${x1},${top} `;
      const count = Math.max(4, Math.round(seg / 46));
      for (let i = 1; i < count; i++) {
        const t = i / count;
        const x = x0 + (x1 - x0) * t, y = top + 4 * sag * t * (1 - t);
        const ang = Math.atan2(4 * sag * (1 - 2 * t), x1 - x0) * 180 / Math.PI;
        html += `<span class="bulb" style="left:${x.toFixed(1)}px;top:${(y - 1).toFixed(1)}px;--r:${ang.toFixed(1)}deg;--c:${BULBS[k++ % BULBS.length]};--dur:${(2.4 + Math.random() * 2.6).toFixed(2)}s;--dl:${(-Math.random() * 4).toFixed(2)}s"></span>`;
      }
    }
    el.innerHTML = `<svg width="${W}" height="${sag + 20}" aria-hidden="true"><path d="${path}" fill="none" stroke="#1d2a20" stroke-width="2.5"/><path d="${path}" fill="none" stroke="#3b5a43" stroke-width="1" stroke-dasharray="3 4" transform="translate(0,-0.5)"/></svg>` + html;
  }

  /* ---------- Countdown ---------- */
  function startCountdown() {
    const target = new Date(D.bescherung).getTime();
    const els = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
    const prev = {};
    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) {
        $('#countdown').innerHTML = '<p class="cd-done">🎄 Frohe Weihnachten! 🎁</p>';
        return;
      }
      const vals = {
        d: Math.floor(diff / 864e5),
        h: Math.floor(diff / 36e5) % 24,
        m: Math.floor(diff / 6e4) % 60,
        s: Math.floor(diff / 1e3) % 60,
      };
      for (const k in vals) {
        const txt = String(vals[k]).padStart(2, '0');
        if (prev[k] !== txt) {
          els[k].textContent = txt;
          if (prev[k] != null) { els[k].classList.remove('tick'); void els[k].offsetWidth; els[k].classList.add('tick'); }
          prev[k] = txt;
        }
      }
      setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    }
    tick();
  }

  /* ---------- Bausteine ---------- */
  const HEART = '<svg viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>';
  function hearts(n, withLabel) {
    let h = '';
    for (let i = 1; i <= 3; i++) h += `<span class="${i <= n ? 'on' : 'off'}">${HEART}</span>`;
    return `<span class="prio" title="${PRIO[n]}" aria-label="${PRIO[n]}">${h}${withLabel ? `<span class="prio-label">${PRIO[n]}</span>` : ''}</span>`;
  }
  function fillIcons(root) {
    root.querySelectorAll('[data-icon]').forEach(el => {
      const w = wishes.find(x => x.id === el.dataset.icon);
      el.appendChild(window.Pix.icon(w.icon, w.iconFarben));
      el.removeAttribute('data-icon');
    });
  }
  const linkFor = w => w.link || (w.suche ? 'https://www.google.com/search?q=' + encodeURIComponent(w.suche) : '');

  /* ---------- Statistik ---------- */
  function renderStats() {
    const nums = wishes.map(w => { const m = String(w.preis).match(/\d+/); return m ? +m[0] : 0; }).filter(n => n > 0);
    const herz = wishes.filter(w => w.prio === 3).length;
    $('#stats').innerHTML = `<b>${wishes.length}</b> Wünsche · <b>${herz}</b> Herzenswünsche · von <b>${Math.min(...nums)} €</b> bis <b>${Math.max(...nums)} €</b>`;
  }

  /* ---------- Herzenswunsch Nr. 1 ---------- */
  function renderFeatured() {
    const w = featured, c = CATS[w.kategorie];
    const sparkles = [[14, 22], [78, 16], [86, 70], [20, 78], [50, 10]]
      .map(([x, y], i) => `<i class="feat__sparkle" style="left:${x}%;top:${y}%;animation-delay:${i * 0.47}s"></i>`).join('');
    $('#featured').innerHTML = `
      <article class="feat" style="--accent:${c.farbe}">
        <div class="feat__visual">
          <div class="feat__rays"></div>${sparkles}
          <div class="feat__icon" data-icon="${w.id}"></div>
          <span class="feat__badge">Herzenswunsch Nr. 1</span>
        </div>
        <div class="feat__paper" data-cap data-cap-inset="14">
          <span class="kicker">${esc(c.label)}</span>
          <h3>${esc(w.titel)}</h3>
          <p class="sub">${esc(w.untertitel)}</p>
          <p class="note">„${esc(w.notiz)}“</p>
          <div class="feat__meta">${hearts(w.prio, true)}<span class="price">${esc(w.preis)}</span></div>
          <button class="pixel-btn pixel-btn--red" type="button" data-open="${w.id}">Auspacken &amp; Details</button>
        </div>
      </article>`;
    fillIcons($('#featured'));
  }

  /* ---------- Filter ---------- */
  function renderFilters() {
    const used = [...new Set(wishes.map(w => w.kategorie))];
    const items = [['alle', 'Alle', wishes.length, '#ffd06b'], ['herz', 'Herzenswünsche', wishes.filter(w => w.prio === 3).length, '#ff4b55']]
      .concat(used.map(k => [k, CATS[k].label, wishes.filter(w => w.kategorie === k).length, CATS[k].farbe]));
    $('#filters').innerHTML = items.map(([k, label, n, col]) =>
      `<button class="chip" type="button" data-filter="${k}" aria-pressed="${k === filter}" style="--c:${col}">${esc(label)} <i>${n}</i></button>`).join('');
  }

  function visibleWishes() {
    let list = wishes;
    if (filter === 'alle') list = list.filter(w => w !== featured);
    else if (filter === 'herz') list = list.filter(w => w.prio === 3);
    else list = list.filter(w => w.kategorie === filter);
    return list.slice().sort((a, b) => b.prio - a.prio || a.order - b.order);
  }

  /* ---------- Anhänger ---------- */
  function tagHTML(w, i) {
    const c = CATS[w.kategorie];
    const tilt = ((i * 37) % 7 - 3) * 0.45;
    return `
      <div class="tag-slot" style="--d:${i}">
        <article class="tag${w.prio === 3 ? ' tag--top' : ''}" data-rot style="--accent:${c.farbe};--tilt:${tilt.toFixed(2)}deg;--sway:${(4 + (i % 4) * 0.7).toFixed(1)}s;--swd:${(-i * 0.9).toFixed(1)}s">
          <span class="tag__pin"></span><span class="tag__string"></span>
          <div class="tag__card" role="button" tabindex="0" data-open="${w.id}" data-cap data-cap-inset="26" aria-label="${esc(w.titel)} – Details ansehen">
            <span class="tag__hole"></span>
            <span class="tag__icon" data-icon="${w.id}"></span>
            <span class="tag__cat">${esc(c.label)}</span>
            <h3 class="tag__title">${esc(w.titel)}</h3>
            <span class="tag__sub">${esc(w.untertitel)}</span>
            <span class="tag__note">„${esc(w.notiz)}“</span>
            <span class="tag__foot">${hearts(w.prio)}<span class="price">${esc(w.preis)}</span></span>
            <span class="tag__more">Auspacken</span>
          </div>
        </article>
      </div>`;
  }

  let renderToken = 0;
  function renderGrid(animate) {
    const grid = $('#grid');
    const token = ++renderToken;
    const old = [...grid.children];
    const draw = () => {
      if (token !== renderToken) return;
      grid.innerHTML = visibleWishes().map(tagHTML).join('');
      fillIcons(grid);
      refreshCaps();
      observeSlots();
    };
    if (animate && old.length) { old.forEach(s => s.classList.add('leave')); setTimeout(draw, 220); }
    else draw();
  }

  function refreshCaps() { window.Snow.setTargets(document.querySelectorAll('[data-cap]')); }

  /* ---------- Einblenden beim Scrollen ---------- */
  let io = null, ready = false;
  function observeSlots() {
    if (!ready) return;
    document.querySelectorAll('.tag-slot:not(.in), .up:not(.in)').forEach(el => io.observe(el));
  }
  function reveal() {
    ready = true;
    io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.hero .up').forEach((el, i) => { el.style.setProperty('--dl', (0.15 + i * 0.12) + 's'); });
    observeSlots();
  }

  /* ---------- Dialog „Auspacken“ ---------- */
  const dlg = $('#gift');
  function openGift(id) {
    const w = wishes.find(x => x.id === id);
    if (!w) return;
    const c = CATS[w.kategorie], link = linkFor(w);
    dlg.style.setProperty('--accent', c.farbe);
    dlg.innerHTML = `
      <div class="gift__box">
        <div class="gift__paper">
          <button class="gift__close" type="button" aria-label="Schließen">✕</button>
          <div class="gift__icon" data-icon="${w.id}"></div>
          <div class="gift__body">
            <span class="kicker">${esc(c.label)}</span>
            <h3 id="giftTitle">${esc(w.titel)}</h3>
            <p class="sub">${esc(w.untertitel)}</p>
            ${hearts(w.prio, true)}
            <p class="details">${esc(w.details)}</p>
            <p class="note">„${esc(w.notiz)}“</p>
            <div class="gift__meta">
              <div><small>Preis</small><strong>${esc(w.preis)}</strong></div>
              ${link ? `<a class="pixel-btn pixel-btn--red" href="${esc(link)}" target="_blank" rel="noopener">Im Netz ansehen ↗</a>` : ''}
            </div>
          </div>
        </div>
        <div class="gift__wrap" aria-hidden="true"><div class="w w-l"></div><div class="w w-r"></div></div>
      </div>`;
    fillIcons(dlg);
    const bowImg = document.createElement('img');
    bowImg.className = 'bow'; bowImg.alt = '';
    bowImg.src = window.Pix.S.bow.toDataURL();
    dlg.querySelector('.gift__wrap').appendChild(bowImg);
    dlg.classList.remove('opening', 'opened');
    dlg.showModal();
    requestAnimationFrame(() => dlg.classList.add('opening'));
    setTimeout(() => dlg.classList.add('opened'), 1150);
    window.Sound.pling();
  }
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('.gift__close')) dlg.close();
  });

  /* ---------- Schlittenflug am Himmel ---------- */
  function startFlyby() {
    const cv = $('#skyfx'), ctx = cv.getContext('2d');
    let W, H, x, y, t = 0, last = 0, sparks = [], active = false;
    const size = () => { W = Math.ceil(innerWidth / 3); H = Math.ceil(innerHeight / 3); cv.width = W; cv.height = H; ctx.imageSmoothingEnabled = false; };
    size(); addEventListener('resize', size);
    function fly() {
      if (document.hidden) { setTimeout(fly, 5000); return; }
      active = true; x = -70; y = Math.round(H * (0.1 + Math.random() * 0.12)); t = 0; last = performance.now(); sparks = [];
      window.Sound.bells();
      requestAnimationFrame(step);
    }
    function step(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      x += 34 * dt;
      const yy = y - Math.sin(t * 0.6) * 6;
      ctx.clearRect(0, 0, W, H);
      sparks.push({ x: x + 2, y: yy + 19, life: 1, vx: -4, vy: 4 });
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt * 0.9; s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = Math.random() < 0.5 ? '#ffe07a' : '#ffffff';
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
      }
      ctx.globalAlpha = 0.9;
      window.Pix.drawSleigh(ctx, x, yy, t, 2);
      ctx.globalAlpha = 1;
      if (x < W + 10 || sparks.length) requestAnimationFrame(step);
      else { ctx.clearRect(0, 0, W, H); active = false; setTimeout(fly, 26000 + Math.random() * 18000); }
    }
    setTimeout(fly, 5000);
  }

  /* ---------- Dorf im Fußbereich ---------- */
  function startVillage() {
    const cv = $('#village'), ctx = cv.getContext('2d');
    let v = null, t = 0, last = 0, visible = false;
    function build() {
      const W = Math.ceil(cv.clientWidth / 3), H = Math.ceil(cv.clientHeight / 3);
      cv.width = W; cv.height = H; ctx.imageSmoothingEnabled = false;
      v = window.Village.create(W, H, { sky: false, groundY: H - 14, seed: 5, houses: Math.max(3, Math.floor(W / 70)) });
    }
    function frame(now) {
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(v.bg, 0, 0); ctx.drawImage(v.fg, 0, 0);
      window.Village.drawLive(ctx, v, t, dt);
      requestAnimationFrame(frame);
    }
    build();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });
    new IntersectionObserver(([e]) => {
      const was = visible; visible = e.isIntersecting;
      if (visible && !was) { last = performance.now(); requestAnimationFrame(frame); }
    }).observe(cv);
  }

  /* ---------- Ton ---------- */
  function syncSound(on) {
    $('#soundBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
    window.Intro.refreshSound();
  }

  /* ---------- Ereignisse ---------- */
  function bind() {
    $('#filters').addEventListener('click', e => {
      const b = e.target.closest('[data-filter]');
      if (!b || b.dataset.filter === filter) return;
      filter = b.dataset.filter;
      document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
      renderGrid(true);
    });
    document.addEventListener('click', e => {
      const o = e.target.closest('[data-open]');
      if (o && !dlg.contains(o)) openGift(o.dataset.open);
    });
    $('#grid').addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open]')) { e.preventDefault(); openGift(e.target.dataset.open); }
    });
    $('#grid').addEventListener('pointerover', e => {
      const card = e.target.closest('.tag__card');
      if (!card || card.contains(e.relatedTarget)) return;
      const tag = card.closest('.tag');
      window.Snow.shake(card);
      if (!tag.classList.contains('swing')) {
        tag.classList.add('swing');
        tag.addEventListener('animationend', () => tag.classList.remove('swing'), { once: true });
      }
    });
    $('#featured').addEventListener('pointerover', e => {
      const p = e.target.closest('.feat__paper');
      if (p && !p.contains(e.relatedTarget)) window.Snow.shake(p);
    });
    $('#soundBtn').addEventListener('click', () => window.Sound.toggle());
    window.Sound.onChange(syncSound);
    $('#replay').addEventListener('click', () => {
      scrollTo(0, 0);
      window.Intro.start(() => {});
    });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(buildGarland, 150); });
  }

  /* ---------- Start ---------- */
  buildStars();
  buildGarland();
  startCountdown();
  renderStats();
  renderFeatured();
  renderFilters();
  renderGrid(false);
  bind();
  window.Snow.start();
  window.Intro.start(() => {
    reveal();
    startFlyby();
    startVillage();
  });
})();
