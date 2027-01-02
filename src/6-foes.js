/* ---------- foes: unit shapes, scaled by each foe's size ---------- */
const P2 = s => new Path2D(s);
const BODY = {
  wisp: P2('M-.3-1.600C.1-1.200 1-.8 1 .05A1 1 0 1 1-1 .05C-1-.5-.55-.8-.3-1.600z'),
  wing: P2('M.05-.25L1.450-1.050L1.300 .1L.2 .3zM.12 .15L1.080 .3L.8 1.050L.05 .55z'),
  husk: P2('M-.5-1.050L.5-1.050L.66-.5L1.120-.36L1 .6L.55 1.050L-.55 1.050L-1 .6L-1.120-.36L-.66-.5z'),
  cap: P2('M-1.200 .15C-1.200-1.300 1.200-1.300 1.200 .15Q0 .5-1.200 .15z'),
  stem: P2('M-.48 .1L-.6 .95Q0 1.250 .6 .95L.48 .1z'),
  robe: P2('M0-.6L.98 1.050Q0 1.350-.98 1.050z'),
  hat: P2('M-1-.42Q0-.12 1-.42Q.7-.62 .52-.68L.32-1.650L.02-1.850L-.5-.7Q-.7-.62-1-.42z'),
  mole: P2('M-.98 .85C-1.180-.1-.72-1.020 0-1.020S1.180-.1 .98 .85Q0 1.250-.98 .85z'),
  wraith: P2(
    'M0-1.350C.8-1.350 .92-.6 .98 .95L.62 .62L.32 1.200L0 .74L-.32 1.200L-.62 .62L-.98 .95C-.92-.6-.8-1.350 0-1.350z',
  ),
  stump: P2('M-.78-.62Q0-.92 .78-.62L.7 .5Q.95 .62 1.02 .92L.42 .74L.22 .5L-.22 .5L-.42 .74L-1.02 .92Q-.95 .62-.7 .5z'),
  owl: P2('M-.62-1.120L-.22-.86L.22-.86L.62-1.120L.72-.3Q.78 .62 0 1.080Q-.78 .62-.72-.3z'),
  owing: P2('M.5-.42C1.100-.95 1.900-.75 2.250-.1L1.850-.06L1.750 .26L1.350 .12L1.200 .44L.62 .3z'),
  garg: P2(
    'M-.3-1.080L-.72-1.420L-.62-.72L-.78-.1L-.6 .72L-.24 1.080L.24 1.080L.6 .72L.78-.1L.62-.72L.72-1.420L.3-1.080z',
  ),
  gwing: P2('M.58-.42L1.350-1.250L2.100-.72L1.720-.42L1.780 .12L1.300-.02L1.080 .42L.66 .2z'),
  void: P2(
    'M0-1.300C.9-1.300 1.120-.5 1.080 .3L1.180 1.120L.62 .86L.3 1.150L0 .88L-.3 1.150L-.62 .86L-1.180 1.120L-1.080 .3C-1.120-.5-.9-1.300 0-1.300z',
  ),
  trunk: P2('M-.62-.55L-.98 .95L-.42 .74L0 1.100L.42 .74L.98 .95L.62-.55Q0-.95-.62-.55z'),
  stag: P2('M-.62-.5L.62-.5L.5 .2L.26 1.050L-.26 1.050L-.5 .2z'),
  mane: P2('M-.75-.3L-1.150 .5L-.72 .48L-.7 1.050L-.35 .85L0 1.450L.35 .85L.7 1.050L.72 .48L1.150 .5L.75-.3z'),
  bell: P2('M-.34-.95Q0-1.200 .34-.95C.66-.5 .56 .1 1.050 .72L-1.050 .72C-.56 .1-.66-.5-.34-.95z'),
  wyrm: P2('M1.700 0L.7-.72L-.4-.95L-1.350-1.250L-.85-.4L-.95 0L-.85 .4L-1.350 1.250L-.4 .95L.7 .72z'),
  grub: P2('M-.42-.1C-.5 .5-.25 1 0 1.05C.25 1 .5 .5 .42-.1z'),
  head: P2('M-.44-.5A.44 .4 0 1 1 .44-.5A.44 .4 0 1 1-.44-.5z'),
  ear: P2('M.98-1.200L.3-.72L.5-.2L1-.1z'),
  muzzle: P2('M-.8-.72Q0-.86 .8-.72L1-.1L.5 .5L.24 1.150L-.24 1.150L-.5 .5L-1-.1z'),
  fin: P2('M-.4-.8L0-1.500L.4-.8z'),
  ball: P2('M-1.010 0A1.010 1.010 0 1 1 1.010 0A1.010 1.010 0 1 1-1.010 0z'),
  cloak: P2(
    'M-.5-.3C-1.050 .1-1.180 .7-1.150 1.080Q-.85 1.260-.58 1.080Q-.3 1.300 0 1.140Q.3 1.300 .58 1.080Q.85 1.260 1.150 1.080C1.180 .7 1.050 .1 .5-.3z',
  ),
  hood: P2('M0-1.300C.62-1.300 .95-.85 .9-.4C.86 .1 .4 .32 0 .32S-.86 .1-.9-.4C-.95-.85-.62-1.300 0-1.300z'),
  rock: P2('M-.5-.9L.3-1L.9-.5L1 .2L.6 .85L-.2 1L-.85 .6L-1-.2z'),
  seed: P2('M-1.150 0A1.150 1.150 0 1 1 1.150 0A1.150 1.150 0 1 1-1.150 0z'),
};
/* device pixels to one unit of the foe being drawn, so a kept part is always sharp */
let fine = 40;
/* how much of its box a part fills, found once from a small copy, so no empty edge is ever drawn: left, top, width, height */
const BOX = {};
function boxOf(key, e, fn) {
  const k = 10,
    n = Math.ceil(2 * e * k),
    q = document.createElement('canvas'),
    g = ((q.width = q.height = n), q.getContext('2d', { willReadFrequently: true })),
    was = c;
  c = g;
  c.lineCap = c.lineJoin = 'round';
  c.scale(k, k);
  c.translate(e, e);
  try {
    fn();
  } finally {
    c = was;
  }
  const d = g.getImageData(0, 0, n, n).data;
  let [x0, y0, x1, y1] = [n, n, 0, 0];
  for (let i = 3; i < d.length; i += 4)
    if (d[i]) {
      const x = (i >> 2) % n,
        y = ((i >> 2) / n) | 0;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x + 1);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y + 1);
    }
  if (x1 <= x0) [x0, y0, x1, y1] = [0, 0, n, n];
  return (BOX[key] = [x0 / k - e, y0 / k - e, (x1 - x0) / k, (y1 - y0) / k]);
}
/* a part that holds still, drawn within e units each way from the middle */
function part(key, p, e, fn) {
  const k = Math.ceil(fine / 8) * 8,
    [x, y, w, h] = BOX[key] || boxOf(key, e, fn);
  const id = `${key} ${p.foe} ${k}`,
    pic = kept(id, w * k, h * k, () => {
      c.scale(k, k);
      c.translate(-x, -y);
      fn();
    });
  c.drawImage(pic, x, y, w, h);
  if (litBy) edgeDraw(id, pic, x, y, w, h);
}
/* the night's foe colors, and the same foe struck, chilled or frozen */
const TINTS = {};
const TINT = { hit: ['#ffffff', 0.7], soft: ['#ffffff', 0.25], chill: ['#8fd8f7', 0.32], ice: ['#8fd8f7', 0.58] };
function foeColors(p, how = '') {
  const [to, u] = TINT[how] || ['#ffffff', 0],
    mixed = (v, k = u) => blend(v, to, k);
  return (TINTS[p.foe + how] ||= {
    foe: mixed(p.foe),
    foeM: mixed(p.foeM),
    foeL: mixed(p.foeL),
    lit: mixed(blend(p.foe, '#ffffff', 0.7)),
    foeD: mixed(blend(p.foeL, p.deep, 0.55), u * 0.5),
    mote: mixed(p.mote),
    blush: mixed(blend('#ff8f86', p.foe, 0.25)),
  });
}
/* a body in flat steps: lit along the upper left, a paper fold down the middle, deepest along the lower right.
   No outline: a foe stands out by being the palest thing on the field */
