/* ---------- practice: one stroke at a time, with nothing to lose. It reads a stroke just as a vigil does ---------- */
const DRILL = {
  keep: 10 /* strokes remembered for each rune or joined pair */,
  near: 0.32 /* the shape's size, by the pad's shorter side */,
};
/* k: the rune or joined pair asked for. boss: the list of bosses is open instead. mix: ask for another after each. pen: the stroke being drawn. last: the one before, over the shape it was meant to be */
const drill = { k: 'E', boss: false, mix: false, t: 0, pen: null, last: null };
const drP = $('#drP'),
  drC = drP.getContext('2d');
/* what can be asked for beside k: the other runes, or the other joined pairs */
const drillSet = () => (JOINS[drill.k] ? Object.keys(JOINS) : [...ORDER]);
const drilled = k => (Array.isArray(save.drill?.[k]) ? save.drill[k] : []),
  average = l => Math.round(l.reduce((s, v) => s + v, 0) / l.length);
function openDrill() {
  drill.pen = drill.last = null;
  drill.t = 0;
  /* a vigil on pause can't make way for a boss */
  if (phase !== 'title') drill.boss = false;
  drillRow();
  drillAsk();
}
function drillRow() {
  const two = !!JOINS[drill.k],
    foe = drill.boss;
  $('#drN').textContent = foe
    ? 'The boss comes at once, and the wall can\u2019t fall. Nothing is saved.'
    : `Draw as slowly as you like. A stroke of ${TUNE.cleanAt * 100}% or better is clean, and hits harder in a vigil.`;
  $('#drK').hidden = $('#drP').hidden = $('#drT').hidden = foe;
  $('#drB').hidden = !foe;
  if (foe) $('#drB').innerHTML = bossList();
  $('#drS').innerHTML = [
    ['E', 'One rune', !foe && !two],
    ['EE', 'Two in one stroke', !foe && two],
    ...(phase === 'title' ? [['boss', 'Bosses', foe]] : []),
  ]
    .map(([k, s, on]) => `<button data-k="${k}" class="${on ? 'sel' : ''}">${s}</button>`)
    .join('');
  $('#drK').className = two ? 'two' : '';
  $('#drK').innerHTML =
    drillSet()
      .map(k => {
        const l = drilled(k);
        return `<button data-k="${k}" class="${!drill.mix && drill.k === k ? 'sel' : ''}" aria-label="${formOf(k).name}${l.length ? `, ${average(l)}%` : ''}">${glyphSvg(k)}<span class="num">${l.length ? average(l) + '%' : ''}</span></button>`;
      })
      .join('') + `<button data-k="mix" class="${drill.mix ? 'sel' : ''}">Mixed</button>`;
}
const shapeOf = k => `${formOf(k).name}, ${formOf(k).how}`;
function drillAsk() {
  const l = drilled(drill.k);
  $('#drT').innerHTML =
    `<b>${shapeOf(drill.k)}</b>` +
    (drill.mix
      ? 'A different one each time, with no light to follow.'
      : l.length
        ? `Your last ${l.length === 1 ? 'stroke' : l.length + ' strokes'}: ${average(l)}%, ${l.filter(v => v >= TUNE.cleanAt * 100).length} clean.`
        : 'Follow the light, in either direction and at any size.');
}
function drillLift() {
  const p = drill.pen.p,
    r = readStroke(p, ORDER),
    k = drill.k,
    form = formOf(k);
  drill.pen = null;
  scratch(false);
  if (!r) return;
  const hit = r.k === k,
    clean = hit && r.q > TUNE.cleanAt,
    /* rounded down, so a stroke just short of clean never shows as clean */
    n = hit ? Math.floor(r.q * 100) : 0;
  save.drill = { ...save.drill, [k]: [...drilled(k), n].slice(-DRILL.keep) };
  keep();
  const even = resample(p, 40),
    xs = even.map(q => q[0]),
    ys = even.map(q => q[1]),
    g = matchWay(even, k);
  drill.last = {
    p,
    k,
    hit,
    g,
    x: (Math.max(...xs) + Math.min(...xs)) / 2,
    y: (Math.max(...ys) + Math.min(...ys)) / 2,
    s:
      Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) /
      2 /
      Math.max(...g.flat().map(Math.abs)),
  };
  if (hit) for (const x of k) runeNote(x, clean);
  else tone(196, 0.03, 0.25, 'triangle');
  const said = hit
    ? `<b class="${clean ? 'clean' : ''}">${form.name} ${n}%${clean ? ', clean' : ''}</b>${clean ? '' : form.fix[r.why]}`
    : `<b>That reads as ${formOf(r.k).name}</b>${formOf(r.k).name} is ${formOf(r.k).how}. ${form.name} is ${form.how}.`;
  if (drill.mix && hit) drill.k = pick(drillSet().filter(q => q !== k));
  $('#drT').innerHTML = said + (drill.mix && hit ? ` Next: ${shapeOf(drill.k)}.` : '');
  drillRow();
}
$('#drS').onclick = $('#drK').onclick = e => {
  const k = e.target.closest('[data-k]')?.dataset.k;
  if (!k) return;
  drill.boss = k === 'boss';
  if (drill.boss) return drillRow();
  drill.mix = k === 'mix';
  drill.k = drill.mix ? pick(drillSet()) : k;
  drill.last = null;
  drill.t = 0;
  drillRow();
  drillAsk();
};
const drillSpot = e => {
  const b = drP.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top];
};
drP.addEventListener('pointerdown', e => {
  if (!e.isPrimary) return;
  wake();
  drill.last = null;
  drill.pen = { id: e.pointerId, p: [drillSpot(e)] };
  try {
    drP.setPointerCapture(e.pointerId);
  } catch {}
  scratch(true);
});
drP.addEventListener('pointermove', e => {
  if (drill.pen?.id === e.pointerId) follow(drill.pen.p, e, drillSpot);
});
drP.addEventListener('pointerup', e => {
  if (drill.pen?.id === e.pointerId) drillLift();
});
drP.addEventListener('pointercancel', e => {
  if (drill.pen?.id !== e.pointerId) return;
  drill.pen = null;
  scratch(false);
});
function drillLine(p, col, w, a) {
  c.globalAlpha = a;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke(softLine(p));
}
function drillDraw(dt) {
  const w = drP.clientWidth,
    h = drP.clientHeight,
    d = Math.min(devicePixelRatio || 1, 2);
  if (drP.width !== Math.round(w * d) || drP.height !== Math.round(h * d)) {
    drP.width = Math.round(w * d);
    drP.height = Math.round(h * d);
  }
  drill.t += dt;
  const was = c,
    q = drill.last;
  c = drC;
  c.setTransform(d, 0, 0, d, 0, 0);
  c.clearRect(0, 0, w, h);
  c.lineCap = c.lineJoin = 'round';
  if (drill.pen) drillLine(drill.pen.p, INK, 7, 1);
  else if (q) {
    /* the shape as it should be, wide and faint, under the stroke as it was */
    drillLine(
      q.g.map(([x, y]) => [q.x + x * q.s, q.y + y * q.s]),
      RUNES[q.k.at(-1)].c,
      16,
      0.35,
    );
    drillLine(q.p, q.hit ? RUNES[q.k[0]].c : INK, 5, 1);
  } else if (!drill.mix) showHow(drill.k, calm ? 1 : drill.t, w / 2, h / 2, Math.min(w, h) * DRILL.near);
  c.globalAlpha = 1;
  c = was;
}

