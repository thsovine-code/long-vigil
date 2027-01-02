/* ---------- night falls: a vigil begins at sunset, darkens until late, and ends as the sun comes up ----------
   The dark is one sheet laid over the land, and every light cuts a hole in it. It goes under the foes and the spells,
   so they always keep their full color, and the ground round each of them stays as light as it is by day */
const NIGHTFALL = {
  deep: [0.34, 0.68] /* how dark it gets under a full moon, and under none */,
  title: 0.4,
  full: 0.66 /* how far through the night it is darkest */,
  turn: 0.8 /* from here the sky pales */,
  dawn: 0.3 /* how much of the dark is left once the moon has set, until the last foe falls */,
  sunset: 0.2 /* the sun is gone by this far through the night */,
  day: 0.06 /* how much the low sun brightens the land */,
  gentle: 0.4 /* how much of the dark is left with Lighter nights on */,
  ink: '#050a26',
  grain: 0.4 /* dots of the sheet to a step of the field. Its edges are soft, so it can be coarse */,
};
/* A light on the ground is three flat steps: how wide each is, how much of the dark it takes off, and how much color it lends. Seen at a slant, so it is flat.
   Each is drawn once and then copied, since a busy field has dozens */
const POOL = { size: 96, flat: 0.84, steps: [1, 0.76, 0.52], hole: [0.34, 0.45, 0.8], tint: [0.22, 0.22, 0.22] };
const pool = (col, a) =>
  kept(`pool${col}${a[0]}`, POOL.size, POOL.size * POOL.flat, () => {
    const r = POOL.size / 2;
    c.fillStyle = col;
    POOL.steps.forEach((z, i) => {
      c.globalAlpha = a[i];
      c.beginPath();
      c.ellipse(r, r * POOL.flat, r * z, r * z * POOL.flat, 0, 0, TAU);
      c.fill();
    });
  });
/* d: how dark it is now, sun: how high the sun stands, from 0 to 1, flash: what is left of the last great flash.
   lamps: the lights drawn since the sheet was last laid. They light the next picture, a sixtieth of a second later */