function shape(path, p, a = p.foe, b = p.foeM, at = 0.14) {
  /* what the same shape, moved a little, would leave uncovered: a crescent along one side only */
  const side = (x, y, col) => {
    const q = new Path2D();
    q.rect(-4, -4, 8, 8);
    q.addPath(path, { e: x, f: y });
    c.fillStyle = col;
    c.fill(q, 'evenodd');
  };
  c.fillStyle = a;
  c.fill(path);
  c.save();
  c.clip(path);
  c.fillStyle = b;
  c.fillRect(at, -2.5, 4, 5);
  side(-0.13, -0.17, blend(b, p.foeL, 0.5));
  side(0.1, 0.13, p.lit);
  c.restore();
}
const oval = (x, y, a, b = a, turn = 0) => {
  c.beginPath();
  c.ellipse(x, y, a, b, turn, 0, TAU);
  c.fill();
};
const lines = (...l) => {
  c.beginPath();
  for (const [x, y, ...r] of l) {
    c.moveTo(x, y);
    r.length > 2 ? c.quadraticCurveTo(...r) : c.lineTo(...r);
  }
  c.stroke();
};
const cheeks = (p, x, y, r = 0.13) => {
  c.fillStyle = p.blush;
  c.globalAlpha = 0.75;
  for (const d of [-1, 1]) oval(d * x, y, r, r * 0.65);
  c.globalAlpha = 1;
};
/* Eyes are drawn live: they blink, and shut tight when struck */
function eyes(f, x, y, r, col = DARK, k = 1.2, shine = '#ffffff') {
  if (f?.hit > 0.25) {
    c.strokeStyle = col;
    c.lineWidth = r * 0.6;
    c.beginPath();
    for (const d of [-1, 1]) {
      c.moveTo(d * (x + r), y - r);
      c.lineTo(d * (x - r * 0.6), y);
      c.lineTo(d * (x + r), y + r);
    }
    c.stroke();
    return;
  }
  const shut = f && !(f.stun > 0) && Math.sin(T * 2.1 + f.ph * 5) > 0.985;
  c.fillStyle = col;
  c.beginPath();
  for (const d of [-1, 1]) {
    c.moveTo(d * x + r, y);
    c.ellipse(d * x, y, r, r * (shut ? 0.16 : k), 0, 0, TAU);
  }
  c.fill();
  if (shut || !shine) return;
  c.fillStyle = shine;
  c.beginPath();
  for (const d of [-1, 1]) {
    c.moveTo(d * x + r * 0.1, y - r * k * 0.4);
    c.arc(d * x - r * 0.28, y - r * k * 0.4, r * 0.38, 0, TAU);
  }
  c.fill();
}
/* both sides of a pair, the far one mirrored: wings, feet, antlers */
const pair = fn => {
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    fn(s);
    c.restore();
  }
};
function branch(x, y, a, len, w, n, leaf) {
  const x2 = x + Math.cos(a) * len,
    y2 = y + Math.sin(a) * len;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.stroke();
  if (n > 1) {
    branch(x2, y2, a - 0.5, len * 0.62, w * 0.7, n - 1, leaf);
    branch(x2, y2, a + 0.42, len * 0.72, w * 0.75, n - 1, leaf);
  } else if (leaf) {
    c.fillStyle = leaf;
    oval(x2, y2, 0.11, 0.07, a);
  }
}
/* antlers, with buds at the tips */
const antlers = (p, ...at) => {
  c.strokeStyle = p.foeM;
  branch(...at, p.lit);
};
const EMBER = '#ff7d6b',
  LAMP = '#ffb27a';
