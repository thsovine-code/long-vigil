/* ---------- one finger: a stroke is a rune, a tap is a cast ---------- */
let pen = null;
const spot = e => {
  const b = cv.getBoundingClientRect(),
    k = b.width / VW;
  return [(e.clientX - b.left) / k - OX, (e.clientY - b.top) / k];
};
/* adds where the finger has been since the last event to the stroke p. at turns an event into a place on the canvas */
function follow(p, e, at) {
  for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
    const a = at(v),
      b = p[p.length - 1];
    if (hyp(a[0] - b[0], a[1] - b[1]) > 1.6) p.push(a);
  }
}
function tapAt([x, y]) {
  if (phase !== 'play') return;
  if (y > H - 66) {
    const l = ORDER.split('').filter(k => G.runes.includes(k));
    let i = -1;
    l.forEach((k, j) => {
      const [a, , w] = shelfAt(j);
      if (Math.abs(x - a) < w / 2) i = j;
    });
    if (i < 0) return;
    if (save.opt.tap || keeper().rest) tapRune(l[i]);
    else {
      G.ghost = { k: l[i], t: 0, life: 2.6 };
      hand = '';
      tone(RUNES[l[i]].note, 0.05, 0.6, 'triangle');
    }
    return;
  }
  for (let i = 0; i < G.chain.length; i++) {
    const [a, b] = socket(i);
    if (hyp(x - a, y - b) < 19) {
      const r = G.chain.splice(i, 1)[0];
      G.chain.push(r);
      dropRune();
      return;
    }
  }
  if (y > G.y - 72 && Math.abs(x - W / 2) < 34) {
    dropRune();
    return;
  }
  const g = gateWaiting();
  if (g) return leadGate(g, x, y);
  takeQueued();
  if (!castAt(x, y) && !throwAt(x, y) && !G.lesson) {
    sparkAt(x, y);
    if (G.chain.length) {
      if (once('found')) say('Draw a rune first', 'The found rune needs one of your own', 1.8);
    } else if (once('spark')) say('Only a spark', `${keeper().rest ? 'Tap' : 'Draw'} a rune first for a spell`, 1.8);
  }
}
/* where a stroke was */
function spanOf(p) {
  const xs = p.map(a => a[0]),
    ys = p.map(a => a[1]);
  return {
    cx: (Math.max(...xs) + Math.min(...xs)) / 2,
    cy: (Math.max(...ys) + Math.min(...ys)) / 2,
    s: Math.max(18, (Math.max(...xs) - Math.min(...xs)) / 2, (Math.max(...ys) - Math.min(...ys)) / 2),
  };
}
function lift() {
  const q = pen;
  pen = null;
  scratch(false);
  if (!q || phase !== 'play') return;
  if (keeper().rest) return say('Tap the runes below', `${keeper().name} never draws`, 2);
  const r = readStroke(q.p, G.runes);
  if (!r || (r.k.length < 2 && !G.runes.includes(r.k))) {
    for (let i = 0; i < q.p.length; i += 3)
      fx('bit', q.p[i][0], q.p[i][1], { vx: (R() - 0.5) * 30, vy: 20, l: 0.6, c: INK, r: 2.5, rot: R() * 6 });
    tone(196, 0.03, 0.25, 'triangle');
    if (r && once('no' + r.k)) {
      say(`You do not know ${RUNES[r.k].name} yet`, '', 2);
    }
    return;
  }
  const b = spanOf(q.p),
    p = resample(q.p, 40 * r.k.length),
    pair = r.k.length > 1 ? { k: r.k } : null;
  /* the stroke folds itself into the finished rune, or each half of a joined one into its own. How clean it was is said once, above it */
  [...r.k].forEach((k, i) => {
    const l = p.slice(i * 40, i * 40 + 40);
    addRune(k, r.q, { p: l, g: matchWay(l, k), ...spanOf(l), top: i ? null : [b.cx, b.cy - b.s - 16], pair });
  });
  if (keeper().strict && r.q <= cleanAt() && once('fix' + r.k)) say('Not clean', formOf(r.k).fix[r.why], 1.6);
  if (r.k.length > 1 && r.q > cleanAt() && ++G.pairs === TUNE.feat.pairs) earn('pairs');
}
cv.addEventListener('pointerdown', e => {
  if (phase === 'fly') return hurry();
  if (phase !== 'play') return;
  wake();
  const p = spot(e);
  /* runes that are only ever tapped join as the finger lands */
  if (keeper().rest && p[1] > H - 66) return tapAt(p);
  /* a second finger casts while the first is still drawing. A first finger always starts afresh, so a stroke whose end was lost can never block the next one */
  if (pen && !e.isPrimary) {
    tapAt(p);
    return;
  }
  pen = { id: e.pointerId, p: [p], t: performance.now(), far: 0, guess: null };
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {}
});
cv.addEventListener('pointermove', e => {
  if (pen?.id !== e.pointerId) return;
  const from = pen.p.length;
  follow(pen.p, e, spot);
  for (const p of pen.p.slice(from)) pen.far = Math.max(pen.far, hyp(p[0] - pen.p[0][0], p[1] - pen.p[0][1]));
  if (pen.far > 14 && !keeper().rest) {
    scratch(true);
    if (pen.p.length > 6) pen.guess = readStroke(pen.p, G.runes)?.k || null;
  }
});
for (const t of ['pointerup', 'pointercancel'])
  cv.addEventListener(t, e => {
    if (pen?.id !== e.pointerId) return;
    if (t === 'pointercancel') {
      pen = null;
      scratch(false);
      return;
    }
    if (pen.far < 14) {
      const p = pen.p[0];
      pen = null;
      scratch(false);
      tapAt(p);
    } else lift();
  });

