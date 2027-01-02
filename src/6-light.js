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
/* lights on the ground are seen at a slant, so they are a little flat */
const SLANT = 0.84;
/* d: how dark it is now, sun: how high the sun stands, from 0 to 1, flash: what is left of the last great flash.
   lamps: the lights drawn since the sheet was last laid. They light the next picture, a sixtieth of a second later */
const DARKNESS = { d: 0, sun: 0, flash: 0, lamps: [], sheet: null, land: null, of: null, top: 0 };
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
function sunAt() {
  const up = morning() || through() > 0.5;
  return [-OX + VW * (up ? 0.16 : 0.84), horizon() + 30 - DARKNESS.sun * (up ? 78 : 62)];
}
function sunDraw(p) {
  const s = DARKNESS.sun;
  if (s < 0.02) return;
  const hz = horizon(),
    [x, y] = sunAt(),
    warm = blend(p.moon, '#ff9a5c', 0.55);
  /* not by way of glow, which would bleach the ground that foes come from */
  for (const [w, h, u, a] of [
    [VW * 1.25, hz * 0.8, hz + 20, 0.75],
    [70, 70, y, 0.6],
  ]) {
    c.globalAlpha = s * a;
    c.drawImage(faded('glow', warm), x - w, u - h, w * 2, h * 2);
  }
  c.globalAlpha = 1;
  c.fillStyle = blend(p.moon, '#ffd07a', 0.6);
  disc(x, y, 22);
  c.fill();
}
/* a light at x, y that reaches r. a: how much of the dark it takes off, tint: how much of col the ground takes,
   casts: whether foes near it are lit on one side and throw a shadow */