/* where a mote has just been, in two flat steps that narrow to nothing. It bends as the mote sways, and grows as it sets out */
function trail(p, f) {
  const was = c.globalAlpha,
    back = u => [((Math.sin((f.age - u) * 1.5 + f.ph) - Math.sin(f.age * 1.5 + f.ph)) * 12) / f.r, (-f.v * u) / f.r];
  c.fillStyle = p.mote;
  for (const [w, long, a] of [
    [0.85, 0.62, 0.26],
    [0.45, 0.4, 0.5],
  ]) {
    const t = Math.min(long, f.age),
      [mx, my] = back(t / 2),
      [x, y] = back(t);
    c.globalAlpha = was * a;
    c.beginPath();
    c.moveTo(-w, 0);
    c.quadraticCurveTo(mx - w * 0.6, my, x, y);
    c.quadraticCurveTo(mx + w * 0.6, my, w, 0);
    c.fill();
  }
  c.globalAlpha = was;
}
/* one entry a foe. f is missing when it is only a picture for a sheet; k is its age, w a beat of its own */
const ART = {
  wisp(p, f, k, w) {
    c.transform(1, 0, w * 0.1, 1, 0, 0);
    part('wisp', p, 1.8, () => {
      shape(BODY.wisp, p);
      c.fillStyle = p.lit;
      c.globalAlpha = 0.55;
      c.beginPath();
      c.moveTo(-0.24, -1.2);
      c.quadraticCurveTo(-0.7, -0.6, -0.72, -0.1);
      c.quadraticCurveTo(-0.45, -0.7, -0.24, -1.2);
      c.fill();
      c.globalAlpha = 1;
      cheeks(p, 0.58, -0.18);
      c.strokeStyle = DARK;
      c.lineWidth = 0.07;
      lines([-0.09, -0.16, 0, -0.07, 0.09, -0.16]);
    });
    eyes(f, 0.32, -0.42, 0.14, DARK, 1.35);
  },
  moth(p, f, k) {
    const w = 0.55 + 0.45 * Math.abs(Math.sin(k * 9 + (f?.ph || 0)));
    pair(() => {
      c.scale(w, 1);
      part('moth wing', p, 1.7, () => {
        shape(BODY.wing, p, p.foe, p.foeM, 0.9);
        c.fillStyle = p.foeL;
        oval(0.95, -0.5, 0.2);
        oval(0.72, 0.58, 0.12);
        c.fillStyle = p.lit;
        oval(0.95, -0.5, 0.1);
      });
    });
    part('moth', p, 1.5, () => {
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.1;
      lines([-0.1, -0.7, -0.2, -1.15, -0.5, -1.2], [0.1, -0.7, 0.2, -1.15, 0.5, -1.2]);
      c.fillStyle = p.foeL;
      oval(-0.52, -1.2, 0.1);
      oval(0.52, -1.2, 0.1);
      shape(BODY.grub, p, p.foeM, p.foeL);
      c.fillStyle = p.lit;
      for (let i = -2; i < 3; i++) oval(i * 0.17, -0.06 + Math.abs(i) * -0.05, 0.15);
      shape(BODY.head, p);
      cheeks(p, 0.3, -0.38, 0.09);
    });
    eyes(f, 0.18, -0.54, 0.12, DARK, 1.2);
  },
  root(p, f, k, w) {
    const step = Math.sin(k * 7 + (f?.ph || 0));
    c.fillStyle = p.foeL;
    pair(s => oval(0.42, 0.84 - Math.max(0, s * step) * 0.22, 0.32, 0.24));
    part('root', p, 1.4, () => {
      shape(BODY.stump, p);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.06;
      lines(
        [-0.58, 0.02, -0.52, 0.2, -0.56, 0.42],
        [0.56, -0.05, 0.6, 0.2, 0.52, 0.36],
        [0.4, 0.3, 0.42, 0.42, 0.36, 0.5],
      );
      c.fillStyle = p.foeM;
      oval(0, -0.72, 0.78, 0.22);
      c.fillStyle = p.lit;
      oval(0, -0.74, 0.68, 0.16);
      c.strokeStyle = p.foeL;
      for (const r of [0.44, 0.2]) {
        c.beginPath();
        c.ellipse(0, -0.74, r, r * 0.24, 0, 0, TAU);
        c.stroke();
      }
      cheeks(p, 0.54, -0.18, 0.12);
    });
    /* its one sprout nods as it walks */
    c.save();
    c.translate(0.2, -0.76);
    c.rotate(w * 0.16);
    part('sprout', p, 1, () => {
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.09;
      lines([0, 0, 0.08, -0.42, 0.3, -0.5]);
      for (const [x, y, a] of [
        [0.46, -0.6, -0.5],
        [0.02, -0.52, 3.7],
      ]) {
        c.fillStyle = blend(p.foeL, '#8fd08a', 0.65);
        oval(x, y, 0.29, 0.16, a);
        c.fillStyle = blend(p.foe, '#8fd08a', 0.55);
        oval(x - 0.03, y - 0.04, 0.2, 0.08, a);
      }
    });
    c.restore();
    eyes(f, 0.3, -0.32, 0.13, DARK, 1.25);
  },
  owl(p, f, k) {
    const w = Math.sin(k * (f && f.y > H * 0.46 ? 13 : 4) + (f?.ph || 0));
    pair(() => {
      c.scale(0.62 + 0.12 * w, 1);
      c.rotate(-w * 0.2);
      part('owl wing', p, 2.4, () => {
        shape(BODY.owing, p, p.foeM, p.foeL, 1.3);
        c.strokeStyle = p.foe;
        c.lineWidth = 0.06;
        lines([0.9, -0.3, 1.3, -0.4, 1.75, -0.1], [0.8, -0.05, 1.1, -0.12, 1.4, 0]);
      });
    });
    part('owl', p, 1.5, () => {
      shape(BODY.owl, p);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.06;
      for (const [x, y] of [
        [-0.48, 0.1],
        [0.48, 0.1],
        [-0.34, 0.5],
        [0.34, 0.5],
      ])
        lines([x - 0.1, y, x, y + 0.14, x + 0.1, y]);
      c.fillStyle = p.foeM;
      pair(() => oval(0.31, -0.42, 0.36));
      c.fillStyle = p.lit;
      pair(() => oval(0.31, -0.42, 0.29));
      c.fillStyle = '#ffb45e';
      c.beginPath();
      c.moveTo(-0.1, -0.33);
      c.lineTo(0.1, -0.33);
      c.lineTo(0, -0.1);
      c.fill();
    });
    eyes(f, 0.31, -0.42, 0.19, DARK, 1, '#ffd659');
  },
  garg(p, f, k) {
    const w = Math.sin(k * 3 + (f?.ph || 0));
    pair(() => {
      c.scale(0.7 + 0.1 * w, 1);
      c.rotate(-w * 0.12);
      part('garg wing', p, 2.3, () => {
        shape(BODY.gwing, p, p.foeM, p.foeL, 1.3);
        c.strokeStyle = p.foeL;
        c.lineWidth = 0.06;
        lines([0.7, -0.1, 1.2, -0.5, 1.4, -1], [0.75, 0, 1.3, -0.3, 1.9, -0.6]);
      });
    });
    part('garg', p, 1.7, () => {
      shape(BODY.garg, p, p.foe, p.foeM, 0);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.07;
      lines([-0.46, 0.46, -0.2, 0.62], [-0.2, 0.62, -0.32, 0.86], [0.5, 0.3, 0.36, 0.5], [-0.12, -0.95, 0, -0.78]);
      c.strokeStyle = DARK;
      c.lineWidth = 0.1;
      lines([-0.52, -0.72, -0.12, -0.54], [0.52, -0.72, 0.12, -0.54]);
      c.fillStyle = p.lit;
      for (const d of [-1, 1]) {
        c.beginPath();
        c.moveTo(d * 0.2, -0.16);
        c.lineTo(d * 0.08, -0.16);
        c.lineTo(d * 0.14, 0.02);
        c.fill();
      }
    });
    eyes(f, 0.29, -0.44, 0.12, DARK, 1.05, '#ffd659');
  },
  moonless(p, f) {
    part('moonless', p, 1.6, () => {
      /* a pale cloak, and the dark it holds */
      shape(BODY.void, p, p.foeM, p.foeL);
      c.save();
      c.translate(0, 0.08);
      c.scale(0.84, 0.86);
      c.fillStyle = DARK;
      c.fill(BODY.void);
      c.restore();
      c.fillStyle = p.foeL;
      c.beginPath();
      for (const [x, y, r] of [
        [-0.72, 0.1, 0.12],
        [0.7, -0.1, 0.1],
        [0.62, 0.55, 0.13],
        [-0.55, 0.68, 0.08],
      ])
        star4(x, y, r);
      c.fill();
      c.fillStyle = p.foe;
      oval(0, -0.5, 0.52);
      c.fillStyle = DARK;
      oval(0.17, -0.44, 0.45);
    });
    eyes(f, 0.15, -0.42, 0.08, EMBER, 1.2, '');
  },
  sunless(p, f) {
    part('sunless', p, 1.6, () => {
      /* a pale cloak that carries a sun gone dark */
      shape(BODY.void, p);
      c.fillStyle = p.foeL;
      c.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12;
        c.moveTo(Math.cos(a - 0.17) * 0.56, -0.3 + Math.sin(a - 0.17) * 0.56);
        c.lineTo(Math.cos(a) * 0.78, -0.3 + Math.sin(a) * 0.78);
        c.lineTo(Math.cos(a + 0.17) * 0.56, -0.3 + Math.sin(a + 0.17) * 0.56);
      }
      c.fill();
      c.fillStyle = DARK;
      oval(0, -0.3, 0.52);
    });
    eyes(f, 0.18, -0.28, 0.09, LAMP, 1.2, '');
  },
  husk(p, f) {
    part('husk', p, 1.5, () => {
      shape(BODY.husk, p);
      c.fillStyle = p.foeL;
      c.beginPath();
      c.roundRect(-1.02, 0.6, 2.04, 0.17, 0.05);
      c.fill();
      c.fillStyle = p.lit;
      for (const x of [-0.78, -0.4, 0, 0.4, 0.78]) oval(x, 0.68, 0.055);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.07;
      lines([-0.66, -0.5, 0, -0.38, 0.66, -0.5], [-0.98, -0.1, -0.9, 0.2, -0.88, 0.5], [0.94, 0.1, 0.84, 0.3]);
      c.fillStyle = p.foeD;
      c.beginPath();
      c.roundRect(-0.5, -0.9, 1, 0.38, 0.17);
      c.fill();
      /* a stubby crest */
      c.beginPath();
      c.roundRect(-0.13, -1.3, 0.26, 0.4, 0.12);
      c.fill();
      c.fillStyle = EMBER;
      c.beginPath();
      c.roundRect(-0.07, -1.24, 0.14, 0.26, 0.07);
      c.fill();
    });
    eyes(f, 0.22, -0.71, 0.1, LAMP, 1.15, '#fff0d8');
  },
  puff(p, f, k, w) {
    part('puff stem', p, 1.4, () => {
      shape(BODY.stem, p, p.foeM, p.foeL);
      cheeks(p, 0.36, 0.74, 0.1);
      c.strokeStyle = DARK;
      c.lineWidth = 0.06;
      lines([-0.07, 0.76, 0, 0.84, 0.07, 0.76]);
    });
    eyes(f, 0.2, 0.6, 0.11, DARK, 1.3);
    c.save();
    c.scale(1 + w * 0.035, 1 - w * 0.035);
    part('puff', p, 1.6, () => {
      shape(BODY.cap, p, p.foe, p.foeM, 0.3);
      for (const [x, y, r] of [
        [-0.74, -0.2, 0.18],
        [0.74, -0.3, 0.2],
        [-0.36, -0.76, 0.14],
        [0.28, -0.82, 0.12],
        [0.98, 0.04, 0.09],
      ]) {
        c.fillStyle = p.foeL;
        oval(x, y, r, r * 0.9);
        c.fillStyle = blend(p.foeL, p.foe, 0.45);
        oval(x - r * 0.15, y - r * 0.2, r * 0.66, r * 0.55);
      }
    });
    c.restore();
  },
  thistle(p, f, k, w) {
    c.rotate(w * 0.09);
    part('thistle', p, 1.6, () => {
      /* a round head of down, with a seed for a face */
      c.strokeStyle = p.foeM;
      c.lineWidth = 0.07;
      c.beginPath();
      for (let i = 0; i < 18; i++) {
        const a = (i * TAU) / 18,
          r = i % 2 ? 1.02 : 1.28;
        c.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5);
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.stroke();
      for (let i = 0; i < 18; i++) {
        const a = (i * TAU) / 18,
          r = i % 2 ? 1.02 : 1.28;
        c.fillStyle = i % 2 ? p.foe : p.lit;
        oval(Math.cos(a) * r, Math.sin(a) * r, 0.15);
      }
      c.save();
      c.scale(0.76, 0.76);
      shape(BODY.ball, p);
      c.restore();
      cheeks(p, 0.44, -0.08, 0.11);
      c.strokeStyle = DARK;
      c.lineWidth = 0.06;
      lines([-0.07, -0.08, 0, -0.01, 0.07, -0.08]);
    });
    eyes(f, 0.24, -0.26, 0.11, DARK, 1.3);
  },
  door(p, f, k, w) {
    c.save();
    c.translate(w * 0.03, 0);
    part('door ghost', p, 1.7, () => {
      shape(BODY.hood, p);
      cheeks(p, 0.56, -0.62, 0.12);
    });
    eyes(f, 0.3, -0.8, 0.14, DARK, 1.35);
    c.restore();
    part('door', p, 1.5, () => {
      const wood = blend(p.foeL, '#a5744a', 0.55),
        dark = blend(p.foeD, '#6b4526', 0.4);
      c.fillStyle = wood;
      c.beginPath();
      c.roundRect(-0.98, -0.36, 1.96, 1.48, 0.12);
      c.fill();
      c.fillStyle = blend(wood, p.lit, 0.3);
      c.beginPath();
      c.roundRect(-0.98, -0.36, 1.96, 0.13, 0.06);
      c.fill();
      c.strokeStyle = dark;
      c.lineWidth = 0.06;
      lines([-0.5, -0.2, -0.5, 1.1], [0, -0.2, 0, 1.1], [0.5, -0.2, 0.5, 1.1]);
      c.fillStyle = dark;
      for (const y of [-0.06, 0.82]) {
        c.beginPath();
        c.roundRect(-0.98, y, 0.62, 0.14, 0.06);
        c.fill();
      }
      c.fillStyle = '#ffd659';
      oval(0.76, 0.42, 0.1);
      /* its fingers, over the top */
      c.fillStyle = p.foe;
      for (const x of [-0.72, -0.54, 0.54, 0.72]) oval(x, -0.33, 0.1, 0.14);
    });
  },
  toad(p, f, k, w) {
    const { beat } = TUNE.drum,
      hitting = f && !(f.stun > 0) ? Math.max(0, 1 - ((f.age % beat) / beat) * 3) : 0;
    part('toad', p, 1.6, () => {
      c.fillStyle = p.foeL;
      pair(() => oval(0.86, 0.86, 0.36, 0.2));
      c.save();
      c.translate(0, 0.1);
      c.scale(1.14, 0.9);
      shape(BODY.ball, p);
      c.restore();
      c.fillStyle = p.foe;
      pair(() => oval(0.52, -0.78, 0.33));
      c.fillStyle = p.foeL;
      for (const [x, y, r] of [
        [-0.16, -0.62, 0.09],
        [0.1, -0.5, 0.07],
        [0.92, -0.14, 0.1],
        [-0.94, -0.05, 0.08],
      ])
        oval(x, y, r, r * 0.8);
      cheeks(p, 0.72, -0.28, 0.13);
      c.strokeStyle = DARK;
      c.lineWidth = 0.07;
      lines([-0.4, -0.3, 0, -0.12, 0.4, -0.3]);
      /* the drum */
      c.fillStyle = blend(p.foeD, '#a5744a', 0.45);
      c.beginPath();
      c.roundRect(-0.68, 0.24, 1.36, 0.88, 0.2);
      c.fill();
      c.fillStyle = p.lit;
      oval(0, 0.36, 0.7, 0.24);
      c.fillStyle = p.foeM;
      oval(0, 0.38, 0.56, 0.16);
    });
    eyes(f, 0.52, -0.82, 0.16, DARK, 1.15);
    pair(() => {
      c.translate(1.02, 0.2);
      c.rotate(-0.35 + (1 - hitting) * 0.5 + w * 0.04);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.1;
      lines([0, 0, -0.62, 0]);
      c.fillStyle = p.lit;
      oval(-0.64, 0, 0.13);
      c.fillStyle = p.foe;
      oval(0, 0, 0.18);
    });
  },
  hexer(p, f, k, w) {
    const u = f ? clamp(1 - f.gun / 1.2, 0, 1) : 0.3;
    part('hexer', p, 2, () => {
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.11;
      lines([0.95, 1, 1.05, -0.5]);
      shape(BODY.robe, p);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.08;
      lines(
        [-0.82, 0.92, 0, 1.16, 0.82, 0.92],
        [-0.3, 0.3, -0.4, 0.6, -0.42, 0.96],
        [0.34, 0.2, 0.42, 0.6, 0.46, 0.96],
      );
      c.fillStyle = DARK;
      oval(0, -0.32, 0.42, 0.34);
      shape(BODY.hat, p, p.foeM, p.foeL);
      c.fillStyle = p.foeD;
      c.beginPath();
      c.moveTo(-0.56, -0.76);
      c.quadraticCurveTo(0, -0.52, 0.5, -0.76);
      c.lineTo(0.47, -0.94);
      c.quadraticCurveTo(0, -0.72, -0.46, -0.94);
      c.fill();
      c.fillStyle = '#ffd659';
      c.beginPath();
      star4(0, -0.74, 0.19);
      c.fill();
    });
    eyes(f, 0.16, -0.27, 0.1, LAMP, 1.2, '#fff0d8');
    glow(1.05, -0.64, 0.5 + u * 0.6, EMBER, 0.45 + u * 0.4);
    c.fillStyle = EMBER;
    oval(1.05, -0.64 + w * 0.05, 0.15 + u * 0.14);
    c.fillStyle = '#ffe1cf';
    oval(1.01, -0.69 + w * 0.05, 0.06 + u * 0.05);
  },
  badger(p, f, k, w) {
    part('badger', p, 1.6, () => {
      c.fillStyle = p.foeL;
      pair(() => oval(0.52, 1, 0.34, 0.18));
      c.save();
      c.translate(0, 0.16);
      c.scale(1.02, 0.92);
      shape(BODY.ball, p, p.foeM, p.foeL);
      c.restore();
      /* a pale head with two dark stripes */
      c.fillStyle = p.foeM;
      pair(() => oval(0.6, -0.98, 0.2));
      c.save();
      c.translate(0, -0.42);
      c.scale(0.82, 0.7);
      shape(BODY.ball, p);
      c.restore();
      c.fillStyle = p.foeD;
      pair(() => oval(0.34, -0.5, 0.17, 0.46, 0.22));
      c.fillStyle = DARK;
      oval(0, -0.04, 0.13, 0.09);
    });
    eyes(f, 0.32, -0.44, 0.1, LAMP, 1.2, '#fff0d8');
    /* the next stone grows in its paws as the throw comes near */
    const u = f ? clamp(1 - f.gun / 2.5, 0, 1) : 1;
    if (u > 0) {
      c.save();
      c.translate(0, 0.62 + w * 0.04);
      c.scale(0.5 * u, 0.5 * u);
      ART.boulder(p);
      c.restore();
    }
    c.fillStyle = p.foe;
    pair(() => oval(0.62, 0.5 + w * 0.05, 0.2, 0.15));
  },
  boulder(p, f) {
    c.save();
    if (f) c.rotate(f.age * 4);
    part('boulder', p, 1.4, () => {
      const rock = blend(p.foeL, '#8d8378', 0.5);
      shape(BODY.rock, p, rock, blend(rock, p.foeD, 0.35));
      c.strokeStyle = blend(rock, p.foeD, 0.7);
      c.lineWidth = 0.1;
      lines([-0.5, -0.4, -0.1, -0.1], [-0.1, -0.1, -0.2, 0.4], [0.35, 0.3, 0.6, 0.05]);
    });
    c.restore();
  },
  nightjar(p, f, k) {
    const u = f ? aiming(f) : 0.6,
      w = Math.sin(k * 7 + (f?.ph || 0));
    pair(() => {
      c.scale(0.66 + 0.1 * w, 1);
      c.rotate(-w * 0.22 - u * 0.25);
      part('nightjar wing', p, 2.4, () => {
        shape(BODY.owing, p, p.foeM, p.foeL, 1.3);
        c.fillStyle = p.lit;
        oval(1.45, -0.18, 0.16, 0.09, 0.4);
      });
    });
    part('nightjar', p, 1.6, () => {
      c.fillStyle = p.foeL;
      c.beginPath();
      c.moveTo(-0.2, 0.5);
      c.lineTo(-0.42, 1.45);
      c.lineTo(0, 1.15);
      c.lineTo(0.42, 1.45);
      c.lineTo(0.2, 0.5);
      c.fill();
      c.save();
      c.scale(0.74, 0.94);
      shape(BODY.ball, p);
      c.restore();
      cheeks(p, 0.5, -0.12, 0.12);
    });
    eyes(f, 0.3, -0.42, 0.15, DARK, 1.15);
    /* its wide mouth opens, and fire gathers in it */
    c.fillStyle = DARK;
    oval(0, 0.1, 0.34, 0.06 + u * 0.24);
    if (u > 0) {
      glow(0, 0.12, 0.5 + u * 0.9, EMBER, 0.35 + u * 0.5);
      c.fillStyle = EMBER;
      oval(0, 0.12, u * 0.24);
      c.fillStyle = '#fff0d8';
      oval(0, 0.12, u * 0.11);
    }
  },
  pot(p, f, k, w) {
    const left = f ? 1 - (f.spills || 0) / TUNE.shy.spills : 1;
    /* soot puffs out from under the lid, less of it as it empties */
    c.fillStyle = DARK;
    const was = c.globalAlpha;
    for (let i = 0; i < 3 * left; i++) {
      const u = (k * 0.5 + i / 3) % 1;
      c.globalAlpha = was * (1 - u) * 0.6;
      oval(Math.sin(i * 2.4 + k) * 0.35, -1 - u * 0.75, 0.12 + u * 0.14);
    }
    c.globalAlpha = was;
    part('pot', p, 1.6, () => {
      const iron = blend(p.foeL, p.foeD, 0.35);
      c.fillStyle = p.foeD;
      pair(() => oval(0.5, 1.02, 0.24, 0.16));
      c.strokeStyle = iron;
      c.lineWidth = 0.14;
      pair(() => {
        c.beginPath();
        c.arc(1.02, 0.05, 0.22, -1.6, 1.6);
        c.stroke();
      });
      c.save();
      c.translate(0, 0.16);
      c.scale(1.04, 0.86);
      shape(BODY.ball, p);
      c.restore();
      c.fillStyle = iron;
      c.beginPath();
      c.roundRect(-0.82, -0.72, 1.64, 0.22, 0.1);
      c.fill();
    });
    eyes(f, 0.34, -0.22, 0.12, DARK, 1.25);
    c.save();
    c.translate(0, -0.76 - Math.abs(w) * 0.07 - (f?.nope || 0) * 0.3);
    part('pot lid', p, 1.2, () => {
      c.fillStyle = p.foeM;
      c.beginPath();
      c.ellipse(0, 0, 0.74, 0.3, 0, Math.PI, TAU);
      c.fill();
      c.fillStyle = p.foeD;
      oval(0, -0.34, 0.13);
    });
    c.restore();
  },
  snail(p, f, k, w) {
    c.save();
    c.translate(0, w * 0.02);
    part('snail', p, 1.8, () => {
      /* the foot, then the head with its two stalks, low in front of the shell */
      c.fillStyle = p.foeM;
      oval(0, 0.92, 1.16, 0.24);
      c.save();
      c.translate(0, -0.14);
      c.scale(1.1, 1);
      shape(BODY.ball, p, p.foeL, blend(p.foeL, p.foeD, 0.4));
      c.restore();
      c.strokeStyle = blend(p.foeL, p.foeD, 0.55);
      c.lineWidth = 0.09;
      c.beginPath();
      for (let i = 0; i <= 40; i++) {
        const g = i / 40;
        c.lineTo(Math.cos(g * 13) * g * 0.95, -0.14 + Math.sin(g * 13) * g * 0.86);
      }
      c.stroke();
      c.strokeStyle = p.foe;
      c.lineWidth = 0.13;
      lines([-0.2, 0.75, -0.34, 0.36], [0.2, 0.75, 0.34, 0.36]);
      c.fillStyle = p.foe;
      oval(0, 0.86, 0.46, 0.28);
      pair(() => oval(0.34, 0.34, 0.15));
      cheeks(p, 0.3, 0.9, 0.09);
    });
    eyes(f, 0.34, 0.33, 0.08, DARK, 1.2);
    c.restore();
  },
  hound(p, f, k, w) {
    pair(s => {
      c.translate(0.72, -0.66);
      c.rotate(Math.max(0, w * s) * 0.09);
      c.translate(-0.72, 0.66);
      part('hound ear', p, 1.5, () => {
        shape(BODY.ear, p, p.foeM, p.foeL, 0.8);
        c.fillStyle = p.blush;
        c.beginPath();
        c.moveTo(0.86, -0.98);
        c.lineTo(0.56, -0.6);
        c.lineTo(0.86, -0.42);
        c.fill();
      });
    });
    part('hound', p, 1.5, () => {
      shape(BODY.muzzle, p, p.foe, p.foeM, 0);
      c.fillStyle = p.lit;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(s * 0.98, 0);
        c.lineTo(s * 0.5, 0.06);
        c.lineTo(s * 0.52, 0.5);
        c.lineTo(s * 0.72, 0.2);
        c.fill();
      }
      c.fillStyle = DARK;
      oval(0, 1.02, 0.18, 0.14);
      c.fillStyle = p.lit;
      oval(-0.05, 0.98, 0.05);
      c.strokeStyle = DARK;
      c.lineWidth = 0.08;
      lines([-0.72, -0.6, -0.34, -0.46], [0.72, -0.6, 0.34, -0.46]);
    });
    eyes(f, 0.5, -0.3, 0.14, DARK, 1.1, EMBER);
  },
  mole(p, f, k, w) {
    part('mole', p, 1.5, () => {
      shape(BODY.mole, p);
      pair(() => {
        for (let i = 0; i < 3; i++) {
          c.fillStyle = i % 2 ? p.lit : p.foeL;
          c.beginPath();
          c.moveTo(0.62 + i * 0.2, 0.5);
          c.lineTo(0.86 + i * 0.24, 1.02 - i * 0.12);
          c.lineTo(0.82 + i * 0.2, 0.42);
          c.fill();
        }
      });
      c.fillStyle = p.foeM;
      oval(0, -0.18, 0.46, 0.34);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.05;
      for (const s of [-1, 1]) lines([s * 0.32, -0.24, s * 0.84, -0.36], [s * 0.32, -0.16, s * 0.84, -0.1]);
      cheeks(p, 0.6, -0.3, 0.1);
    });
    eyes(f, 0.38, -0.56, 0.11, DARK, 1.1);
    c.fillStyle = '#ff9d8a';
    oval(w * 0.03, -0.3, 0.24, 0.18);
    c.fillStyle = '#ffd9cf';
    oval(w * 0.03 - 0.08, -0.36, 0.08, 0.05);
  },
  wraith(p, f, k, w) {
    c.transform(1, 0, w * -0.08, 1, 0, 0);
    part('wraith', p, 1.6, () => {
      shape(BODY.wraith, p);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.07;
      lines([-0.5, 0.1, -0.62, 0.4, -0.6, 0.62], [0.52, 0, 0.66, 0.4, 0.62, 0.58], [0.1, 0.72, 0.12, 0.9, 0.2, 1]);
      c.fillStyle = DARK;
      oval(0, -0.62, 0.5, 0.52);
    });
    eyes(f, 0.18, -0.6, 0.11, p.foe, 1.4, '');
  },
  elder(p, f, k) {
    pair(() => {
      c.rotate(Math.sin(k) * 0.03);
      part('elder branch', p, 2.6, () => antlers(p, 0.3, -0.6, -1.15, 0.62, 0.17, 3));
    });
    part('elder', p, 1.5, () => {
      shape(BODY.trunk, p);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.07;
      lines(
        [-0.42, 0.05, -0.56, 0.4, -0.52, 0.66],
        [0.46, 0, 0.6, 0.4, 0.54, 0.66],
        [-0.1, 0.5, -0.12, 0.7, -0.04, 0.86],
      );
      /* a mossy brow */
      c.fillStyle = blend(p.foeL, '#8fd08a', 0.4);
      for (const [x, y, r] of [
        [-0.5, -0.6, 0.17],
        [-0.22, -0.72, 0.21],
        [0.12, -0.73, 0.2],
        [0.42, -0.62, 0.18],
      ])
        oval(x, y, r, r * 0.6);
      c.fillStyle = DARK;
      for (const s of [-1, 1]) oval(s * 0.28, -0.3, 0.17, 0.23, s * 0.3);
    });
    eyes(f, 0.28, -0.27, 0.09, '#ffd659', 1.1, '#fff6d0');
  },
  stag(p, f, k) {
    pair(s => {
      c.rotate(Math.sin(k * 0.9) * 0.03);
      part('stag antler', p, 3, () => antlers(p, 0.34, -0.4, -0.95, 0.62, 0.15, 4));
      /* a small lantern hangs from each side */
      c.save();
      c.translate(0.72, -0.86);
      c.rotate(-Math.sin(k * 1.4 + s) * 0.2);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.04;
      lines([0, 0, 0, 0.26]);
      glow(0, 0.36, 0.42, '#ffb27a', 0.6);
      c.fillStyle = '#ffd9a0';
      oval(0, 0.36, 0.1, 0.13);
      c.restore();
    });
    part('stag', p, 1.7, () => {
      shape(BODY.mane, p, p.foeL, blend(p.foeL, DARK, 0.25), 0);
      c.strokeStyle = blend(p.foeL, DARK, 0.3);
      c.lineWidth = 0.06;
      lines([-0.62, 0.3, -0.6, 0.6, -0.5, 0.82], [0.62, 0.3, 0.6, 0.6, 0.5, 0.82]);
      shape(BODY.stag, p, p.foe, p.foeM, 0);
      for (const s of [-1, 1]) {
        c.fillStyle = p.foeM;
        c.beginPath();
        c.moveTo(s * 0.6, -0.45);
        c.lineTo(s * 1.15, -0.52);
        c.lineTo(s * 0.62, -0.18);
        c.fill();
        c.fillStyle = DARK;
        oval(s * 0.3, -0.12, 0.15, 0.22, s * -0.3);
        oval(s * 0.1, 0.84, 0.055);
      }
      c.fillStyle = p.foeL;
      c.beginPath();
      star4(0, -0.36, 0.13);
      c.fill();
    });
    eyes(f, 0.3, -0.1, 0.08, EMBER, 1.15, '#ffe1cf');
  },
  bell(p, f, k) {
    const w = f ? (f.gun < 1.3 ? Math.sin(k * 14) * 0.2 * (1.3 - f.gun) : Math.sin(k * 1.2) * 0.05) : 0;
    c.save();
    c.translate(0, -1);
    c.rotate(w);
    c.translate(0, 1);
    c.fillStyle = p.foeL;
    oval(Math.sin(k * 1.8 + w * 9) * 0.16, 0.92, 0.18);
    part('bell', p, 1.7, () => {
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.15;
      disc(0, -1.2, 0.2);
      c.stroke();
      shape(BODY.bell, p);
      c.fillStyle = p.foeL;
      c.beginPath();
      c.roundRect(-1.02, 0.5, 2.04, 0.16, 0.06);
      c.fill();
      c.beginPath();
      for (let i = -3; i < 4; i++) star4(i * 0.19, 0.36, 0.08);
      c.fill();
      c.fillStyle = DARK;
      oval(0, -0.12, 0.4, 0.3);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.06;
      lines([-0.4, -0.66, 0, -0.52, 0.4, -0.66], [0.52, -0.3, 0.4, -0.04], [0.4, -0.04, 0.58, 0.16]);
    });
    const x = Math.sin(k * 0.8) * 0.13;
    c.fillStyle = EMBER;
    oval(x, -0.12, 0.16, f?.hit > 0.25 ? 0.05 : 0.17);
    c.fillStyle = '#ffe1cf';
    oval(x - 0.05, -0.18, 0.05);
    c.restore();
  },
  wyrm(p, f, k) {
    c.save();
    c.rotate(f?.a ?? Math.PI / 2);
    c.strokeStyle = p.foeM;
    c.lineWidth = 0.09;
    for (const s of [-1, 1]) lines([1.35, s * 0.25, 1.5, s * 1.2 + Math.sin(k * 4) * 0.2, 0.4, s * 1.5]);
    part('wyrm', p, 2, () => {
      shape(BODY.wyrm, p, p.foe, p.foe, 4);
      c.save();
      c.clip(BODY.wyrm);
      c.globalAlpha = 0.6;
      c.fillStyle = p.foeM;
      c.fillRect(-2, 0.05, 4, 2);
      c.restore();
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.06;
      for (const x of [-0.15, -0.45, -0.72]) lines([x, -0.2, x - 0.14, 0, x, 0.2]);
      for (const s of [-1, 1]) {
        c.fillStyle = DARK;
        oval(0.42, s * 0.4, 0.23, 0.15, s * 0.4);
        c.fillStyle = p.foeL;
        oval(1.3, s * 0.12, 0.07, 0.04);
      }
    });
    c.fillStyle = EMBER;
    for (const s of [-1, 1]) oval(0.46, s * 0.4, 0.1, f?.hit > 0.25 ? 0.03 : 0.1);
    c.restore();
  },
  coil(p) {
    part('coil', p, 1.8, () => {
      shape(BODY.fin, p, p.foeM, p.foeL);
      shape(BODY.ball, p);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.07;
      for (const [x, y] of [
        [-0.45, -0.45],
        [0, -0.6],
        [0.45, -0.45],
        [-0.66, 0.1],
        [0.66, 0.1],
      ])
        lines([x - 0.17, y, x, y + 0.24, x + 0.17, y]);
    });
  },
  mask(p, f, k) {
    const s = f?.side || 1;
    c.save();
    c.rotate(k * 0.2 * s);
    part('mask rays', p, 1.7, () => {
      /* each ray folded down its middle */
      for (let i = 0; i < 9; i++)
        for (const [d, col] of [
          [0.25, p.foeL],
          [-0.25, blend(p.foeL, p.foeM, 0.5)],
        ]) {
          const g = (i * TAU) / 9;
          c.fillStyle = col;
          c.beginPath();
          c.moveTo(Math.cos(g) * 1.45, Math.sin(g) * 1.45);
          c.lineTo(Math.cos(g + d) * 0.95, Math.sin(g + d) * 0.95);
          c.lineTo(Math.cos(g) * 0.9, Math.sin(g) * 0.9);
          c.fill();
        }
    });
    c.restore();
    part('mask' + s, p, 1.4, () => {
      shape(BODY.ball, p, ...(s < 0 ? [p.foe, p.foeM] : [p.foeM, p.foe]), 0);
      cheeks(p, 0.66, 0.2, 0.15);
      c.strokeStyle = DARK;
      c.lineWidth = 0.1;
      if (s < 0)
        lines(
          [-0.56, -0.2, -0.38, 0.02, -0.2, -0.2],
          [0.56, -0.2, 0.38, 0.02, 0.2, -0.2],
          [-0.2, 0.46, 0, 0.7, 0.2, 0.46],
        );
      else {
        c.fillStyle = DARK;
        oval(0, 0.54, 0.17, 0.23);
      }
    });
    if (s > 0) eyes(f, 0.38, -0.2, 0.2, DARK, 1.05, EMBER);
  },
  /* a small hooded thief with a raccoon's mask */
  thief(p, f, k, w) {
    c.save();
    c.translate(0, 0.95);
    c.rotate(w * 0.03);
    c.translate(0, -0.95);
    part('thief', p, 1.9, () => {
      shape(BODY.cloak, p, p.foeM, p.foeL);
      c.strokeStyle = blend(p.foeL, DARK, 0.3);
      c.lineWidth = 0.06;
      lines([-0.5, 0.4, -0.62, 1.02], [0, 0.5, 0, 1.14], [0.5, 0.4, 0.62, 1.02]);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        c.fillStyle = p.foeL;
        c.beginPath();
        c.moveTo(0.18, -1.12);
        c.lineTo(0.78, -1.6);
        c.lineTo(0.86, -0.72);
        c.fill();
        c.fillStyle = blend(p.foeL, DARK, 0.45);
        c.beginPath();
        c.moveTo(0.42, -1.1);
        c.lineTo(0.7, -1.38);
        c.lineTo(0.74, -0.86);
        c.fill();
        c.restore();
      }
      shape(BODY.hood, p);
      cheeks(p, 0.6, -0.2, 0.13);
      c.fillStyle = DARK;
      for (const s of [-1, 1]) oval(s * 0.36, -0.5, 0.32, 0.23, s * 0.35);
      oval(0, -0.2, 0.1, 0.075);
      c.strokeStyle = DARK;
      c.lineWidth = 0.06;
      lines([-0.17, -0.04, 0, 0.04, 0.17, -0.04]);
    });
    eyes(f, 0.34, -0.5, 0.12, '#ffd659', 1.1, '#fff6d0');
    c.restore();
  },
  /* lit: it burns. due: how near it is to catching light */
  lamp(p, f, k) {
    const lit = f?.lit ?? 1,
      due = f?.due || 0,
      fire = lit || due * (0.55 + 0.45 * Math.sin(k * 16));
    if (fire > 0) glow(0, 0.1, 2.7 * (0.6 + 0.4 * fire), LAMP, 0.9 * fire);
    part(lit ? 'lamp lit' : 'lamp', p, 1.9, () => {
      const metal = blend(p.foeL, DARK, 0.8);
      c.strokeStyle = p.foeL;
      c.lineWidth = 0.12;
      disc(0, -1.3, 0.24);
      c.stroke();
      c.fillStyle = lit ? '#ffd9a0' : metal;
      c.beginPath();
      c.roundRect(-0.82, -0.8, 1.64, 1.72, 0.3);
      c.fill();
      c.fillStyle = lit ? LAMP : blend(metal, p.foeL, 0.18);
      c.beginPath();
      c.roundRect(0.2, -0.8, 0.62, 1.72, [0, 0.3, 0.3, 0]);
      c.fill();
      c.fillStyle = lit ? p.foe : p.foeL;
      c.beginPath();
      c.moveTo(-0.95, -0.72);
      c.lineTo(-0.35, -1.16);
      c.lineTo(0.35, -1.16);
      c.lineTo(0.95, -0.72);
      c.fill();
      c.beginPath();
      c.roundRect(-0.95, 0.84, 1.9, 0.24, 0.08);
      c.fill();
    });
    /* the ring closes as the light comes */
    if (due > 0) {
      c.strokeStyle = '#ffd9a0';
      c.lineWidth = 0.13;
      disc(0, 0, 2.3 - 0.8 * due);
      c.stroke();
    }
  },
  /* a round spider with its knot drawn on its back, in the very stroke that breaks it. The ring around it is the time left */
  weaver(p, f, k) {
    const knot = f ? f.seal.length && f.knot : 'OO',
      left = f ? f.tie / f.tied : 1;
    c.strokeStyle = p.foeL;
    c.lineWidth = 0.13;
    pair(s => {
      for (let i = 0; i < 4; i++) {
        const y = -0.55 + i * 0.36,
          q = Math.sin(k * 2.2 + i * 1.6 + s) * 0.07;
        lines([0.7, y, 1.28, y - 0.34 + i * 0.12 + q, 1.62, y + 0.12 + i * 0.16 + q]);
      }
    });
    part('weaver', p, 1.5, () => {
      c.save();
      c.translate(0, -0.2);
      shape(BODY.ball, p);
      c.fillStyle = DARK;
      disc(0, 0, 0.77);
      c.fill();
      c.restore();
      c.save();
      c.translate(0, 0.86);
      c.scale(0.46, 0.36);
      shape(BODY.ball, p, p.foeM, p.foeL, 0);
      c.restore();
      cheeks(p, 0.3, 0.98, 0.07);
      c.fillStyle = DARK;
      for (const s of [-1, 1]) oval(s * 0.3, 0.76, 0.05);
    });
    eyes(f, 0.13, 0.84, 0.08, DARK, 1.1, '#fff6d0');
    if (!knot) return;
    c.save();
    c.translate(0, -0.2);
    c.lineWidth = 0.09;
    c.strokeStyle = left < 0.3 ? EMBER : p.foe;
    c.beginPath();
    c.arc(0, 0, 0.7, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left, 0, 1));
    c.stroke();
    const g = GLYPH[knot],
      n = g.length >> 1;
    c.lineWidth = 0.13;
    [g.slice(0, n + 1), g.slice(n)].forEach((l, i) => {
      c.strokeStyle = RUNES[knot[i]].c;
      c.beginPath();
      for (const [x, y] of l) c.lineTo(x * 0.43, y * 0.43);
      c.stroke();
    });
    c.restore();
  },
  /* a dark spark. The night's own mote color lights it from behind and trails after it, so it shows on any ground */
  mote(p, f) {
    if (f && f.stun <= 0) trail(p, f);
    glow(0, 0, 2.2, p.mote, 0.8);
    part('mote', p, 1.6, () => {
      c.fillStyle = DARK;
      c.beginPath();
      star4(0, 0, 1.45);
      c.fill();
      c.fillStyle = p.mote;
      oval(0, 0, 0.4);
      c.fillStyle = '#fff6df';
      oval(-0.1, -0.12, 0.14);
    });
  },
  spore(p) {
    part('spore', p, 1.8, () => {
      c.fillStyle = p.foeM;
      for (let i = 0; i < 9; i++) oval(Math.cos((i * TAU) / 9) * 1.25, Math.sin((i * TAU) / 9) * 1.25, 0.2);
      shape(BODY.seed, p);
    });
  },
};
/* p comes from foeColors */
function foeArt(t, f, p, q) {
  const k = f?.age || q || 0;
  c.lineCap = c.lineJoin = 'round';
  ART[t](p, f, k, f && f.stun <= 0 ? Math.sin(k * 2.4 + f.ph) : 0);
}
/* how far below its middle a foe carries its rune, so its face stays clear. Counted in its own size */
const RUNE_AT = {
  hexer: 0.62,
  puff: -0.36,
  wraith: 0.48,
  wisp: 0.5,
  hound: 0.48,
  husk: 0.12,
  root: 0.46,
  owl: 0.48,
  garg: 0.48,
  moonless: 0.54,
  sunless: 0.54,
  moth: 0.46,
  mole: 0.47,
  thistle: 0.5,
  door: 0.42,
  toad: 0.72,
  badger: 0.1,
  nightjar: 0.66,
  pot: 0.36,
  snail: -0.42,
  stag: 0.42,
  bell: 0.36,
  mask: -0.64,
  wyrm: -0.3,
  lamp: 0.08,
};
const depth = y => lerp(0.86, 1.08, clamp((y - horizon()) / (H * 0.55), 0, 1));
/* the chain in hand, counted once a frame: which signs would it answer? */
let hand = '';
/* the elements the chain in hand acts as, see actsAs */
let acts = { meets: '', leaves: '' };
/* something under the ground: a moving mound, and a sign of what brings it up */
function deepDraw(f, r, a) {
  const p = land.p,
    soil = blend(p.near, '#a5845f', 0.62),
    dark = blend(p.near, p.deep, 0.7),
    lit = hand && digs(hand),
    x = f.x,
    y = f.y;
  for (let i = 6; i > 0; i--) {
    c.globalAlpha = a * (1 - i / 7) * 0.8;
    c.fillStyle = dark;
    c.beginPath();
    c.ellipse(x + Math.sin(f.age * 2 + i) * 3, y - i * 13, r * (0.62 - i * 0.05), r * 0.2, 0, 0, TAU);
    c.fill();
  }
  lightUp(x, y, r * 2.6, lit ? '#ffe9a8' : soil, a);
  c.globalAlpha = a;
  c.fillStyle = dark;
  c.beginPath();
  c.ellipse(x, y + r * 0.42, r * 1.22, r * 0.42, 0, 0, TAU);
  c.fill();
  const h = r * (0.86 + 0.07 * Math.sin(f.age * 9));
  c.fillStyle = soil;
  c.beginPath();
  c.moveTo(x - r * 1.08, y + r * 0.45);
  c.quadraticCurveTo(x - r * 0.6, y + r * 0.4 - h * 1.5, x, y + r * 0.4 - h);
  c.quadraticCurveTo(x + r * 0.7, y + r * 0.4 - h * 1.15, x + r * 1.08, y + r * 0.45);
  c.quadraticCurveTo(x, y + r * 0.8, x - r * 1.08, y + r * 0.45);
  c.fill();
  c.strokeStyle = dark;
  c.lineWidth = 2;
  c.lineCap = 'round';
  for (const [u, v] of [
    [-0.45, 0.1],
    [0.1, -0.1],
    [0.5, 0.16],
  ]) {
    c.beginPath();
    c.moveTo(x + r * u, y + r * (v - 0.12));
    c.lineTo(x + r * (u + 0.1), y + r * (v + 0.12));
    c.lineTo(x + r * (u - 0.03), y + r * (v + 0.3));
    c.stroke();
  }
  c.fillStyle = soil;
  for (let i = 0; i < 5; i++) {
    const u = (f.age * 1.7 + i * 0.2) % 1;
    c.globalAlpha = a * (1 - u);
    disc(x + Math.sin(i * 2.7) * r * (0.5 + u * 0.6), y - r * 0.2 - Math.sin(u * Math.PI) * 15, 2.6);
    c.fill();
  }
  const Y = y - r * 1.3 - 11 + (f.nope > 0 ? Math.sin(f.nope * 22) * 3 * f.nope : 0);
  c.globalAlpha = a;
  if (lit) {
    c.strokeStyle = '#ffe9a8';
    c.lineWidth = 3.5;
    c.beginPath();
    c.ellipse(x, y + 3, r * 1.45 + Math.sin(T * 8) * 2, r * 0.86, 0, 0, TAU);
    c.stroke();
  }
  c.fillStyle = lit ? '#ffe9a8' : DARK;
  c.beginPath();
  c.roundRect(x - 25, Y - 13, 50, 26, 13);
  c.fill();
  stone(x - 12, Y, 10, 'S', lit, a);
  c.globalAlpha = a;
  c.fillStyle = lit ? RUNES.M.c : DARK;
  disc(x + 12, Y, 10);
  c.fill();
  c.strokeStyle = lit ? DARK : RUNES.M.c;
  c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i <= 18; i++) {
    const q = i / 18,
      g = q * TAU * 1.5 - T * 3;
    c.lineTo(x + 12 + Math.cos(g) * q * 6.5, Y + Math.sin(g) * q * 6.5);
  }
  c.stroke();
  c.globalAlpha = 1;
}
/* how far a drum carries, with a ring running out to its edge on each beat */
function drumDraw(f, a) {
  const { reach, beat } = TUNE.drum,
    u = (f.age % beat) / beat;
  c.strokeStyle = land.p.foe;
  c.globalAlpha = a * 0.4;
  c.lineWidth = 2;
  c.setLineDash([4, 9]);
  disc(f.x, f.y, reach);
  c.stroke();
  c.setLineDash([]);
  c.globalAlpha = a * 0.45 * (1 - u);
  c.lineWidth = 3;
  disc(f.x, f.y, lerp(f.r, reach, u));
  c.stroke();
}
/* where a Nightjar's shot will go, clearer as it takes aim */
function aimDraw(f, a) {
  const u = aiming(f);
  if (!u || f.stun > 0) return;
  c.strokeStyle = EMBER;
  c.globalAlpha = a * (0.25 + 0.6 * u);
  c.lineWidth = 1.5 + 2 * u;
  c.setLineDash([6, 8]);
  c.lineDashOffset = -T * 40;
  c.beginPath();
  c.moveTo(f.x, f.y);
  c.lineTo(W / 2, G.y - 40);
  c.stroke();
  c.setLineDash([]);
  c.globalAlpha = 1;
}
/* how solid a foe looks: less while it arrives, fades or is still in fog */
const solid = f =>
  f.born *
  (f.type === 'wraith' ? 1 - 0.72 * f.fade : 1) *
  (G.path === 'fog' && !f.boss ? clamp((f.y - H * 0.36) / (H * 0.16), 0, 1) : 1);
