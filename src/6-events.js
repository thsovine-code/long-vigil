/* ---------- how the night events look: flat shapes in the sky, on the ridges and on the air, all behind the foes ----------
   eventFar and eventHill paint what holds still, once a night, into the land's own picture. eventSky and eventAir move */
const frac = u => ((u % 1) + 1) % 1;
/* 0.755 and 0.57 below spread things evenly over a plane, one for across and one for down. Speeds go in fives, since every fourth lands in line */
/* fewer things on the air when motion is to be kept low */
const airy = n => (soft() ? n >> 1 : n);
const LIGHTS = ['#5ff0b0', '#6fc6ff', '#c79bff'];
/* the slope the landslide comes down: from its broken top to its foot, on the left of the field */
const slope = u => [-OX + VW * lerp(0.2, 0.47, u) + Math.sin(u * 9) * 4, horizon() + lerp(-84, 16, u ** 1.25)];

/* behind the first ridge */
function eventFar(g, p, L, y) {
  if (land.event !== 'landslide') return;
  const X = u => -OX + VW * u,
    shape = (col, ...a) => {
      g.fillStyle = col;
      g.beginPath();
      for (const [u, h] of a) g.lineTo(X(u), y - h);
      g.fill();
    },
    col = blend(p.sky, p.far, 0.8);
  shape(blend(p.sky, p.far, 0.45), [0.5, -30], [0.72, 52], [0.8, 44], [0.9, 66], [1.1, -30]);
  shape(col, [-0.1, -30], [-0.05, 74], [0.06, 108], [0.13, 96], [0.21, 84], [0.34, 34], [0.56, -30]);
  shape(blend(p.far, p.mid, 0.5), [0.06, 108], [0.13, 96], [0.21, 84], [0.34, 34], [0.56, -30], [0.2, -30], [0.1, 50]);
  /* the raw face it broke from, and the track below */
  shape(blend(p.sky, p.moon, 0.35), [0.13, 96], [0.21, 84], [0.3, 46], [0.5, -20], [0.36, -20], [0.23, 36], [0.17, 62]);
  shape(blend(p.sky, p.moon, 0.12), [0.17, 62], [0.23, 36], [0.36, -20], [0.42, -20], [0.27, 40], [0.19, 70]);
}
/* on ridge i, whose top is f(x) */
function eventHill(g, p, i, f, L, Q) {
  const k = land.event,
    band = (col, w, wave) => {
      g.fillStyle = col;
      g.beginPath();
      for (let x = L; x <= Q; x += 6) g.lineTo(x, f(x) - 1);
      for (let x = Q; x >= L; x -= 6) g.lineTo(x, f(x) + w * (1 + wave * Math.sin(x / (9 + i * 3) + i)));
      g.fill();
    };
  if (k === 'blizzard') {
    /* snow lies on every ridge, in two shades */
    band(blend(p.far, p.moon, 0.42 - i * 0.05), 13 + i * 5, 0.45);
    band(blend(p.far, p.moon, 0.72 - i * 0.09), 6 + i * 2.4, 0.4);
  }
  if (k === 'fullmoon') band(blend(p.far, p.moon, 0.5 - i * 0.08), 2.6 + i * 0.5, 0.2);
  if (k === 'firestorm' && i < 3) band(blend(p.far, '#ff9a4d', 0.6 - i * 0.18), 3.4 - i * 0.4, 0.5);
  if (k === 'landslide' && i < 4) {
    /* rubble, thickest below the slide */
    const r = seedR(land.n * 31 + i),
      z = 0.5 + i * 0.3;
    for (let j = 0; j < 20; j++) {
      const x = L + (Q - L) * r() ** (j % 3 ? 1.9 : 1),
        y = f(x) + 4 + r() * 46 * z,
        w = (3 + r() * 6) * z;
      for (const [d, col] of [
        [0, blend(p.near, p.deep, 0.35)],
        [-w * 0.3, blend(p.mid, p.moon, 0.36 - i * 0.05)],
      ]) {
        g.fillStyle = col;
        g.beginPath();
        for (const [a, b] of [
          [-1, 0.5],
          [-0.7, -0.5],
          [0.1, -0.8],
          [0.8, -0.3],
          [1, 0.5],
        ])
          g.lineTo(x + a * w, y + d + b * w);
        g.fill();
      }
    }
  }
}

