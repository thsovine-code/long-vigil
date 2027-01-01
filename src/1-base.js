/* goes up with every change people can play. build.sh writes it to version.txt too, so an open page can tell when it is old */
const EDITION = 64;

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s),
  TAU = Math.PI * 2;
let R = Math.random; /* swapped for a seeded source while a night is laid out, so it can be foretold and shared */
const withSeed = (s, fn) => {
  const was = R;
  R = seedR(s);
  try {
    return fn();
  } finally {
    R = was;
  }
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t,
  /* many times faster than Math.hypot, and called thousands of times */
  hyp = (x, y) => Math.sqrt(x * x + y * y),
  pick = a => a[(R() * a.length) | 0];
const mix = a => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (R() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const commas = new Intl.NumberFormat('en-US'),
  fmt = n => commas.format(Math.floor(n));
const seedR = s => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const hashOf = s => {
  let h = 2166136261;
  for (const q of String(s)) h = Math.imul(h ^ q.charCodeAt(0), 16777619);
  return h | 0;
};
const esc = t => String(t).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dayName = d => {
  const [y, m, n] = d.split('-').map(Number);
  return new Date(y, m - 1, n).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
};

/* one palette a night, from first dusk on. Foes are always the pale opposite of the ground.
   mote: the light of a mote, which is dark itself, so it has to differ from the ground in color too */
const PAL = [
  {
    sky: '#a4463f',
    far: '#8c3a40',
    mid: '#71303f',
    near: '#57253a',
    front: '#3d1a2e',
    deep: '#2a1122',
    foe: '#e3f1e9',
    foeM: '#bdd8d1',
    foeL: '#8fb1b0',
    mote: '#8ff0e0',
    moon: '#ffe2ac',
  },
  {
    sky: '#47745a',
    far: '#396150',
    mid: '#2c5045',
    near: '#21403a',
    front: '#172f2c',
    deep: '#0e211f',
    foe: '#ffe6ca',
    foeM: '#ebc3a0',
    foeL: '#c59a7a',
    mote: '#ffc182',
    moon: '#f6f1cf',
  },
  {
    sky: '#4a5597',
    far: '#3e4884',
    mid: '#323b70',
    near: '#272f5b',
    front: '#1d2346',
    deep: '#131732',
    foe: '#ffdcd1',
    foeM: '#ecb7ad',
    foeL: '#c68d89',
    mote: '#ffd25e',
    moon: '#fdf0d0',
  },
  {
    sky: '#7a2338',
    far: '#611c32',
    mid: '#4b172c',
    near: '#391224',
    front: '#270d1b',
    deep: '#190711',
    foe: '#f3e6ca',
    foeM: '#d6c09b',
    foeL: '#ab9272',
    mote: '#ffc65c',
    moon: '#ff9c78',
  },
  {
    sky: '#9c6230',
    far: '#85522b',
    mid: '#6c4228',
    near: '#543324',
    front: '#43281e',
    deep: '#2d1a14',
    foe: '#def1f4',
    foeM: '#b5d3dc',
    foeL: '#86a9b6',
    mote: '#7fe3ff',
    moon: '#fff0c2',
  },
  {
    sky: '#4f7080',
    far: '#436171',
    mid: '#375060',
    near: '#2f4656',
    front: '#223443',
    deep: '#16232f',
    foe: '#ffe8d2',
    foeM: '#eec7a9',
    foeL: '#c89b80',
    mote: '#ffd09c',
    moon: '#fff6df',
  },
  {
    sky: '#80426f',
    far: '#6a3761',
    mid: '#552c52',
    near: '#412243',
    front: '#2f1833',
    deep: '#1e0f22',
    foe: '#dff2da',
    foeM: '#b8d6b6',
    foeL: '#8bad8d',
    mote: '#a8f58c',
    moon: '#ffdfc0',
  },
  {
    sky: '#1f5a63',
    far: '#1a4a54',
    mid: '#153b46',
    near: '#102d37',
    front: '#0b2029',
    deep: '#07151b',
    foe: '#ffe3bf',
    foeM: '#e8bd91',
    foeL: '#bf9168',
    mote: '#ffae80',
    moon: '#dffbee',
  },
];
const palOf = n => PAL[(n - 1) % PAL.length];
