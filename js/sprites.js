/* Pixel-Sprites: jede Zeile ist eine Pixelreihe, jedes Zeichen eine Farbe. */
(function () {
  const PAL = {
    K: '#1b1422', W: '#f7f4ee', w: '#c8c5d4', R: '#d8343f', r: '#8f1d2b',
    G: '#f5c443', g: '#b8862b', B: '#8a5530', b: '#5a341d', S: '#f2b991',
    E: '#2f9a55', e: '#1d5c35', U: '#3d7bd9', u: '#234a8f', C: '#7fe0ee',
    P: '#e86fb0', O: '#f08a3a', D: '#3a3550', d: '#6a6585', N: '#ff3030',
    Y: '#fff3a8',
  };

  function sprite(rows, map) {
    map = map || {};
    const h = rows.length, w = Math.max(...rows.map(r => r.length));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    for (let j = 0; j < h; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        if (map[ch]) ch = map[ch];
        x.fillStyle = PAL[ch] || ch;
        x.fillRect(i, j, 1, 1);
      }
    }
    return c;
  }

  /* ---------- Weihnachtsmann im Schlitten (fährt nach rechts) ---------- */
  const SLEIGH = [
    '........WW..................',
    '........WWKK................',
    '.........KRRKK..............',
    '..RGE....KRRRRK.............',
    '.KKKKK..KRRRRRRK............',
    '.KBBBBK.KWWWWWWWK...........',
    'KBBbBBBKKSSSSKSSK...........',
    'KBBBBBBKWSSSSSSSSK..........',
    'KBBBBbBKWWWSSPWWWK..........',
    'KBbBBBBKKWWWWWWWWK..........',
    'KBBBBBBKRRWWWWWWRRKK........',
    'KKKKKKKKRRRWWWWRRRSSK....KK.',
    'KGGGGGGGGGGGGGGGGGGGGK..KRRK',
    'KRRRRRRRRRRRRRRRRRRRRRKKRRRK',
    'KRRRRRGRRRRRGRRRRRGRRRRRRRK.',
    'KrRRRRRRRRRRRRRRRRRRRRRRRK..',
    '.KrrrrrrrrrrrrrrrrrrrrrrK...',
    '..KKKKKKKKKKKKKKKKKKKKKK....',
    '....g.....g.......g.....g..G',
    '.gGGGGGGGGGGGGGGGGGGGGGGGGG.',
  ];

  const DEER_TOP = [
    '..........b..b..',
    '..........bb.b..',
    '...........bbb..',
    '...........KBBK.',
    '..........KBBKBK',
    '..........KBBBBN',
    '..........KBBBK.',
    '.KKKKKKKKKRGBK..',
    'KWBBBBBBBBBBK...',
    'KBBBBBBBBBBBK...',
    '.KBBBBBBBBBK....',
  ];
  const DEER_A = DEER_TOP.concat(['.Kb..Kb...Kb..Kb', 'K....K.....K...K']);
  const DEER_B = DEER_TOP.concat(['..Kb.Kb..Kb.Kb..', '...K..K..K..K...']);

  const GIFT = [
    '..K.K..',
    '.KGKGK.',
    'KKKGKKK',
    'KRRGRRK',
    'KGGGGGK',
    'KRRGRRK',
    'KrrGrrK',
    'KKKKKKK',
  ];

  const HEART = [
    '.KK.KK.',
    'KRRKRRK',
    'KRWRRRK',
    'KRRRRRK',
    '.KRRRK.',
    '..KRK..',
    '...K...',
  ];

  const BOW = [
    '.KKK.....KKK.',
    'KGGGK...KGGGK',
    'KGYGGK.KGGYGK',
    'KGGGGGKGGGGGK',
    '.KGGGKGKGGGK.',
    '..KKKGGGKKK..',
    '....KGKGK....',
    '...KGK.KGK...',
    '...KK...KK...',
  ];

  /* ---------- Wunsch-Icons 16×16 ---------- */
  const ICONS = {
    ski: [
      '..K..........K..',
      '.KPKK......KKPK.',
      '.KPPK......KPPK.',
      '.KPPPK....KPPPK.',
      '..KDDDK..KWWWK..',
      '...KDDDKKWWWK...',
      '....KDDKWWWK....',
      '.....KKGWWK.....',
      '.....KWGGKK.....',
      '....KKWWKDKK....',
      '....KWWKKDDK....',
      '...KWWWKKDDDK...',
      '..KWWWK..KDDDK..',
      '.KWWWK....KDDDK.',
      '.KWWK......KDDK.',
      '.KKK........KKK.',
    ],
    ticket: [
      '................',
      '................',
      'KKKKKKKKKKKKKKKK',
      'KUUUUUUUUUUUUUUK',
      'KUUUUUUWUUUUUUUK',
      'KUUUUUWWWUUUUUUK',
      'KUUUUWWDWWUUWUUK',
      'KUUUWWDDDWUWWWUK',
      'KUUWDDDDDDWWDWWK',
      'KUWDDDDDDDDDDDWK',
      'KWWWWWWWWWWWWWWK',
      'KGGGGGGGGGGGGGGK',
      'KGKGKKGKGKKGKGGK',
      'KGGGGGGGGGGGGGGK',
      'KKKKKKKKKKKKKKKK',
      '................',
    ],
    helm: [
      '................',
      '.....KKKKKK.....',
      '...KKDDDDDDKK...',
      '..KDDdDDDDDDDK..',
      '.KDDdDDDDDDDDDK.',
      '.KDdDDDDDDDDDDK.',
      'KDDDDDDDDDDDDDDK',
      'KDKKKKKKKKKKKKDK',
      'KDKCCCCCKCCCCKDK',
      'KDKCWCCCKCWCCKDK',
      'KDKCCCCKKKCCCKDK',
      'KDDKKKK...KKKKDK',
      '.KDDK......KDDK.',
      '..KK........KK..',
      '................',
      '................',
    ],
    kopfhoerer: [
      '................',
      '.....KKKKKK.....',
      '...KKddddddKK...',
      '..KddKKKKKKddK..',
      '.KdK........KdK.',
      '.KdK........KdK.',
      '.KdK........KdK.',
      'KKdKK......KKdKK',
      'KDDDK......KDDDK',
      'KDdDK......KDdDK',
      'KDdDK......KDdDK',
      'KDdDK......KDdDK',
      'KDDDK......KDDDK',
      '.KKK........KKK.',
      '................',
      '................',
    ],
    hantel: [
      '................',
      '................',
      '................',
      '.KKK........KKK.',
      'KRRRK......KRRRK',
      'KRrRKK....KKRrRK',
      'KRrRKdKKKKdKRrRK',
      'KRrRdwwwwwwdRrRK',
      'KRrRKdKKKKdKRrRK',
      'KRrRKK....KKRrRK',
      'KRRRK......KRRRK',
      '.KKK........KKK.',
      '................',
      '................',
      '................',
      '................',
    ],
    dose: [
      '................',
      '....KKKKKKKK....',
      '...KwwwwwwwwK...',
      '...KKKKKKKKKK...',
      '...KDDDDDDDDK...',
      '...KDDDDDDDDK...',
      '...KRRRRRRRRK...',
      '...KRWWRWWWRK...',
      '...KRWRWRWRRK...',
      '...KRWWRWWRRK...',
      '...KRWRRRWRWK...',
      '...KRRRRRRRRK...',
      '...KDDDDDDDDK...',
      '...KDDDDDDDDK...',
      '....KKKKKKKK....',
      '................',
    ],
    uhr: [
      '................',
      '......KKKK......',
      '......KddK......',
      '......KddK......',
      '....KKKKKKKK....',
      '...KDDDDDDDDK...',
      '...KDKKKKKKDK...',
      '...KDKCCEEKDKK..',
      '...KDKCCCCKDKdK.',
      '...KDKRRCCKDKK..',
      '...KDKKKKKKDK...',
      '...KDDDDDDDDK...',
      '....KKKKKKKK....',
      '......KddK......',
      '......KddK......',
      '......KKKK......',
    ],
    buch: [
      '................',
      '..KKKKKKKKKKK...',
      '..KRRRRRRRRRK...',
      '..KRGGGGGGGRKK..',
      '..KRRRRRRRRRKWK.',
      '..KRRWWWWWRRKWK.',
      '..KRRRRRRRRRKWK.',
      '..KRRWWWWRRRKWK.',
      '..KRRRRRRRRRKWK.',
      '..KRRRRRRRRRKWK.',
      '..KRRRRRRRRRKWK.',
      '..KRGGGGGGGRKWK.',
      '..KrrrrrrrrrKWK.',
      '..KKKKKKKKKKKWK.',
      '...KWWWWWWWWWWK.',
      '....KKKKKKKKKKK.',
    ],
    tastatur: [
      '................',
      '................',
      '................',
      '................',
      'KKKKKKKKKKKKKKKK',
      'KDDDDDDDDDDDDDDK',
      'KDWDWDWDWDWDRDDK',
      'KDDDDDDDDDDDDDDK',
      'KDDWDWDWDWDWDWDK',
      'KDDDDDDDDDDDDDDK',
      'KDWDWDWWWWWDWDDK',
      'KDDDDDDDDDDDDDDK',
      'KKKKKKKKKKKKKKKK',
      '................',
      '................',
      '................',
    ],
    lenkrad: [
      '................',
      '.....KKKKKK.....',
      '...KKddddddKK...',
      '..KddKKKKKKddK..',
      '.KdK........KdK.',
      '.KdK........KdK.',
      'KdK..........KdK',
      'KdKKKK.KK.KKKKdK',
      'KdddddKGGKdddddK',
      'KdKKKKKddKKKKKdK',
      'KdK...KddK...KdK',
      '.KdK..KddK..KdK.',
      '.KdK..KddK..KdK.',
      '..KddKKddKKddK..',
      '...KKddddddKK...',
      '.....KKKKKK.....',
    ],
    kamera: [
      '................',
      '................',
      '................',
      '....KKKK........',
      '..KKDDDDKKKKKKK.',
      '.KDDDDDDDDDDDDDK',
      '.KDDKKKKKDDDRDDK',
      '.KDKCCCCCKDDDDDK',
      '.KDKCUuCCKDDDDDK',
      '.KDKCuuCCKDDDDDK',
      '.KDKCCCCCKDDDDDK',
      '.KDDKKKKKDDDDDDK',
      '.KDDDDDDDDDDDDDK',
      '..KKKKKKKKKKKKK.',
      '................',
      '................',
    ],
    brille: [
      '................',
      '................',
      '................',
      '................',
      'KKKKKKKKKKKKKKKK',
      'KwDDDDDKKDDDDDKK',
      'K.KDdDDK.KDdDDK.',
      '..KDDdDK.KDDdDK.',
      '..KDDDDK.KDDDDK.',
      '...KKKK...KKKK..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    laptop: [
      '................',
      '................',
      '..KKKKKKKKKKKK..',
      '..KDDDDDDDDDDK..',
      '..KDCDDDDDDDDK..',
      '..KDDCDDGGGDDK..',
      '..KDCDDDDDDDDK..',
      '..KDDDDDEEEEDK..',
      '..KDDDDDDDDDDK..',
      '..KDDPPPDDDDDK..',
      '..KKKKKKKKKKKK..',
      '.KwwwwwwwwwwwwK.',
      'KwwwwwKKKKwwwwwK',
      'KKKKKKKKKKKKKKKK',
      '................',
      '................',
    ],
    film: [
      '................',
      '................',
      '.KKKKKKKKKKKKKK.',
      '.KWWKKWWKKWWKKK.',
      '.KKWWKKWWKKWWKK.',
      '.KKKKKKKKKKKKKK.',
      '.KDDDDDDDDDDDDK.',
      '.KDDDDKKDDDDDDK.',
      '.KDDDDKPKDDDDDK.',
      '.KDDDDKPPKDDDDK.',
      '.KDDDDKPPPKDDDK.',
      '.KDDDDKPPKDDDDK.',
      '.KDDDDKPKDDDDDK.',
      '.KDDDDKKDDDDDDK.',
      '.KKKKKKKKKKKKKK.',
      '................',
    ],
    handtuch: [
      '................',
      '................',
      '................',
      '..KKKKKKKKKKKK..',
      '.KWWWWWWWWWWWWK.',
      '.KWWWWWWWWWWWWK.',
      '.KwwwwwwwwwwwwK.',
      '.KKKKKKKKKKKKKK.',
      '.KUUUUUUUUUUUUK.',
      '.KUWUUUUUUUUWUK.',
      '.KuuuuuuuuuuuuK.',
      '.KKKKKKKKKKKKKK.',
      '.KRRRRRRRRRRRRK.',
      '.KrrrrrrrrrrrrK.',
      '..KKKKKKKKKKKK..',
      '................',
    ],
    spruehflasche: [
      '................',
      '....KKKKK....C..',
      '...KDDDDDKKK....',
      '...KDDDDDDDK.C.C',
      '....KKDDKKK...C.',
      '.....KDDK.......',
      '....KKKKKK......',
      '...KCCCCCCK.....',
      '..KCCWCCCCCK....',
      '..KCWCCCCCCK....',
      '..KCCCCCCCCK....',
      '..KCCEEEECCK....',
      '..KCCEEEECCK....',
      '..KCCCCCCCCK....',
      '..KCCCCCCCCK....',
      '...KKKKKKKK.....',
    ],
    pflanze: [
      '................',
      '.......EE.......',
      '......EeEE..E...',
      '..EE..EeE..EE...',
      '.EeEE.EeE.EeEE..',
      '..EEeEEeEEeEE...',
      '...EEeeeeeEE....',
      '.....EEeEE......',
      '......EeE.......',
      '...KKKKKKKKKK...',
      '...KOOOOOOOOK...',
      '....KOOOOOOK....',
      '....KOBOOOOK....',
      '....KOOOOOOK....',
      '.....KOOOOK.....',
      '.....KKKKKK.....',
    ],
    kart: [
      '................',
      '................',
      '................',
      '......KKK.......',
      '.....KRRRK......',
      '.....KRWWK......',
      '......KKK.......',
      '...KKKKRRKKK....',
      '..KRRRRRRRRRKKK.',
      '.KRRRRRRRRRRRRRK',
      '.KKKKKKKKKKKKKKK',
      '..KKK......KKK..',
      '.KDDDK....KDDDK.',
      '.KDwDK....KDwDK.',
      '.KDDDK....KDDDK.',
      '..KKK......KKK..',
    ],
    tasche: [
      '................',
      '................',
      '................',
      '.....KKKKKK.....',
      '....KK....KK....',
      '....K......K....',
      '..KKKKKKKKKKKK..',
      '.KDDDDDDDDDDDDK.',
      'KDDDDDDDDDDDDDDK',
      'KDwwwwwwwwwwwwDK',
      'KDDDDDDDDDDDDDDK',
      'KDDDDRRRRRDDDDDK',
      'KDDDDDDDDDDDDDDK',
      '.KDDDDDDDDDDDDK.',
      '..KKKKKKKKKKKK..',
      '................',
    ],
    skihose: [
      '................',
      '..KKKKKKKKKKKK..',
      '..KDDDDGGDDDDK..',
      '..KKKKKKKKKKKK..',
      '..KDDDDDDDDDDK..',
      '..KDdDDDDDDdDK..',
      '..KDdDDKKDDdDK..',
      '..KDdDDKKDDdDK..',
      '..KDDDK..KDDDK..',
      '..KDdDK..KDdDK..',
      '..KDdDK..KDdDK..',
      '..KDDDK..KDDDK..',
      '..KDDDK..KDDDK..',
      '..KdddK..KdddK..',
      '..KKKKK..KKKKK..',
      '................',
    ],
    filter: [
      '.......KK.......',
      '....KKKKKKKK....',
      '...KKGGGGGGKK...',
      '..KGGggDDggGGK..',
      '.KKGgdDDDDDgGKK.',
      '.KGgdddDDDDDgGK.',
      '.KGgDdddDDDDgGK.',
      'KKGDDDdDDDDDDGKK',
      'KKGDDDDDDDDDDGKK',
      '.KGgDDDDDDDDgGK.',
      '.KGgDDDDDDDDgGK.',
      '.KKGgDDDDDDgGKK.',
      '..KGGggDDggGGK..',
      '...KKGGGGGGKK...',
      '....KKKKKKKK....',
      '.......KK.......',
    ],
    bild: [
      '................',
      '................',
      'KKKKKKKKKKKKKKKK',
      'KBBBBBBBBBBBBBBK',
      'KBKKKKKKKKKKKKBK',
      'KBKCCCCCCCCGGKBK',
      'KBKCCCCCCCCGGKBK',
      'KBKCCCCWCCCCCKBK',
      'KBKCCCWWWCCCCKBK',
      'KBKCCWWDWWCECKBK',
      'KBKCWDDDDDEEEKBK',
      'KBKEEEEEEEEEEKBK',
      'KBKKKKKKKKKKKKBK',
      'KBBBBBBBBBBBBBBK',
      'KKKKKKKKKKKKKKKK',
      '................',
    ],
    laterne: [
      '................',
      '.......KK.......',
      '......K..K......',
      '.....KKKKKK.....',
      '....KDDDDDDK....',
      '....KKKKKKKK....',
      '....KCKYYKCK....',
      '....KCKGOKCK....',
      '....KCKWWKCK....',
      '....KCKWWKCK....',
      '....KCKwwKCK....',
      '....KKKKKKKK....',
      '....KDDDDDDK....',
      '...KKKKKKKKKK...',
      '................',
      '................',
    ],
    geschenk: [
      '................',
      '....KK...KK.....',
      '...KGGK.KGGK....',
      '....KGGKGGK.....',
      '..KKKKKGKKKKKK..',
      '..KRRRRGRRRRRK..',
      '..KRRRRGRRRRRK..',
      '..KKKKKGKKKKKK..',
      '...KRRRGRRRRK...',
      '...KRRRGRRRRK...',
      '...KRRRGRRRRK...',
      '...KRRRGRRRRK...',
      '...KrrrGrrrrK...',
      '...KKKKKKKKKK...',
      '................',
      '................',
    ],
  };

  const S = {
    sleigh: sprite(SLEIGH),
    deerA: sprite(DEER_A, { N: 'K' }),
    deerB: sprite(DEER_B, { N: 'K' }),
    rudolphA: sprite(DEER_A),
    rudolphB: sprite(DEER_B),
    heart: sprite(HEART),
    bow: sprite(BOW),
    gifts: [
      sprite(GIFT),
      sprite(GIFT, { R: 'U', r: 'u' }),
      sprite(GIFT, { R: 'E', r: 'e', G: 'R' }),
      sprite(GIFT, { R: 'P', r: 'R', G: 'W' }),
      sprite(GIFT, { R: 'G', r: 'g', G: 'R' }),
    ],
  };

  function line(ctx, x0, y0, x1, y1, col) {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    ctx.fillStyle = col;
    for (;;) {
      ctx.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /* Zeichnet Schlitten + Rentiere. Gibt Punkte für Sack und Kufen zurück. */
  function drawSleigh(ctx, sx, sy, t, deerCount) {
    sx = Math.round(sx); sy = Math.round(sy);
    const frame = Math.floor(t * 8) % 2;
    const hand = { x: sx + 19, y: sy + 11 };
    const deer = [];
    for (let i = 0; i < deerCount; i++) {
      const dx = sx + 31 + i * 19;
      const dy = sy + 3 + Math.round(Math.sin(t * 9 + i * 1.7) * 1);
      deer.push({ dx, dy });
      line(ctx, hand.x, hand.y, dx + 10, dy + 7, '#3a2012');
    }
    ctx.drawImage(S.sleigh, sx, sy);
    deer.forEach((d, i) => {
      const lead = i === deerCount - 1;
      const img = lead ? (frame ? S.rudolphB : S.rudolphA) : ((frame + i) % 2 ? S.deerB : S.deerA);
      ctx.drawImage(img, d.dx, d.dy);
      ctx.fillStyle = '#f5c443';
      ctx.fillRect(d.dx + 11, d.dy + 8, 1, 1);
      if (lead && Math.floor(t * 3) % 2 === 0) {
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = '#ff5050';
        ctx.fillRect(d.dx + 14, d.dy + 4, 3, 3);
        ctx.globalAlpha = 1;
      }
    });
    return {
      w: 31 + deerCount * 19 - 3,
      sackX: sx + 4, sackY: sy + 10,
      runnerX: sx + 2, runnerY: sy + 19,
    };
  }

  window.Pix = {
    PAL, S, sprite, line, drawSleigh,
    icon(name, map) { return sprite(ICONS[name] || ICONS.geschenk, map); },
  };
})();