function lightUp(x, y, r, col, a = 1, tint = a, casts = true) {
  if (c !== stage || a < 0.02 || DARKNESS.lamps.length > 160) return;
  const m = c.getTransform();
  DARKNESS.lamps.push([
    (m.a * x + m.c * y + m.e) / S - OX,
    (m.b * x + m.d * y + m.f) / S,
    (r * hyp(m.a, m.b)) / S,
    col,
    Math.min(1, a),
    tint,
    casts,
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
    const at = g.getImageData(0, 0, w, h).data.findIndex((v, i) => i % 4 === 3 && v);
    DARKNESS.top = Math.max(0, Math.floor(at / 4 / w));
  }
  const g = fresh('sheet'),
    fall = (x, y, r, q) => g.drawImage(q, x - r, y - r * SLANT, r * 2, r * 2 * SLANT);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  g.globalAlpha = d * (1 - 0.6 * DARKNESS.flash);
  g.fillStyle = blend(p.deep, ink, 0.6);
  g.fillRect(0, 0, w, h);
  g.setTransform(grain, 0, 0, grain, OX * grain, 0);
  if (d > 0.03) {
    g.globalCompositeOperation = 'destination-out';
    const hole = faded('hole', '#000000');
    for (const [x, y, r, , a] of lamps) {
      g.globalAlpha = Math.min(1, 0.25 + a);
      fall(x, y, r, hole);
    }
  }
  g.globalCompositeOperation = 'source-over';
  const more = 0.35 + 0.65 * nightness();
  for (const [x, y, r, col, , own] of lamps) {
    g.globalAlpha = own * more;
    fall(x, y, r, faded('tint', col));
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
  castFrom(lamps);
  lamps.length = 0;
  c.save();
  c.globalAlpha = 1;
  /* only from the highest treetop down: above it the sheet is empty */
  const { sheet, top } = DARKNESS;
  c.drawImage(sheet, 0, top, w, h - top, -OX, top / grain, w / grain, (h - top) / grain);
  c.restore();
}
/* ---------- lit sides and cast shadows ----------
   Each foe adds up the few strongest lights near it into one direction. Its shadow falls the other way,
   and each of its parts gets a lit edge on that side and a dim one across from it */
const CAST = {
  most: 10 /* lights that throw shadows at once */,
  reach: 1.7 /* how far past its own pool a light still reaches a foe */,
  moon: 0.42,
  sun: 0.5,
  quick: 12 /* how fast a foe takes up a new light */,
  long: [1.3, 3.1] /* a shadow's length for a foe's size, in faint light and in full */,
  dark: 0.62,
  edge: 0.16 /* light weaker than this leaves no edge */,
  ways: 8 /* directions an edge is drawn for */,
  fresh: 5 /* new edges drawn in one picture at most, so that a large spell costs no more than a small one */,
};
const CASTING = { lamps: [], left: 0, of: new WeakMap() };
function castFrom(lamps) {
  CASTING.lamps = lamps
    .filter(l => l[6] && l[4] > 0.15)
    .sort((a, b) => b[2] * b[4] - a[2] * a[4])
    .slice(0, CAST.most);
  CASTING.left = CAST.fresh;
}
/* the light on something at x, y: which way it comes from, how strong it is, from 0 to 1, and its color. who keeps it from one picture to the next */
function lightOn(who, x, y, r, dt) {
  let [u, v, top, col] = [0, 0, 0, land.p.moon];
  const add = (dx, dy, a, k) => {
    const d = hyp(dx, dy) || 1;
    u += (dx / d) * a;
    v += (dy / d) * a;
    if (a > top) [top, col] = [a, k];
  };
  if (moonAt !== null)
    add((W + 20) * moonAt - 10 - x, horizon() - 60 - y, CAST.moon * moonLit() * nightness(), land.p.moon);
  if (DARKNESS.sun > 0.05) {
    const [sx, sy] = sunAt();
    add(sx - x, sy - y, CAST.sun * DARKNESS.sun, '#ffb27a');
  }
  for (const [lx, ly, lr, k, a] of CASTING.lamps) {
    const d = hyp(lx - x, ly - y),
      far = lr * CAST.reach + r;
    /* a light inside it has no side */
    if (d < far) add(lx - x, ly - y, a * 1.3 * eased(1 - d / far) * Math.min(1, d / r), k);
  }
  const was = CASTING.of.get(who) || { u, v },
    q = Math.min(1, dt * CAST.quick),
    now = { u: lerp(was.u, u, q), v: lerp(was.v, v, q), col };
  now.k = Math.min(1, hyp(now.u, now.v));
  CASTING.of.set(who, now);
  return now;
}
/* a shadow that starts under its owner and fades as it stretches off */
const castPic = () =>
  kept('cast', 96, 48, () => {
    const g = c.createLinearGradient(8, 0, 96, 0);
    g.addColorStop(0, '#000000ff');
    g.addColorStop(0.35, '#000000b0');
    g.addColorStop(1, '#00000000');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(22, 4);
    c.bezierCurveTo(50, 2, 96, 0, 96, 24);
    c.bezierCurveTo(96, 48, 50, 46, 22, 44);
    c.bezierCurveTo(4, 42, 4, 6, 22, 4);
    c.fill();
  });
/* x, y: where it touches the ground. r: its size, a: how solid it is */
function castDraw(l, x, y, r, a) {
  if (l.k < 0.06) return;
  const long = r * lerp(...CAST.long, l.k);
  c.save();
  c.translate(x, y);
  c.scale(1, 0.62);
  c.rotate(Math.atan2(-l.v / 0.62, -l.u));
  c.globalAlpha = a * CAST.dark * Math.min(1, 0.3 + l.k);
  c.drawImage(castPic(), -r * 0.3, -r * 0.85, long + r * 0.3, r * 1.7);
  c.restore();
}
/* the light on the foe being drawn, or null */
let litBy = null;
/* the lit and the dim edge of one kept part, for light from direction i */
function edgePic(key, pic, i, col) {
  const id = `edge${i}${col}${key}`;
  if (!KEPT.has(id) && CASTING.left-- <= 0) return null;
  return kept(id, pic.width, pic.height, () => {
    const out = c,
      q = (CASTING.sheet ||= document.createElement('canvas')),
      a = (i * TAU) / CAST.ways,
      [w, h] = [pic.width, pic.height],
      t = Math.min(w, h);
    q.width = w;
    q.height = h;
    const g = q.getContext('2d');
    for (const [z, ink, v] of [
      [-0.36, land.p.deep, 0.2],
      [-0.2, land.p.deep, 0.26],
      [0.3, col, 0.34],
      [0.17, col, 0.5],
      [0.06, blend(col, '#ffffff', 0.5), 0.75],
    ]) {
      /* what the part leaves uncovered when it is moved off from the light */
      g.globalCompositeOperation = 'copy';
      g.drawImage(pic, 0, 0);
      g.globalCompositeOperation = 'destination-out';
      g.drawImage(pic, -Math.cos(a) * z * t, -Math.sin(a) * z * t);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = ink;
      g.fillRect(0, 0, w, h);
      out.globalAlpha = v;
      out.drawImage(q, 0, 0);
    }
  });
}
function edgeDraw(key, pic, x, y, w, h) {
  const { u, v, k, col } = litBy,
    m = c.getTransform(),
    /* the part may be turned or mirrored, and its light is not */
    turn = Math.atan2(m.a * v - m.b * u, m.d * u - m.c * v) + (m.a * m.d - m.b * m.c < 0 ? Math.PI : 0),
    i = (Math.round((turn / TAU) * CAST.ways) + CAST.ways) % CAST.ways,
    e = edgePic(key, pic, i, col),
    was = c.globalAlpha;
  if (!e) return;
  c.globalAlpha = was * Math.min(1, k * 1.5);
  c.drawImage(e, x, y, w, h);
  c.globalAlpha = was;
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
