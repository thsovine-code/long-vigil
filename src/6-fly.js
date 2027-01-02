/* ---------- the flight that opens a vigil: over your own town, down to the wall you hold ---------- */
const FLY = { t: 0, D: 3, was: null, far: null, buf: null, told: null };
/* a canvas as large as the screen, let go again when the flight is over */
const sheet = k => {
  const q = FLY[k] || (FLY[k] = document.createElement('canvas'));
  if (q.width !== cv.width || q.height !== cv.height) {
    q.width = cv.width;
    q.height = cv.height;
  }
  return q;
};
const ease = u => {
  u = clamp(u, 0, 1);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
function takeOff() {
  if (calm || phase !== 'play') return;
  FLY.told = told;
  hush();
  phase = 'fly';
  FLY.t = 0;
  $('#hud').hidden = true;
  sheet('was').getContext('2d').drawImage(cv, 0, 0);
  land.was = null;
  land.f = 1;
  /* the field that will come into view beyond the wall */
  const was = c;
  c = sheet('far').getContext('2d');
  c.setTransform(S, 0, 0, S, OX * S, 0);
  try {
    sky(0);
  } finally {
    c = was;
  }
  const o = lookout(G.town),
    l = MAP.wall.pts,
    x0 = MAP.tx[0],
    x1 = MAP.tx[1],
    y0 = Math.min(...l.map(a => a[1])),
    y1 = Math.max(...l.map(a => a[1])),
    z = SEE.z;
  FLY.o = o;
  FLY.a = {
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2 - 14,
    z: clamp(Math.min(VW / (x1 - x0 + 120), H / (y1 - y0 + 230)), 0.34, 0.6),
  };
  FLY.b = { x: o.cx, y: o.top - (H / 2 - SEE.base) / z, z };
}
const touchDown = () => {
  phase = 'play';
  FLY.was = FLY.far = FLY.buf = null;
  $('#hud').hidden = false;
  hud();
  if (FLY.told) say(...FLY.told);
};
const hurry = () => {
  FLY.t = Math.max(FLY.t, FLY.D * 0.74);
};
/* draws with the town's own measure, so that x and y are a place on its map */
const over = (g, v, fn) => {
  const was = c,
    z = v.z * S;
  c = g;
  g.save();
  g.setTransform(z, 0, 0, z, (VW / 2 - v.x * v.z) * S, (H / 2 - v.y * v.z) * S);
  try {
    fn();
  } finally {
    c = was;
  }
  g.restore();
};
function flyDraw(dt) {
  const u = FLY.t / FLY.D,
    { a, b, o } = FLY,
    p = land.p,
    base = H - SEE.base,
    tip = ease((u - 0.36) / 0.44),
    fade = ease((u - 0.8) / 0.2),
    z = a.z * Math.pow(b.z / a.z, ease(u / 0.7)),
    k = ease((u - 0.08) / 0.78),
    tall = (G.max <= 1 ? 6 : lerp(17, Math.max(22, base - G.y - 20), tallness(G.max, G.town || {}))) / SEE.z,
    view = {
      w: VW,
      h: H,
      d: S,
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, k),
      z,
      dt,
      P: (x, y) => [x, lerp(y, o.top + (y - topAt(x)) * SEE.flat, tip)],
      tip,
      hx: lerp(1, tall / MAP.hw, tip),
    },
    /* the keeper's tower, small from above and full size once you stand there */
    stand = fn => {
      const s = lerp(0.5, 1, tip) / SEE.z;
      c.translate(o.cx, o.top + ((G.y - base) / SEE.z) * lerp(0.46, 1, tip));
      c.scale(s, s);
      fn();
    },
    tower = () => stand(() => towerDraw(townlight(), 0, 0, base - G.y)),
    who = () => stand(() => keeperDraw(0, 0, 1.12, G.keeper, 1, 0));
  if (!tip) {
    paintTown(c, view);
    over(c, view, tower);
    over(c, view, who);
  } else {
    /* As the view tips up, dusk settles over the town and the field comes into view beyond its wall.
       By the end both are just as the vigil shows them, and one melts into the other */
    const q = sheet('buf'),
      g = q.getContext('2d'),
      line = H / 2 + (o.top - view.y) * z;
    paintTown(g, view);
    over(g, view, tower);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 0.5 * tip;
    g.fillStyle = p.near;
    g.fillRect(0, 0, q.width, q.height);
    g.globalCompositeOperation = 'destination-over';
    g.globalAlpha = Math.min(1, tip * 4);
    g.drawImage(FLY.far, 0, Math.round(Math.min(0, line - base) * S));
    g.globalAlpha = 1;
    g.fillStyle = blend(p.near, p.mid, 0.4);
    g.fillRect(0, 0, q.width, q.height);
    g.globalCompositeOperation = 'source-over';
    over(g, view, who);
    if (fade) fieldDraw(dt);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1 - fade;
    c.drawImage(q, 0, 0);
    c.restore();
  }
  c.setTransform(S, 0, 0, S, OX * S, 0);
  const w = 1 - FLY.t / 0.45;
  if (w > 0 && FLY.was) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = w;
    c.drawImage(FLY.was, 0, 0, cv.width, cv.height);
    c.restore();
  }
}