/* ---------- a swipe on the title: sideways for the next keeper, up or down for the winter ---------- */
const SWIPE = { far: 34 /* px before a stroke counts as a swipe */, lean: 26 /* how far the mage can lean */ };
/* a line under the mage. A button there, such as the one for a new version, stays */
const tellTitle = t => {
  if (t && !$('#best button')) $('#best').textContent = t;
};
/* goes round the keepers that have come. Says no, with the reason, when there is only one */
function turnKeeper(by) {
  const l = keepersKnown().filter(([id]) => !locked(id)),
    i = l.findIndex(([id]) => id === save.keeper);
  if (l.length < 2) {
    const [, k] = keepersKnown().find(([id]) => locked(id));
    tellTitle(`${k.name} comes when you beat winter ${k.need}`);
    return false;
  }
  const id = l[(i + by + l.length) % l.length][0];
  choose(id);
  keep();
  showTitle();
  if (staleOf(id)) tellTitle(`${pct(staleOf(id))} less light, having kept the last vigil`);
  return true;
}
function turnWinter(by) {
  const w = save.winter + by;
  if (w < 0 || w > TOP) return false;
  if (w > topWinter()) {
    tellTitle(`${winterName(w)} opens when you win ${winterName(w - 1).toLowerCase()}`);
    return false;
  }
  save.winter = w;
  keep();
  showTitle();
  if (w <= 10) tellTitle(winterRule(w)[0]);
  return true;
}
for (const el of [cv, $('#bKeep')]) {
  let from = null,
    swiped = false;
  const way = e => {
    const x = e.clientX - from.x,
      y = e.clientY - from.y;
    return Math.abs(x) > Math.abs(y) ? [x, 0] : [0, y];
  };
  el.addEventListener('pointerdown', e => {
    if (phase !== 'title' || !e.isPrimary) return;
    swiped = false;
    from = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
  });
  el.addEventListener('pointermove', e => {
    if (from?.id !== e.pointerId || soft()) return;
    const [x, y] = way(e);
    lean.held = true;
    lean.x = clamp(x * 0.4, -SWIPE.lean, SWIPE.lean);
    lean.y = clamp(y * 0.4, -SWIPE.lean, SWIPE.lean / 3);
  });
  for (const t of ['pointerup', 'pointercancel'])
    el.addEventListener(t, e => {
      if (from?.id !== e.pointerId) return;
      const [x, y] = way(e);
      from = null;
      lean.held = false;
      if (t === 'pointercancel' || phase !== 'title' || Math.abs(x + y) < SWIPE.far) return;
      swiped = true;
      wake();
      /* as with pages: a swipe to the left brings the next one in from the right. Up is a harder winter */
      const done = x ? turnKeeper(x < 0 ? 1 : -1) : turnWinter(y < 0 ? 1 : -1);
      tone(done ? 392 : 196, 0.04, 0.3, 'triangle');
      if (done && x && !soft()) lean.x = -Math.sign(x) * SWIPE.lean * 2;
    });
  /* a mouse let go over the button also clicks it. Keys send no detail, and still open the picker */
  el.addEventListener(
    'click',
    e => {
      if (swiped && e.detail) e.stopImmediatePropagation();
    },
    true,
  );
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(),
    typing = e.target.closest?.('input,select,textarea');
  if (e.repeat) return;
  if (k === 'escape' || (k === 'p' && !typing)) {
    if (phase === 'play') pauseRun();
    else leave();
    return;
  }
  if (phase === 'fly') return hurry();
  if (phase !== 'play' || typing) return;
  const l = ORDER.split('').filter(q => G.runes.includes(q));
  if (+k >= 1 && +k <= l.length) tapRune(l[+k - 1]);
  if (k === 'backspace') {
    dropRune();
    e.preventDefault();
  }
  if (k === ' ') {
    const f = [...G.foes].filter(f => !f.dead).sort((a, b) => b.y - a.y)[0];
    if (f) castAt(f.x, f.y, 1);
    e.preventDefault();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseRun();
    au.x?.suspend?.();
  } else {
    au.x?.resume?.();
    askNewer();
  }
});
addEventListener('resize', () => {
  fit();
  if (open() === 'tree') lookT();
});

