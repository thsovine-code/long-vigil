/* ---------- sound: slow pads, and one harp note for each rune, so every spell is its own chord ---------- */
const au = { x: null, next: 0, ch: 0, walk: 3, last: 0, music: false };
const CHORDS = [
    [146.8, 220, 349.2],
    [116.5, 174.6, 293.7],
    [174.6, 261.6, 349.2],
    [130.8, 196, 329.6],
  ],
  SCALE = [220, 261.6, 293.7, 349.2, 392, 440, 523.3, 587.3, 698.5];
const asleep = () => !au.x || save.mute || au.x.state !== 'running';
function wake() {
  try {
    if (!au.x) {
      const x = (au.x = new (window.AudioContext || window.webkitAudioContext)());
      au.out = x.createGain();
      au.out.gain.value = save.mute ? 0 : 0.55;
      au.out.connect(x.destination);
      const d = x.createDelay(1),
        f = x.createGain(),
        l = x.createBiquadFilter();
      d.delayTime.value = 0.37;
      f.gain.value = 0.42;
      l.type = 'lowpass';
      l.frequency.value = 1500;
      au.wet = x.createGain();
      au.wet.gain.value = 0.55;
      au.wet.connect(d);
      d.connect(l);
      l.connect(f);
      f.connect(d);
      l.connect(au.out);
      for (const k of ['mus', 'fx']) {
        const g = (au[k] = x.createGain());
        g.gain.value = save.opt[k] / 0.8;
        g.connect(au.out);
        g.connect(au.wet);
      }
    }
    if (au.x.state !== 'running') au.x.resume();
  } catch {
    au.x = null;
  }
}
function tone(f, v, len, type = 'sine', att = 0.005, when = 0) {
  if (asleep()) return;
  const t = au.x.currentTime + when,
    o = au.x.createOscillator(),
    g = au.x.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + att);
  g.gain.exponentialRampToValueAtTime(0.0004, t + len);
  o.connect(g);
  g.connect(au.music ? au.mus : au.fx);
  o.start(t);
  o.stop(t + len + 0.05);
}
function pad() {
  if (asleep() || au.x.currentTime < au.next) return;
  au.next = au.x.currentTime + 7;
  au.music = true;
  const h = CHORDS[au.ch++ % 4];
  for (const f of h) {
    tone(f, 0.045, 10, 'triangle', 2.8);
    tone(f * 1.004, 0.03, 10, 'sine', 3.2);
  }
  /* a few far-off notes, more of them as harmony builds */
  if (phase === 'play' && G)
    for (let i = 0; i < Math.min(5, (G.harmony * 1.2) | 0); i++)
      tone(h[i % 3] * (i % 2 ? 4 : 2), 0.022, 2.2, 'sine', 0.03, 0.8 + i * 1.15 + Math.random() * 0.2);
  au.music = false;
}
const pluck = () => {
  const n = performance.now();
  if (n - au.last < 70) return;
  au.last = n;
  au.walk = clamp(au.walk + ((R() * 5) | 0) - 2, 0, 8);
  tone(SCALE[au.walk], 0.055, 0.9, 'triangle');
};
const chime = (...k) => k.forEach((i, n) => tone(SCALE[i], 0.07, 1.3, 'sine', 0.005, n * 0.09));
const runeNote = (k, clean) => {
  tone(RUNES[k].note, 0.1, 1.1, 'triangle');
  tone(RUNES[k].note * 2, clean ? 0.05 : 0.02, 0.8, 'sine', 0.004, 0.03);
};
const strum = (l, gap, v) =>
  l.forEach((k, i) => {
    const f = RUNES[k].note;
    tone(f, v, 1.6, 'triangle', 0.004, i * gap);
    tone(f / 2, v * 0.6, 1.2, 'sine', 0.004, i * gap);
  });
const bell = (f, v, len) => {
  tone(f, v, len, 'sine', 0.008);
  tone(f * 2.76, v * 0.22, len * 0.5, 'sine', 0.004);
  tone(f * 1.5, v * 0.3, len * 0.7, 'triangle', 0.01);
};
const thud = r => {
  tone(62, 0.1 + Math.min(0.2, r / 500), 0.5);
  tone(98, 0.06, 0.3, 'triangle');
};
/* ---------- vibration, where the phone allows it. A page can only set how long a buzz lasts, so longer is stronger ---------- */
const BUZZ = { clean: 20, large: 50, wall: 110 }; /* milliseconds */
let buzzing = { ms: 0, end: 0 };
/* a new buzz replaces the one before, so a lighter one is dropped while a stronger one lasts */
function buzz(ms) {
  const n = performance.now();
  if (!save.opt.buzz || (n < buzzing.end && ms <= buzzing.ms)) return;
  buzzing = { ms, end: n + ms };
  navigator.vibrate?.(ms);
}
/* a soft chalk hush while a finger draws */
let chalk = null;
function scratch(on) {
  if (asleep() || on === !!chalk) return;
  if (!on) {
    const g = chalk;
    chalk = null;
    g.g.gain.setTargetAtTime(0, au.x.currentTime, 0.05);
    g.s.stop(au.x.currentTime + 0.4);
    return;
  }
  if (!au.noise) {
    const b = (au.noise = au.x.createBuffer(1, au.x.sampleRate, au.x.sampleRate)),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = au.x.createBufferSource(),
    f = au.x.createBiquadFilter(),
    g = au.x.createGain();
  s.buffer = au.noise;
  s.loop = true;
  f.type = 'bandpass';
  f.frequency.value = 2100;
  f.Q.value = 0.8;
  g.gain.value = 0;
  g.gain.setTargetAtTime(0.02, au.x.currentTime, 0.03);
  s.connect(f);
  f.connect(g);
  g.connect(au.fx);
  s.start();
  chalk = { s, g };
}
function setSound() {
  const on = !save.mute;
  if (au.out) au.out.gain.value = on ? 0.55 : 0;
  if (on) au.next = 0;
  $('#bSound').innerHTML =
    `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-5v16l-5-5H4z"/>${on ? '<path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M17 9.500l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
  $('#bSound').setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
}
