/* ---------- pictures kept: anything detailed that holds still is drawn once and then only copied, so detail costs a frame nothing ---------- */
const KEPT = new Map(),
  KEPT_MOST = 420;
/* w and h in device pixels. fn draws with c, as everything else does */
function kept(key, w, h, fn) {
  const had = KEPT.get(key);
  if (had) return had;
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
/* a soft round light */
function glow(x, y, r, col, a = 1) {
  const q = kept('glow' + col, 128, 128, () => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, v] of [
      [0, 'ff'],
      [0.25, 'a8'],
      [0.55, '3c'],
      [1, '00'],
    ])
      g.addColorStop(at, col + v);
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const was = c.globalAlpha;
  c.globalAlpha = was * a;
  c.drawImage(q, x - r, y - r, r * 2, r * 2);
  c.globalAlpha = was;
}
/* a shape springs a little past its size and settles */
const spring = u => {
  u = clamp(u, 0, 1) - 1;
  return 1 + 2.7 * u * u * u + 1.7 * u * u;
};
const sway = (speed, ph = 0) => (calm ? 0 : Math.sin(T * speed + ph));
function star4(x, y, r) {
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
}