/* ---------- loop ---------- */
let last = 0;
function tick(dt) {
  if (sayT > 0 && sayT < 50) {
    sayT -= dt;
    if (sayT <= 0) hush();
  }
  if (phase === 'play') {
    /* time softens while a rune is being drawn, for a second or so */
    const more = has('slow') + (keeper().slow || 0),
      lim = (1100 + 450 * more) * (1 + pp('quick')),
      on = gateWaiting() || (pen && !keeper().rest && pen.far > 14 && performance.now() - pen.t < lim);
    G.slow = lerp(
      G.slow,
      on ? Math.max(0.15, (0.45 - 0.1 * more) * (1 - pp('quick') - (G.harmony >= 3 ? pp('lull') : 0))) : 1,
      Math.min(1, dt * (on ? 14 : 5)),
    );
    step(dt * G.slow);
    if (phase !== 'over') hud();
  } else if (phase === 'clear') {
    step(dt);
    hud();
    G.end += dt;
    if (G.end > 2.3) G.test?.solo ? finish() : G.night % 8 === 0 && !G.daily && !zen() ? victory() : openHearth();
  } else if (phase === 'dying') {
    step(dt * 0.5);
    hud();
    G.end += dt;
    if (G.end > 2.6) finish();
  } else {
    T += dt;
    if (phase === 'fly' && (FLY.t += dt) >= FLY.D) touchDown();
  }
}
function frame(n) {
  const dt = clamp((n - last) / 1000 || 0, 0, 0.034);
  last = n;
  tick(dt);
  if (open() === 'tree') townMap(dt);
  else if (open() === 'drill') drillDraw(dt);
  else if (phase !== 'pause' && !(open() && phase !== 'title' && phase !== 'hearth' && phase !== 'over')) draw(dt);
  lookDraw();
  pad();
  requestAnimationFrame(frame);
}
/*TEST*/
function start(d) {
  if (d?.cp && !save.cp) save.cp = d.cp;
  tidy();
  fit();
  setSound();
  home();
  sendMarks();
  sendEnds();
  requestAnimationFrame(frame);
}
try {
  window.claude?.hot?.snapshot?.(() => ({ cp: save.cp }));
} catch {}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