/* a heavy bank of cloud along the top of the sky */
function bankDraw(low, high, deep) {
  for (const [d, col, v] of [
    [0, low, 0.012],
    [-15, high, 0.02],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.rect(-OX, -10, VW, deep * 0.55 + d + 10);
    for (let i = 0; i < 11; i++) {
      const x = (frac(i / 11 + (calm ? 0 : T * v)) * 1.3 - 0.15) * VW - OX,
        r = deep * (0.3 + 0.13 * Math.sin(i * 2.6));
      c.moveTo(x + r * 1.7, deep * 0.55 + d);
      c.ellipse(x, deep * 0.55 + d, r * 1.7, r, 0, 0, TAU);
    }
    c.fill();
  }
}
/* the bolt of the moment, or null: how long since it struck, and where */
const STRIKE = { every: 4.6, last: 0.45 };
function strike() {
  const n = Math.floor(T / STRIKE.every),
    u = (T - n * STRIKE.every) / STRIKE.last;
  return u < 1 ? { u, n, x: (0.08 + 0.84 * frac(n * 0.618)) * VW - OX } : null;
}
const EVENT_SKY = {
  blizzard(p) {
    bankDraw(blend(p.sky, p.deep, 0.24), blend(p.sky, p.deep, 0.4), horizon() * 0.44);
  },
  thunder(p) {
    const s = strike(),
      hz = horizon();
    bankDraw(blend(p.sky, p.deep, 0.35), blend(p.sky, p.deep, 0.6), hz * 0.5);
    if (!s) return;
    c.lineJoin = 'round';
    for (const [w, col, a] of [
      [9, '#ffe894', 0.3],
      [3, '#fffbe6', 1],
    ]) {
      c.globalAlpha *= a * (1 - s.u);
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      for (let i = 0; i <= 6; i++)
        c.lineTo(s.x + (i % 2 ? 11 : -9) * frac(s.n * 0.37 + i * 0.29), hz * (0.54 + i * 0.09));
      c.stroke();
      c.globalAlpha = land.f;
    }
  },
  firestorm(p) {
    const hz = horizon(),
      a = c.globalAlpha;
    bankDraw(blend(p.sky, p.deep, 0.45), blend(p.sky, p.deep, 0.68), hz * 0.42);
    /* the far country burns: tongues of flame above the first ridge */
    for (const [k, col] of [
      [1, '#e8602f'],
      [0.62, '#ffab4a'],
      [0.3, '#ffe39a'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-OX, hz + 40);
      for (let i = 0; i < 13; i++) {
        const w = VW / 13,
          x = -OX + i * w,
          h = (38 + 30 * Math.abs(Math.sin(i * 1.7)) + sway(3 + (i % 3), i) * 7) * k;
        c.quadraticCurveTo(x + w * 0.1, hz + 8 - h * 0.5, x + w * 0.5 + sway(2.6, i) * 5, hz + 10 - h);
        c.quadraticCurveTo(x + w * 0.9, hz + 8 - h * 0.5, x + w, hz + 12);
      }
      c.lineTo(VW - OX, hz + 40);
      c.fill();
    }
    /* two whirls of fire walk along it */
    for (const [u, z, v] of [
      [0.17, 0.95, 0.21],
      [0.84, 0.75, 0.17],
    ]) {
      const x = (u + sway(v, u * 9) * 0.07) * VW - OX,
        /* its middle and half its width at height i, from 0 at the ground to 8 */
        mid = i => x + sway(2.4, i * 0.5) * i * 1.3 * z,
        half = i => (4 + i * i * 0.42) * z,
        up = i => hz + 14 - i * 11 * z;
      c.fillStyle = '#e8602f';
      c.beginPath();
      for (let i = 0; i <= 8; i++) c.lineTo(mid(i) - half(i), up(i));
      for (let i = 8; i >= 0; i--) c.lineTo(mid(i) + half(i), up(i));
      c.fill();
      c.fillStyle = blend('#e8602f', p.deep, 0.4);
      c.beginPath();
      c.ellipse(mid(8), up(8), half(8), 5 * z, 0, 0, TAU);
      c.fill();
      /* bands that climb as it turns */
      c.fillStyle = '#ffab4a';
      c.beginPath();
      for (let j = 0; j < 4; j++) {
        const i = frac(j / 4 + (calm ? 0 : T * 0.35)) * 7;
        c.moveTo(mid(i) - half(i), up(i));
        c.quadraticCurveTo(mid(i), up(i) + 5 * z, mid(i + 0.7) + half(i + 0.7), up(i + 0.7));
        c.quadraticCurveTo(mid(i) + half(i) * 0.4, up(i) + 13 * z, mid(i) - half(i), up(i));
      }
      c.fill();
    }
    c.globalAlpha = a;
  },
  fullmoon(p) {
    /* bats, passing before the moon */
    c.fillStyle = p.deep;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const x = (frac(i * 0.07 + T * 0.022 + (i % 2) * 0.5) * 1.2 - 0.1) * VW - OX,
        y = horizon() * (0.52 + 0.07 * Math.sin(i * 2.2)) + sway(1.3, i) * 9,
        z = 5 + (i % 3) * 1.6,
        w = sway(11, i * 2) * z * 0.6;
      c.moveTo(x, y + z * 0.45);
      c.quadraticCurveTo(x - z * 0.5, y - z * 0.1, x - z * 1.7, y - w);
      c.quadraticCurveTo(x - z * 0.9, y - z * 0.6, x, y - z * 0.35);
      c.quadraticCurveTo(x + z * 0.9, y - z * 0.6, x + z * 1.7, y - w);
      c.quadraticCurveTo(x + z * 0.5, y - z * 0.1, x, y + z * 0.45);
    }
    c.fill();
  },
  stars(p) {
    const hz = horizon(),
      a = c.globalAlpha;
    for (let i = 0; i < airy(12); i++) {
      const v = T * (0.3 + (i % 4) * 0.07) + i * 0.381,
        u = frac(v),
        z = 0.7 + (i % 3) * 0.35,
        x = (frac(i * 0.755 + Math.floor(v) * 0.27) * 1.15 - 0.25) * VW - OX + u * 120,
        y = -10 + u * (hz + 34);
      c.globalAlpha = a * Math.min(1, u * 5);
      const col = ['#ffdc96', '#ffb7a0', '#cdb8ff'][i % 3];
      /* a tail that narrows to nothing */
      for (const [w, l, q] of [
        [3.4, 62, blend(p.sky, col, 0.45)],
        [2, 36, col],
      ]) {
        c.fillStyle = q;
        c.beginPath();
        c.moveTo(x - l * z * 0.62, y - l * z);
        c.lineTo(x + w * z, y - w * z * 0.6);
        c.lineTo(x - w * z, y + w * z * 0.6);
        c.fill();
      }
      c.fillStyle = '#fff8e6';
      c.beginPath();
      star4(x, y, 6.5 * z);
      c.fill();
    }
    c.globalAlpha = a;
  },
  lights() {
    const hz = horizon(),
      a = c.globalAlpha,
      N = 44;
    LIGHTS.forEach((col, j) => {
      const top = i => hz * (0.2 + j * 0.13) + Math.sin(i * 0.25 + j * 2.1) * 15 + sway(0.45, i * 0.21 + j * 2) * 13,
        tall = i => hz * 0.46 + Math.sin(i * 0.45 + j) * 14;
      c.fillStyle = col;
      for (const [q, from, to] of [
        [0.2, 0, 1],
        [0.28, 0.42, 1],
        [0.42, 0.78, 1],
      ]) {
        c.globalAlpha = a * q;
        c.beginPath();
        for (let i = 0; i <= N; i++) c.lineTo((i / N) * VW - OX, top(i) + tall(i) * from);
        for (let i = N; i >= 0; i--) c.lineTo((i / N) * VW - OX, top(i) + tall(i) * to);
        c.fill();
      }
    });
    c.globalAlpha = a;
  },
};
const EVENT_AIR = {
  blizzard(p) {
    const hz = horizon() - 50,
      a = c.globalAlpha;
    /* long gusts, then the snow they carry */
    c.fillStyle = p.moon;
    c.globalAlpha = a * 0.1;
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const x = (1.4 - frac(i * 0.37 + T * (0.1 + i * 0.013)) * 1.9) * VW - OX,
        y = hz + 80 + (H - hz - 260) * frac(i * 0.755);
      c.moveTo(x + 150, y);
      c.ellipse(x, y, 150, 13 + (i % 3) * 5, -0.12, 0, TAU);
    }
    c.fill();
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    for (const [w, l, n, q] of [
      [1.7, 5, 64, 0.6],
      [3, 9, 32, 0.7],
    ]) {
      c.globalAlpha = a * q;
      c.lineWidth = w;
      c.beginPath();
      for (let i = 0; i < airy(n); i++) {
        const v = 0.16 + (i % 5) * 0.03 + l * 0.01,
          x = (1.1 - frac(i * 0.755 + T * v * 1.5) * 1.2) * VW - OX,
          y = hz + frac(i * 0.57 + T * v) * (H - hz);
        c.moveTo(x, y);
        c.lineTo(x + l, y - l * 0.75);
      }
      c.stroke();
    }
  },
  thunder(p) {
    const a = c.globalAlpha,
      s = strike();
    c.strokeStyle = blend(p.sky, '#cfe0ff', 0.6);
    c.lineCap = 'round';
    c.lineWidth = 1.5;
    c.globalAlpha = a * 0.42;
    c.beginPath();
    for (let i = 0; i < airy(60); i++) {
      const v = 0.95 + (i % 5) * 0.09,
        y = frac(i * 0.57 + T * v) * (H + 20),
        x = frac(i * 0.755 - T * v * 0.22) * (VW + 40) - OX;
      c.moveTo(x, y);
      c.lineTo(x + 4, y - 17);
    }
    c.stroke();
    /* one soft flash that only fades */
    if (s && !soft()) {
      c.globalAlpha = a * 0.13 * (1 - s.u);
      c.fillStyle = p.moon;
      c.fillRect(-OX, 0, VW, H);
    }
  },
  firestorm() {
    const hz = horizon() - 40,
      a = c.globalAlpha;
    for (const [n, col, q] of [
      [26, '#ff8a4a', 0.8],
      [14, '#ffd08a', 0.9],
    ]) {
      c.fillStyle = col;
      c.globalAlpha = a * q;
      c.beginPath();
      for (let i = 0; i < airy(n); i++) {
        const u = frac(i * 0.57 + n * 0.1 + T * (0.07 + (i % 5) * 0.016)),
          x = frac(i * 0.755 + n * 0.21 + T * 0.035) * VW - OX + sway(1.4, i) * 12,
          y = H - 90 - u * (H - 90 - hz),
          r = (1.2 + (i % 3) * 0.75) * Math.min(1, u * 8, (1 - u) * 4);
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, TAU);
      }
      c.fill();
    }
  },
  landslide(p) {
    const a = c.globalAlpha,
      hz = horizon();
    /* boulders bound down the track and burst into dust at its foot */
    for (let i = 0; i < 7; i++) {
      const u = frac(i / 7 + (calm ? 0 : T * 0.3)),
        [x, y] = slope(u),
        r = 4.5 + (i % 3) * 2.4,
        up = Math.abs(Math.sin(u * 13 + i)) * 9;
      c.save();
      c.translate(x, y - up);
      c.rotate(u * 16 + i);
      c.globalAlpha = a * Math.min(1, u * 8, (1 - u) * 9);
      for (const [q, col] of [
        [1, blend(p.near, p.deep, 0.1)],
        [0.68, blend(p.near, p.mid, 0.6)],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        for (let j = 0; j < 6; j++)
          c.lineTo(Math.cos(j * 1.047) * r * q * (j % 2 ? 1 : 0.84), Math.sin(j * 1.047) * r * q);
        c.fill();
      }
      c.restore();
    }
    c.fillStyle = blend(p.sky, p.moon, 0.42);
    for (let i = 0; i < 8; i++) {
      const u = frac(i / 8 + T * 0.16),
        [x, y] = slope(1);
      c.globalAlpha = a * 0.3 * Math.min(1, u * 5) * (1 - u);
      disc(x + (i % 2 ? -1 : 1) * u * 62, y + 2 - u * 20, 7 + u * 20);
      c.fill();
    }
    /* dust rolls out over the field, in low flat banks */
    c.fillStyle = blend(p.sky, p.moon, 0.3);
    c.globalAlpha = a * 0.1;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const x = (frac(i * 0.29 + T * 0.022 * (1 + (i % 3) * 0.4)) * 1.6 - 0.3) * VW - OX,
        y = hz + 34 + i * (H - hz) * 0.09;
      c.moveTo(x + 130, y);
      c.ellipse(x, y, 130, 17 + i * 2, 0, 0, TAU);
    }
    c.fill();
    c.fillStyle = blend(p.mid, p.moon, 0.5);
    c.globalAlpha = a * 0.6;
    c.beginPath();
    for (let i = 0; i < airy(30); i++) {
      const x = frac(i * 0.755 + T * (0.03 + (i % 3) * 0.012)) * VW - OX,
        y = hz + frac(i * 0.57 + T * 0.02) * (H - hz - 120),
        r = 1 + (i % 3) * 0.6;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, TAU);
    }
    c.fill();
  },
  fullmoon(p) {
    /* moonlight catches on the grass */
    const a = c.globalAlpha,
      hz = horizon();
    c.fillStyle = p.moon;
    for (let i = 0; i < 26; i++) {
      const u = Math.sin(T * (0.5 + (i % 4) * 0.13) + i * 1.9);
      if (u < 0.1) continue;
      c.globalAlpha = a * u * 0.7;
      c.beginPath();
      star4(frac(i * 0.755) * VW - OX, hz + 26 + frac(i * 0.57) * (H - hz - 190), 2.6 + (i % 3) * 1.3);
      c.fill();
    }
  },
  stars(p) {
    const a = c.globalAlpha,
      hz = horizon();
    for (let i = 0; i < airy(28); i++) {
      const u = frac(i * 0.57 + T * (0.03 + (i % 5) * 0.007));
      c.globalAlpha = a * 0.75 * Math.min(1, u * 6, (1 - u) * 4) * (0.6 + 0.4 * Math.sin(T * 2 + i));
      c.fillStyle = ['#ffdc96', '#ffb7a0', '#cdb8ff'][i % 3];
      c.beginPath();
      star4(frac(i * 0.755 + u * 0.08) * VW - OX, hz + u * (H - hz - 120), 2.6 + (i % 3) * 1.2);
      c.fill();
    }
  },
  lights() {
    /* the colors of the sky lie over the ground, and slide with it */
    const a = c.globalAlpha,
      hz = horizon();
    for (let i = 0; i < 6; i++) {
      c.globalAlpha = a * 0.1;
      c.fillStyle = LIGHTS[i % 3];
      c.beginPath();
      c.ellipse(
        (0.12 + frac(i * 0.37) * 0.8) * VW - OX + sway(0.35, i * 1.7) * 46,
        hz + 50 + i * (H - hz) * 0.095,
        120,
        24 + i * 3,
        -0.08,
        0,
        TAU,
      );
      c.fill();
    }
    for (let i = 0; i < airy(24); i++) {
      const u = frac(i * 0.57 + T * (0.02 + (i % 3) * 0.008));
      c.globalAlpha = a * 0.7 * Math.min(1, u * 6, (1 - u) * 4);
      c.fillStyle = LIGHTS[i % 3];
      disc(frac(i * 0.755) * VW - OX + sway(0.7, i) * 10, H - 130 - u * (H - 130 - hz), 1.3 + (i % 3) * 0.5);
      c.fill();
    }
  },
};
/* behind the ridges, and over the ground. a: how far the night has come in */
function eventSky(p, a) {
  c.globalAlpha = a;
  EVENT_SKY[land.event]?.(p);
  c.globalAlpha = 1;
}
function eventAir(p, a) {
  c.globalAlpha = a;
  EVENT_AIR[land.event]?.(p);
  c.globalAlpha = 1;
}
