/* ---------- the flight that opens a vigil: over your own town, down to the wall you hold ---------- */
const FLY = { t: 0, D: 3, was: null, buf: null, told: null };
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
  const q = FLY.was || (FLY.was = document.createElement('canvas'));
  q.width = cv.width;
  q.height = cv.height;
  q.getContext('2d').drawImage(cv, 0, 0);
  land.was = null;
  land.f = 1;
  land.now = land.now || paintLand(land.kind, land.p, land.n * 97 + 13);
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
  FLY.was = null;
  $('#hud').hidden = false;
  hud();
  if (FLY.told) say(...FLY.told);
};
const hurry = () => {
  FLY.t = Math.max(FLY.t, FLY.D * 0.74);
};
function flyDraw(dt) {
  const u = FLY.t / FLY.D,
    { a, b, o } = FLY,
    tip = ease((u - 0.4) / 0.42),
    fade = ease((u - 0.74) / 0.26),
    z = a.z * Math.pow(b.z / a.z, ease(u / 0.7)),
    k = ease((u - 0.08) / 0.78),
    P = (x, y) => [x, lerp(y, o.top + (y - topAt(x)) * SEE.flat, tip)],
    tall = (G.max <= 1 ? 6 : lerp(17, Math.max(22, H - SEE.base - G.y - 20), tallness(G.max, G.town || {}))) / SEE.z,
    view = {
      w: VW,
      h: H,
      d: S,
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, k),
      z,
      dt,
      P,
      tip,
      hx: lerp(1, tall / MAP.hw, tip),
      last: (g, t) => {
        /* the keeper's tower, small from above and full size once you stand there */
        const s = lerp(0.5, 1, tip) / SEE.z,
          y = o.top + ((G.y - (H - SEE.base)) / SEE.z) * lerp(0.62, 1, tip),
          was = c;
        c = g;
        g.save();
        g.translate(o.cx, y);
        g.scale(s, s);
        const drop = (H - SEE.base - G.y) * lerp(1.15, 1, tip);
        g.fillStyle = '#cdbda6';
        g.beginPath();
        g.moveTo(-50, 15);
        g.lineTo(-53, drop + 10);
        g.quadraticCurveTo(0, drop + 24, 53, drop + 10);
        g.lineTo(50, 15);
        g.fill();
        g.fillStyle = '#a08c79';
        g.beginPath();
        g.moveTo(8, 15);
        g.lineTo(8, drop + 17);
        g.quadraticCurveTo(34, drop + 15, 53, drop + 10);
        g.lineTo(50, 15);
        g.fill();
        for (const [rx, ry, dy, col] of [
          [54, 15, 3, '#a08c79'],
          [54, 15, 0, '#efe2cd'],
          [47, 11, 0, '#c4b39c'],
        ]) {
          g.fillStyle = col;
          g.beginPath();
          g.ellipse(0, 15 + dy, rx, ry, 0, 0, 7);
          g.fill();
        }
        try {
          keeperDraw(0, 0, 1.12, G.keeper, 1, 0);
        } finally {
          c = was;
        }
        g.restore();
      },
    };
  if (!fade) {
    paintTown(c, view);
    c.setTransform(S, 0, 0, S, OX * S, 0);
  } else {
    fieldDraw(dt);
    const q = FLY.buf || (FLY.buf = document.createElement('canvas'));
    if (q.width !== cv.width || q.height !== cv.height) {
      q.width = cv.width;
      q.height = cv.height;
    }
    paintTown(q.getContext('2d'), view);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1 - fade;
    c.drawImage(q, 0, 0);
    c.restore();
  }
  const w = 1 - FLY.t / 0.45;
  if (w > 0 && FLY.was) {
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = w;
    c.drawImage(FLY.was, 0, 0, cv.width, cv.height);
    c.restore();
  }
}