/* ---------- practice against a boss: a test vigil with the boss alone, met as this player would meet it ---------- */
function bossList() {
  const all = Object.keys(FOES).filter(k => FOES[k].boss === 1),
    known = all.filter(met),
    left = all.length - known.length;
  return (
    known
      .map(
        k =>
          `<button class="card" data-boss="${k}"><img src="${foePic(k)}" alt=""><div><b>${FOES[k].name}</b><span>${FOES[k].hint}.</span></div></button>`,
      )
      .join('') +
    `<p class="tiny">${known.length ? `You fight as ${KEEPERS[save.keeper].name} in ${winterName(save.winter).toLowerCase()}, with your town and a chance set of gifts. ` : ''}${left ? `${known.length ? `${left} more can be practiced` : 'Bosses can be practiced here'} once you have met them in a vigil.${known.length ? '' : ' The first comes on night 4.'}` : ''}</p>`
  );
}
$('#drB').onclick = e => {
  const k = e.target.closest('[data-boss]')?.dataset.boss;
  if (!k) return;
  begin(null, {
    solo: true,
    boss: k,
    keeper: save.keeper,
    winter: save.winter,
    night: k === 'stag' ? 4 : 8 /* the first night it can come on */,
    path: 'moor',
    town: true,
    safe: true,
  });
};
/* the end screen after a bout, won or stopped by hand */
function boutOver(stat) {
  const f = FOES[G.test.boss],
    won = phase === 'clear';
  phase = 'over';
  $('#oH').textContent = won ? `${f.name} is gone` : 'Practice is over';
  $('#oD').innerHTML = `${fmt(Math.max(0, G.clock - TUNE.bout))}<small>seconds</small>`;
  stat([
    [G.blows.length, G.blows.length === 1 ? 'blow to the wall' : 'blows to the wall'],
    [G.casts, 'spells cast'],
    [G.seals, 'seals broken'],
    [G.drawn ? Math.round((G.clean / G.drawn) * 100) + '%' : '0%', 'clean runes'],
  ]);
  $('#oW').innerHTML =
    `<p class="tiny" style="padding-top:12px">${f.hint}.</p>` +
    (G.blows.length ? '<h3>What reached the wall</h3>' + whyRows() : '');
  $('#oT').innerHTML = $('#oK').innerHTML = $('#oN').innerHTML = '';
  show('over');
}