const DARKNESS = { d: 0, sun: 0, flash: 0, lamps: [], sheet: null, land: null, of: null };
/* how much of the moon is lit: all of it on the first night, and none on the eighth */
const moonLit = () => (land.event === 'fullmoon' || phase === 'title' ? 1 : 1 - ((land.n - 1) % 8) / 7);
const eased = u => {
  u = clamp(u, 0, 1);
  return u * u * (3 - 2 * u);
};
/* how far through the night it is: 1 when the moon sets */
const through = () => (G?.len ? G.clock / G.len : 0);
/* the night is won, or not begun */
const morning = () => phase === 'clear' || phase === 'hearth';
function darkTo() {
  const { deep, title, full, turn, dawn, gentle } = NIGHTFALL,
    k = save.opt.bright ? gentle : 1;
  if (phase === 'title') return title * k;
  if (morning()) return 0;
  const boss = bossNight(land.n),
    u = through(),
    most = lerp(deep[1], deep[0], moonLit());
  /* a boss holds the night back from ending */
  return k * most * eased(u / full) * (boss ? 1 : lerp(1, dawn, eased((u - turn) / (1 - turn))));
}
function sunTo() {
  const { sunset, turn } = NIGHTFALL,
    u = phase === 'title' ? 0.5 : through();
  if (morning()) return 1;
  if (u < sunset) return 1 - eased(u / sunset);
  return bossNight(land.n) ? 0 : 0.8 * eased((u - turn) / (1 - turn));
}
/* the same sky at night */
const nightSky = (p, k = 1) => ({
  ...p,
  sky: blend(p.sky, NIGHTFALL.ink, 0.72 * k),
  deep: blend(p.deep, NIGHTFALL.ink, 0.7 * k),
  moon: blend(p.moon, p.sky, 0.65 * k),
});
/* 0 by day, and 1 at the darkest there is */
const nightness = () => clamp(DARKNESS.d / NIGHTFALL.deep[1], 0, 1);
/* moves the dark on. Called once a picture, before the sky */
function darken(dt) {
  const to = darkTo(),
    k = Math.min(1, dt * 1.6);
  DARKNESS.d = lerp(DARKNESS.d, to, k);
  DARKNESS.sun = lerp(DARKNESS.sun, sunTo(), k);
  DARKNESS.flash = Math.max(0, DARKNESS.flash - dt * 2.2);
}
/* The sun sets in the west, on the right, where the moon goes too, and comes up on the left */
function sunDraw(p) {
  const s = DARKNESS.sun;
  if (s < 0.02) return;
  const hz = horizon(),
    up = morning() || through() > 0.5,
    x = -OX + VW * (up ? 0.16 : 0.84),
    y = hz + 30 - s * (up ? 78 : 62),
    warm = blend(p.moon, '#ff9a5c', 0.55);
  c.fillStyle = warm;
  for (const [w, h, a] of [
    [1.25, 0.62, 0.12],
    [0.9, 0.44, 0.16],
    [0.55, 0.28, 0.2],
  ]) {
    c.globalAlpha = s * a;
    c.beginPath();
    c.ellipse(x, hz + 20, VW * w, hz * h * 1.3, 0, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  /* not by way of glow, which would bleach the ground that foes come from */
  for (const [z, v] of LIGHT) {
    c.globalAlpha = 0.6 * s * v;
    disc(x, y, 62 * z);
    c.fill();
  }
  c.globalAlpha = 1;
  c.fillStyle = blend(p.moon, '#ffd07a', 0.6);
  disc(x, y, 22);
  c.fill();
}
/* a light at x, y that reaches r. a: how much of the dark it takes off, tint: how much of col the ground takes */
function lightUp(x, y, r, col, a = 1, tint = a) {
  if (c !== stage || a < 0.02 || DARKNESS.lamps.length > 160) return;
  const m = c.getTransform();
  DARKNESS.lamps.push([
    (m.a * x + m.c * y + m.e) / S - OX,
    (m.b * x + m.d * y + m.f) / S,
    (r * hyp(m.a, m.b)) / S,
    col,
    Math.min(1, a),
    tint,
  ]);
}
/* a great spell lights the whole field for a moment */
const flash = a => {
  DARKNESS.flash = Math.max(DARKNESS.flash, soft() ? a * 0.3 : a);
};
function darkDraw() {
  const { grain, day, ink } = NIGHTFALL,
    { d, sun, lamps } = DARKNESS,
    p = land.p,
    w = Math.ceil(VW * grain),
    h = Math.ceil(H * grain),
    fresh = k => {
      const q = (DARKNESS[k] ||= document.createElement('canvas'));
      if (q.width !== w || q.height !== h) {
        q.width = w;
        q.height = h;
      }
      return q.getContext('2d');
    };
  /* the shape of the land, so the sky is left alone */
  if (DARKNESS.of !== land.now) {
    DARKNESS.of = land.now;
    const g = fresh('land');
    g.clearRect(0, 0, w, h);
    g.drawImage(land.now, 0, 0, w, h);
  }
  const g = fresh('sheet'),
    fall = (x, y, r, q) => g.drawImage(q, x - r, y - r * POOL.flat, r * 2, r * 2 * POOL.flat);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  g.globalAlpha = d * (1 - 0.6 * DARKNESS.flash);
  g.fillStyle = blend(p.deep, ink, 0.6);
  g.fillRect(0, 0, w, h);
  g.setTransform(grain, 0, 0, grain, OX * grain, 0);
  if (d > 0.03) {
    g.globalCompositeOperation = 'destination-out';
    for (const [x, y, r, , a] of lamps) {
      g.globalAlpha = Math.min(1, 0.25 + a);
      fall(x, y, r, pool('#000000', POOL.hole));
    }
  }
  g.globalCompositeOperation = 'source-over';
  const more = 0.35 + 0.65 * nightness();
  for (const [x, y, r, col, , own] of lamps) {
    g.globalAlpha = own * more;
    fall(x, y, r, pool(col, POOL.tint));
  }
  if (sun > 0.02) {
    g.globalAlpha = sun * day;
    g.fillStyle = blend(p.moon, '#ff9a5c', 0.4);
    g.fillRect(-OX, 0, VW, H);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(DARKNESS.land, 0, 0);
  lamps.length = 0;
  c.save();
  c.globalAlpha = 1;
  c.drawImage(DARKNESS.sheet, -OX, 0, w / grain, h / grain);
  c.restore();
}
/* how each part of a spell lights the land, u of the way through and with o of it left */
const FXLIGHT = {
  burst(e, u, o) {
    const ks = kindsOf(e.s),
      r = (e.r * 1.7 + 24) * outward(u * 3);
    ks.forEach((k, i) =>
      lightUp(
        e.x + (ks.length > 1 ? (i - (ks.length - 1) / 2) * e.r * 0.7 : 0),
        e.y,
        r,
        RUNES[k].c,
        Math.min(1, o * 1.6),
        o * 0.7,
      ),
    );
  },
  wide: (e, u, o) => flash(0.9 * o),
  zap(e, u, o) {
    for (let i = 0; i < e.p.length; i += 2) lightUp(e.p[i], e.p[i + 1], 84, RUNES.Z.c, Math.min(1, o * 1.5), o * 0.7);
  },
  bolt(e, u, o) {
    lightUp(e.x, e.y, 130, RUNES.Z.c, Math.min(1, o * 1.5));
    flash(0.45 * o);
  },
  pillar(e, u, o) {
    lightUp(e.x, e.y, 60 + e.w * 3, e.c, Math.min(1, o * 1.5));
    flash(0.3 * o);
  },
  beam(e, u, o) {
    for (let d = 50; d < H; d += 70) lightUp(e.x + e.ux * d, e.y + e.uy * d, 64 + e.w * 1.6, e.c, o);
  },
  cone(e, u, o) {
    const l = Math.min(e.len, H * 0.86) * outward(u * 1.1);
    for (const z of [0.35, 0.75])
      lightUp(e.x + Math.cos(e.a) * l * z, e.y + Math.sin(e.a) * l * z, 40 + l * z * Math.sin(e.half), e.c, o * 0.6);
  },
  boom: (e, u, o) => lightUp(e.x, e.y, e.r * 3, RUNES.E.c, o),
  spark: (e, u, o) => lightUp(e.x, e.y, 46, '#ffe08a', o),
  spit: (e, u) => lightUp(lerp(e.x, W / 2, u), lerp(e.y, G.y - 40, u), 50, '#ff7d6b'),
};
const WAVELIGHT = { fire: 'E', phoenix: 'E', wyrm: 'E', snow: 'F', halo: 'O', stag: 'O' };
function waveLight(w) {
  const k = WAVELIGHT[w.k];
  if (!k) return;
  const half = Math.min(w.half, VW / 2),
    x = w.half < 900 ? w.x : W / 2;
  for (let d = -half; d <= half; d += 80) lightUp(x + d, w.y + 10, 90, RUNES[k].c, 0.8);
}