/* before any foe, so that no shadow falls over one. A flyer's starts well below it */
function foeCast(f, dt) {
  if (f.deep) return;
  const r = f.r * depth(f.y),
    air = f.air && !f.boss,
    l = lightOn(f, f.x, f.y, r, dt);
  castDraw(l, f.x, f.y + (air ? r * 1.25 + 15 : r * 1.08), air ? r * 0.7 : r, solid(f) * (air ? 0.7 : 1));
}
function foeDraw(f, dt) {
  const p = land.p,
    s = depth(f.y),
    r = f.r * s,
    t = f.type,
    born = f.born,
    a = solid(f);
  if (a <= 0.02) return;
  if (f.deep) return deepDraw(f, r, a);
  if (t === 'toad' && f.stun <= 0) drumDraw(f, a);
  if (t === 'nightjar') aimDraw(f, a);
  lightUp(f.x, f.y + r * 0.2, r * 2.6, p.foe, a * 0.5, a * 0.3 * nightness(), false);
  c.save();
  c.translate(f.x, f.y);
  c.globalAlpha = a;
  /* a flyer's shadow falls well below it; a walker stands on its own */
  const air = f.air && !f.boss;
  /* on ice, its shadow is a pale sheet */
  c.fillStyle = air ? '#00000024' : f.slick > T ? '#bfeaff70' : '#00000038';
  c.beginPath();
  air
    ? c.ellipse(5, r * 1.25 + 15, r * 0.7, r * 0.19, 0, 0, TAU)
    : c.ellipse(3, r * 1.12, r * 0.98, r * 0.27, 0, 0, TAU);
  c.fill();
  /* lifted: rings of wind under it. Dragged down: a weight of broken stone */
  if (f.flip) {
    c.strokeStyle = RUNES.G.c;
    c.fillStyle = RUNES.S.c;
    c.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      if (air) c.ellipse(0, r * 1.2 + i * 7, r * (0.75 - i * 0.18), 4, 0, T * 6 + i, T * 6 + i + 4);
      else piece('S', (i - 1) * r * 0.75, r * 1.12 + (i % 2) * 3, i * 2, 6);
      air ? c.stroke() : c.fill();
    }
  }
  const held = f.stun > 0,
    step = Math.abs(Math.sin(f.age * 5 + f.ph)),
    bob = held ? 0 : f.air ? Math.sin(f.age * 2.6 + f.ph) * 4 : -step * 3;
  c.translate(0, bob - (f.hop > T ? Math.sin(((f.hop - T) / HOP) * Math.PI) * 22 : 0)); /* up, over a canyon */
  if (!f.air && !f.boss && !held && t !== 'elder') c.rotate(Math.sin(f.age * 5 + f.ph) * 0.06);
  /* it hears a drum: short streaks behind it */
  if (f.haste && !held) {
    c.strokeStyle = p.foe;
    c.lineWidth = 2.5;
    c.beginPath();
    for (const [x, y] of [
      [-0.6, 4],
      [0, 9],
      [0.6, 4],
    ]) {
      c.moveTo(x * r, -r * 1.2 - y);
      c.lineTo(x * r, -r * 1.2 - y - 8);
    }
    c.stroke();
  }
  c.save();
  if (f.nope > 0) c.translate(Math.sin(f.nope * 22) * 3 * f.nope, 0);
  /* it swells in as it arrives, sits into each step, and squashes when struck */
  const size = r * (0.6 + 0.4 * spring(born)),
    sit = f.boss || held ? 0 : (f.air ? 0.03 * Math.sin(f.age * 5.2 + f.ph) : 0.07 * (0.5 - step)) + 0.16 * f.hit;
  c.translate(0, r);
  c.scale(size * (1 + sit), size * (1 - sit));
  c.translate(0, -1);
  fine = f.r * 1.08 * S;
  const l = CASTING.of.get(f);
  litBy = l?.k > CAST.edge && f.hit <= 0.35 ? l : null;
  foeArt(
    t,
    f,
    foeColors(
      p,
      f.hit > 0.35 ? (soft() ? 'soft' : 'hit') : held && !f.roots && !f.asleep ? 'ice' : f.chill > 0.15 ? 'chill' : '',
    ),
  );
  litBy = null;
  c.restore();
  if (f.stun > 0 || f.burn > 0.5 || f.hush > 0 || f.hex > 0 || f.daze > 0) {
    if (f.roots) {
      /* vines that climb from its feet, and cross over it */
      c.strokeStyle = RUNES.P.c;
      c.lineWidth = 4;
      c.lineCap = 'round';
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(d * r * 1.15, r * 1.15);
        c.bezierCurveTo(d * r * 1.1, r * 0.2, d * r * -0.3, r * 0.7, d * r * -0.75, -r * 0.1);
      }
      c.stroke();
      c.fillStyle = MATTER.P.piece;
      c.beginPath();
      for (const [x, y, g] of [
        [-0.95, 0.55, 2.4],
        [0.95, 0.55, 0.7],
        [-0.7, -0.1, 3.9],
        [0.7, -0.1, -0.8],
      ])
        piece('P', x * r, y * r, g, 5);
      c.fill();
    } else if (f.asleep) {
      c.fillStyle = RUNES.M.c;
      c.textAlign = 'center';
      for (let i = 0; i < 3; i++) {
        const v = (T * 0.5 + i / 3) % 1;
        c.font = `700 ${12 + v * 8}px ${FB}`;
        c.globalAlpha = a * (1 - v);
        c.fillText('z', r * 0.6 + v * 14, -r * 0.7 - v * 22);
      }
      c.globalAlpha = a;
    } else if (f.stun > 0) {
      c.fillStyle = '#bfeaff58';
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const g = (i * TAU) / 6 + 0.3;
        c.lineTo(Math.cos(g) * r * 1.2, Math.sin(g) * r * 1.2);
      }
      c.fill();
      c.fillStyle = '#eafaff80';
      c.beginPath();
      for (const [x, y] of [
        [-1.1, 0.35],
        [-1.1, -0.35],
        [-0.45, -1.05],
        [-0.1, -1.1],
        [-0.8, -0.2],
      ])
        c.lineTo(x * r, y * r);
      c.fill();
    }
    if (f.burn > 0.5) {
      glow(0, -r * 0.8, r * 1.5, RUNES.E.c, 0.45);
      for (const [q, col] of [
        [1, '#ff7a4d'],
        [0.55, '#ffd08a'],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * r * 0.6,
            h = (i === 1 ? 15 : 11) * q * (1 + 0.25 * Math.sin(T * 11 + i * 2 + f.ph)),
            w = 6 * q,
            y = -r * (i === 1 ? 0.98 : 0.8);
          c.moveTo(x - w, y);
          c.quadraticCurveTo(x - w, y - h * 0.6, x + Math.sin(T * 7 + i) * 2, y - h * 1.5);
          c.quadraticCurveTo(x + w, y - h * 0.6, x + w, y);
          c.quadraticCurveTo(x, y + w, x - w, y);
        }
        c.fill();
      }
    }
    if (f.hush > 0) {
      c.strokeStyle = RUNES.M.c;
      c.lineWidth = f.dark > TUNE.moon.harm ? 4 : 2; /* bolder under Dusk, where harm counts for more */
      c.setLineDash([5, 5]);
      disc(0, 0, r + 6);
      c.stroke();
      c.setLineDash([]);
    }
    /* dazzled: short rays all round it, fading as it wears off */
    if (f.daze > 0) {
      c.strokeStyle = RUNES.O.c;
      c.globalAlpha = a * Math.min(1, f.daze * 0.7);
      c.lineWidth = 2.5;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const g = (i * TAU) / 8 + T * 0.5,
          x = Math.cos(g),
          y = Math.sin(g),
          q = i % 2 ? 6 : 9;
        c.moveTo(x * (r + 4), y * (r + 4));
        c.lineTo(x * (r + 4 + q), y * (r + 4 + q));
      }
      c.stroke();
      c.globalAlpha = a;
    }
    if (f.hex > 0) {
      c.strokeStyle = RUNES.Z.c;
      c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const g = (i * TAU) / 3 + T;
        c.lineTo(Math.cos(g) * (r + 9), Math.sin(g) * (r + 9));
      }
      c.closePath();
      c.stroke();
    }
  }
  /* tapped, so the next spell hits harder */
  if (f.touch < 0) {
    c.strokeStyle = NODE.touch.c;
    c.lineWidth = 2.5;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const g = (i * TAU) / 3 - T * 1.5;
      c.moveTo(Math.cos(g) * (r + 7), Math.sin(g) * (r + 7));
      c.arc(0, 0, r + 7, g, g + 1.2);
    }
    c.stroke();
  }
  const tag = tagOf(f);
  if (tag) {
    c.globalAlpha = a * Math.min(1, tag.until - T);
    tagDraw(r * 0.8 + 7, r * 0.5, 8.5, tag.k, tag.n, primed(f, acts));
    c.globalAlpha = a;
  }
  const my = r * (RUNE_AT[t] || 0);
  if (f.weak && !f.seal.length && (!f.shut || f.lit || f.due)) {
    fissure(0, my, t === 'spore' ? 4.5 : f.boss === 1 ? 8.5 : 6, f.weak, hand.includes(f.weak), a, FOES[t].r <= 20);
  }
  f.shy?.forEach((k, i, l) => keepOff((i - (l.length - 1) / 2) * 24, my, 10, k, hand.includes(k), a));
  if (f.shut && t !== 'lamp') {
    c.strokeStyle = p.foe;
    c.lineWidth = 3;
    disc(0, 0, r * 1.6);
    c.stroke();
  }
  if (f.seal.length) {
    const ready = hand && opens(hand, f.seal, f.pure),
      over = f.pure && hand && !ready && !lacks(hand, f.seal),
      n = f.seal.length,
      z = f.boss === 1 ? 13 : 11,
      gap = z * 2 + 3,
      y = f.boss === 1 ? r * 1.5 + 14 : -r * (t === 'elder' ? 2 : 1.25) - z - 3;
    let left = hand;
    c.strokeStyle = ready ? '#ffe9a8' : p.foe;
    c.lineWidth = ready ? 3.5 : 2;
    c.globalAlpha = a * (ready ? 1 : 0.75);
    disc(0, 0, r * 1.28 + (ready ? Math.sin(T * 8) * 2 : 0));
    if (!ready && !f.pure) c.setLineDash([7, 6]);
    c.lineDashOffset = -T * 9;
    c.stroke();
    for (let i = 1; i < f.lock; i++) {
      disc(0, 0, r * 1.28 + 6 * i);
      c.lineDashOffset = T * 9 * (i % 2 ? 1 : -1);
      c.stroke();
    }
    c.setLineDash([]);
    /* one plate for each spell it takes. A pure seal is square and framed, and its frame turns red when the chain holds too much */
    const X = -(n * gap) / 2 - 2,
      B = n * gap + 4,
      Q = z * 2 + 6,
      round = f.pure ? 4 : z + 3;
    c.globalAlpha = a;
    for (let i = f.lock - 1; i > 0; i--) {
      c.fillStyle = DARK;
      c.strokeStyle = ready ? '#ffe9a8' : p.foe;
      c.lineWidth = 1.8;
      c.beginPath();
      c.roundRect(X + 2 * i, y - z - 3 - 6 * i, B - 4 * i, Q, round);
      c.fill();
      c.stroke();
    }
    c.fillStyle = ready ? '#ffe9a8' : DARK;
    c.beginPath();
    c.roundRect(X, y - z - 3, B, Q, round);
    c.fill();
    if (f.lock > 1 || f.pure) {
      c.strokeStyle = over ? '#ff7d6b' : f.pure ? '#ffd659' : ready ? '#ffe9a8' : p.foe;
      c.lineWidth = f.pure ? 3 : 1.8;
      c.stroke();
    }
    f.seal.forEach((k, i) => {
      const h = left.indexOf(k),
        on = h >= 0;
      if (on) left = left.slice(0, h) + left.slice(h + 1);
      stone((i - (n - 1) / 2) * gap, y, z, k, on, a);
    });
  }
  /* the Stolen lantern hangs over it, and burns low before it moves on */
  if (f.lamp > T) {
    const y = -r * 1.3 - 20 + Math.sin(T * 4) * 2;
    c.globalAlpha = a * Math.min(1, (f.lamp - T) / 1.2);
    glow(0, y, 26, '#ffd659', 0.8);
    c.fillStyle = '#ffd659';
    c.beginPath();
    c.roundRect(-7, y - 8, 14, 17, 4);
    c.fill();
    c.fillStyle = DARK;
    c.fillRect(-5, y - 12, 10, 3);
    c.fillRect(-8, y + 8, 16, 3);
    c.fillStyle = '#fff6df';
    disc(0, y + 1, 3.5);
    c.fill();
  }
  if (f.hp < f.mhp && (f.mhp > 30 || f.boss) && f.boss !== 2) {
    const w = f.boss ? 96 : t === 'elder' ? 56 : 30,
      y = f.boss ? r * 1.5 + 38 : r * 1.25 + 7,
      tall = f.boss ? 6 : 4;
    /* what was just lost lingers a moment */
    f.seen = Math.max(f.hp, lerp(f.seen ?? f.mhp, f.hp, Math.min(1, dt * 5)));
    c.globalAlpha = a;
    c.fillStyle = '#0007';
    c.beginPath();
    c.roundRect(-w / 2 - 1.5, y - 1.5, w + 3, tall + 3, 4);
    c.fill();
    for (const [v, col] of [
      [f.seen, '#ff9670'],
      [f.hp, p.foe],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(-w / 2, y, Math.max(3, (w * v) / f.mhp), tall, 3);
      c.fill();
    }
  }
  c.restore();
  c.globalAlpha = 1;
}
/* a fallen foe: it stretches, pales and comes apart in a puff */
function poofDraw(e, u) {
  const f = e.f,
    r = f.r * depth(e.y),
    o = 1 - u;
  if (u < 0.55) {
    const v = u / 0.55;
    c.save();
    c.globalAlpha = 1 - v * v;
    c.translate(e.x, e.y - v * 10);
    c.scale(r * (1 - 0.45 * v), r * (1 + 0.3 * v));
    fine = f.r * 1.08 * S;
    foeArt(f.type, f, foeColors(land.p, soft() ? 'soft' : 'hit'));
    c.restore();
  }
  c.fillStyle = land.p.foe;
  c.globalAlpha = o * 0.75;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + f.ph,
      d = r * (0.3 + 1.1 * (1 - o * o * o)),
      x = e.x + Math.cos(a) * d,
      y = e.y + Math.sin(a) * d * 0.8 - u * 8,
      q = r * 0.34 * o;
    c.moveTo(x + q, y);
    c.arc(x, y, q, 0, TAU);
  }
  c.fill();
}
