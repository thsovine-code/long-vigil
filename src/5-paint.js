/* ---------- pictures kept: anything detailed that holds still is drawn once and then only copied, so detail costs a frame nothing ---------- */
const KEPT = new Map(),
  KEPT_MOST = 420;
/* w and h in device pixels. fn draws with c, as everything else does */
function kept(key, w, h, fn) {
  const had = KEPT.get(key);
  if (had) {
    /* to the back of the line, so that what goes first is what has not been used for longest */
    KEPT.delete(key);
    KEPT.set(key, had);
    return had;
  }
  if (KEPT.size >= KEPT_MOST) KEPT.delete(KEPT.keys().next().value);
  const q = document.createElement('canvas'),
    was = c;
  q.width = Math.max(1, Math.ceil(w));
  q.height = Math.max(1, Math.ceil(h));
  c = q.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  try {
    fn();
  } finally {
    c = was;
  }
  KEPT.set(key, q);
  return q;
}
/* a round light in three flat steps, from the outside in: how wide each is, and how strong */
const LIGHT = [
  [0.86, 0.16],
  [0.56, 0.22],
  [0.3, 0.36],
];
function glow(x, y, r, col, a = 1) {
  lightUp(x, y, r * 1.6, col, a);
  const was = c.globalAlpha,
    ink = c.fillStyle;
  c.fillStyle = col;
  for (const [z, v] of LIGHT) {
    c.globalAlpha = was * a * v;
    c.beginPath();
    c.arc(x, y, r * z, 0, TAU);
    c.fill();
  }
  c.globalAlpha = was;
  c.fillStyle = ink;
}
/* a shape springs a little past its size and settles */
const spring = u => {
  u = clamp(u, 0, 1) - 1;
  return 1 + 2.7 * u * u * u + 1.7 * u * u;
};
const sway = (speed, ph = 0) => (calm ? 0 : Math.sin(T * speed + ph));
/* a short moment that comes round every gap seconds, given as how far through it is, from 0 to 1, and 0 between times.
   None is under way at T 0, so a still picture shows everyone at rest */
const moment = (gap, len, ph = 0) => {
  const u = calm ? 1 : ((T + len + ph) % gap) / len;
  return u < 1 ? u : 0;
};
/* a quick shake that dies away, for u from 0 to 1 */
const flick = (u, n = 2) => Math.sin(u * TAU * n) * (1 - u);
/* draws fn turned by a about x, y */
const turned = (x, y, a, fn) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.translate(-x, -y);
  fn();
  c.restore();
};
/* draws fn leaning like cloth or grass that is held at height y: k across for each step away from it */
const leaning = (y, k, fn) => {
  c.save();
  c.transform(1, 0, k, 1, -k * y, 0);
  fn();
  c.restore();
};
function star4(x, y, r) {
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
}
