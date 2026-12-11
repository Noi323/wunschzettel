/* Chiptune-Weihnachtsmusik + Schellen, komplett im Browser erzeugt (keine Dateien). */
(function () {
  let ac = null, master = null, on = false, timer = null, next = 0, idx = 0;
  const BEAT = 60 / 152;
  const F = { C3: 130.81, D3: 146.83, F3: 174.61, G3: 196, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440 };

  // „Jingle Bells“ (gemeinfrei), Refrain
  const A = [['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4]];
  const B1 = [['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5]];
  const MEL = [].concat(A, B1, [['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2]], A, B1, [['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 4], [null, 2]]);
  const BASS = ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'D3', 'G3', 'C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3'];

  function ensure() {
    if (ac) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    master.connect(lp); lp.connect(ac.destination);
    return true;
  }

  function tone(freq, time, dur, type, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.008);
    g.gain.exponentialRampToValueAtTime(vol * 0.45, time + Math.min(0.12, dur * 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.connect(g); g.connect(master);
    o.start(time); o.stop(time + dur + 0.02);
  }

  let noiseBuf = null;
  function jingle(time, vol) {
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6500;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, time); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    s.connect(hp); hp.connect(g); g.connect(master);
    s.start(time); s.stop(time + 0.2);
    [2637, 3520, 4186].forEach((f, i) => tone(f * (1 + (Math.random() - 0.5) * 0.02), time + i * 0.004, 0.22, 'sine', vol * 0.18));
  }

  const TOTAL = MEL.reduce((a, m) => a + m[1], 0);
  let nextBeat = 0, beatCount = 0;
  function schedule() {
    const horizon = ac.currentTime + 0.25;
    while (next < horizon) {
      const [n, d] = MEL[idx];
      if (n) tone(F[n] * 2, next, d * BEAT * 0.92, 'square', 0.045);
      next += d * BEAT;
      idx = (idx + 1) % MEL.length;
    }
    while (nextBeat < horizon) {
      const bar = Math.floor(beatCount / 4) % BASS.length, bib = beatCount % 4;
      if (beatCount < 64 && (bib === 0 || bib === 2)) tone(F[BASS[bar]] * (bib === 2 ? 1.5 : 1), nextBeat, BEAT * 0.9, 'triangle', 0.11);
      jingle(nextBeat, bib % 2 ? 0.045 : 0.075);
      nextBeat += BEAT;
      beatCount = (beatCount + 1) % TOTAL;
    }
  }

  function startMusic() {
    idx = 0; beatCount = 0; next = nextBeat = ac.currentTime + 0.12;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setValueAtTime(master.gain.value, ac.currentTime);
    master.gain.linearRampToValueAtTime(0.9, ac.currentTime + 0.4);
    clearInterval(timer);
    timer = setInterval(schedule, 60);
    schedule();
  }

  function stopMusic() {
    clearInterval(timer); timer = null;
    if (!ac) return;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setValueAtTime(master.gain.value, ac.currentTime);
    master.gain.linearRampToValueAtTime(0, ac.currentTime + 0.3);
  }

  const listeners = [];
  window.Sound = {
    isOn: () => on,
    onChange: fn => listeners.push(fn),
    toggle() {
      if (!ensure()) return false;
      if (ac.state === 'suspended') ac.resume();
      on = !on;
      on ? startMusic() : stopMusic();
      listeners.forEach(fn => fn(on));
      return on;
    },
    bells() {
      if (!on || !ac) return;
      for (let i = 0; i < 10; i++) jingle(ac.currentTime + i * 0.11 + Math.random() * 0.03, 0.12);
    },
    pling() {
      if (!on || !ac) return;
      const t = ac.currentTime;
      tone(1046.5, t, 0.25, 'square', 0.035);
      tone(1568, t + 0.07, 0.35, 'square', 0.03);
    },
  };
})();
