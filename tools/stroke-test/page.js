/* ---------- the stroke test page: a practice pad, and test nights with joined strokes. Not part of the game ---------- */
{
  const NOTE = 'long-vigil-stroke-test-v1',
    READER = 2 /* goes up when the reader changes, so results never mix two of them */,
    WAYS = Object.keys(JOINS),
    nm = k => (k ? (k.length > 1 ? SPELLS[k][0] : RUNES[k].name) : 'nothing'),
    sec = ms => (ms / 1000).toFixed(1) + ' s',
    med = l => [...l].sort((a, b) => a - b)[l.length >> 1],
    line = p => p.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L');
  /* each picture has its own gradient, since one inside a hidden sheet would not paint */
  let pics = 0;
  const joinSvg = k => {
    const [a, b] = k,
      id = 'g' + ++pics,
      p = JOINS[k].pts;
    return `<svg viewBox="-1.5 -1.5 3 3" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-1" y1="0" x2="1" y2="0"><stop stop-color="${RUNES[a].c}"/><stop offset="1" stop-color="${RUNES[b].c}"/></linearGradient></defs><path d="M${line(p)}" fill="none" stroke="url(#${id})" stroke-width=".2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${p[0][0]}" cy="${p[0][1]}" r=".17" fill="#fffaf0"/></svg>`;
  };

  /* ---------- what has been drawn so far ---------- */
  /* rounds: {id, at, v, fast, tries}, where v is the reader. A try is one spell asked for one way: {want, way, ms, s: [{want, got, q, ms, p}]} */
  let rounds = [];
  try {
    rounds = JSON.parse(localStorage.getItem(NOTE)) || [];
  } catch {}
  let db = null;
  const sent = {};
  /* a stroke travels as text, x,y,ms for each point, since a list of lists cannot be stored */
  const pack = r => ({
    at: r.at,
    v: r.v || 1,
    fast: r.fast,
    screen: [innerWidth, innerHeight],
    tries: r.tries.map(t => ({ ...t, s: t.s.map(q => ({ ...q, p: q.p.map(v => v.join(',')).join(' ') })) })),
  });
  let sending = Promise.resolve();
  function store() {
    try {
      localStorage.setItem(NOTE, JSON.stringify(rounds.slice(-8)));
    } catch {}
    sending = sending.then(async () => {
      if (!db) return;
      for (const r of rounds)
        if (r.tries.length && sent[r.id] !== r.tries.length) {
          const n = r.tries.length;
          try {
            await db.doc('rounds/' + r.id).set(pack(r));
            sent[r.id] = n;
          } catch {}
        }
      tellSaved();
    });
  }
  const tellSaved = () => {
    const all = rounds.every(r => !r.tries.length || sent[r.id] === r.tries.length);
    $('#rsS').textContent =
      db && all ? 'Saved. Claude can read these results.' : 'Not saved online yet. Copy the results to send them.';
  };
  window.claude
    ?.use?.('db')
    .then(d => {
      db = d;
      if (rounds.length) store();
    })
    .catch(() => {});

  /* ---------- the pad ---------- */
  const pc = $('#pC'),
    x = pc.getContext('2d');
  let round = null,
    asks = [],
    at = 0,
    part = [],
    line0 = null,
    trail = null,
    raf = 0;
  const ask = () => asks[at];
  function startRound(fast) {
    show(null);
    $('#sT').hidden = true;
    $('#prac').hidden = false;
    round = { id: Date.now().toString(36), at: new Date().toISOString(), v: READER, fast, tries: [] };
    rounds.push(round);
    asks = mix(
      WAYS.flatMap(k => [
        { want: k, way: 'one' },
        { want: k, way: 'two' },
      ]),
    );
    at = 0;
    part = [];
    trail = line0 = null;
    const k = Math.min(3, devicePixelRatio || 1);
    pc.width = pc.clientWidth * k;
    pc.height = pc.clientHeight * k;
    x.setTransform(k, 0, 0, k, 0, 0);
    $('#pSay').className = '';
    $('#pSay').textContent = fast ? 'As fast as you would in a fight' : 'Draw below, as big as you like';
    prompt();
    cancelAnimationFrame(raf);
    paint();
  }
  function prompt() {
    const a = ask(),
      one = a.way === 'one';
    $('#pBar').style.width = (at / asks.length) * 100 + '%';
    $('#pUndo').disabled = !at && !part.length;
    $('#pWay').textContent = one ? 'In one stroke' : 'As two runes';
    $('#pName').textContent = nm(a.want);
    $('#pHow').textContent = one ? JOINS[a.want].how : `${RUNES[a.want[0]].name}, then ${RUNES[a.want[1]].name}`;
    $('#pGl').className = one ? '' : 'two';
    $('#pGl').innerHTML = one
      ? joinSvg(a.want)
      : [...a.want].map((k, i) => glyphSvg(k, i < part.length ? 'class="done"' : '')).join('');
  }
  function drawn(p) {
    const a = ask(),
      want = a.way === 'one' ? a.want : a.want[part.length],
      r = readJoined(p) || readRune(p);
    part.push({ want, got: r?.k || '', q: +(r?.q || 0).toFixed(2), ms: p[p.length - 1][2] - p[0][2], p, t0: line0.t0 });
    const ok = r?.k === want,
      s = $('#pSay');
    s.className = ok ? '' : 'bad';
    s.textContent = ok
      ? `${nm(want)}${r.q > 0.8 ? ', clean' : ''}`
      : r
        ? `Read as ${nm(r.k)}, not ${nm(want)}`
        : `Too small to read as ${nm(want)}`;
    if (r) tone(RUNES[r.k[0]].note, 0.08, 0.7, 'triangle');
    trail = { p, col: ok ? RUNES[want[0]].c : '#ffb49a', t: performance.now() };
    if (part.length === (a.way === 'one' ? 1 : 2)) {
      const last = part[part.length - 1];
      round.tries.push({ ...a, ms: last.t0 + last.ms - part[0].t0, s: part.map(({ t0, ...q }) => q) });
      part = [];
      at++;
      if (at === asks.length) return endRound();
    }
    prompt();
  }
  function endRound() {
    cancelAnimationFrame(raf);
    $('#prac').hidden = true;
    $('#sT').hidden = false;
    rounds = rounds.filter(r => r.tries.length);
    round = null;
    store();
    if (current().length) openRes();
  }
  $('#pQuit').onclick = endRound;
  $('#pUndo').onclick = () => {
    if (part.length) part.pop();
    else if (at) {
      at--;
      round.tries.pop();
    }
    trail = null;
    $('#pSay').className = '';
    $('#pSay').textContent = 'Taken back. Draw it again';
    prompt();
  };
  const spotP = e => {
    const b = pc.getBoundingClientRect();
    return [Math.round((e.clientX - b.left) * 10) / 10, Math.round((e.clientY - b.top) * 10) / 10];
  };
  pc.addEventListener('pointerdown', e => {
    if (line0 || !round) return;
    wake();
    const t0 = performance.now();
    line0 = { id: e.pointerId, t0, p: [[...spotP(e), 0]] };
    try {
      pc.setPointerCapture(e.pointerId);
    } catch {}
  });
  pc.addEventListener('pointermove', e => {
    if (line0?.id !== e.pointerId) return;
    const l = e.getCoalescedEvents?.() || [];
    for (const v of l.length ? l : [e]) {
      const p = spotP(v),
        q = line0.p[line0.p.length - 1];
      if (hyp(p[0] - q[0], p[1] - q[1]) > 1.6) line0.p.push([...p, Math.round(performance.now() - line0.t0)]);
    }
  });
  pc.addEventListener('pointerup', e => {
    if (line0?.id !== e.pointerId) return;
    /* a tap is not a stroke */
    if (line0.p.length > 4) drawn(line0.p);
    line0 = null;
  });
  pc.addEventListener('pointercancel', e => {
    if (line0?.id === e.pointerId) line0 = null;
  });
  function paint() {
    raf = requestAnimationFrame(paint);
    x.clearRect(0, 0, pc.clientWidth, pc.clientHeight);
    x.lineCap = x.lineJoin = 'round';
    const go = (p, col, a) => {
      for (const [w, q, o] of [
        [16, col, 0.22],
        [7, col, 1],
        [2.5, '#fffaf0', 0.9],
      ]) {
        x.globalAlpha = o * a;
        x.strokeStyle = q;
        x.lineWidth = w;
        x.beginPath();
        for (const v of p) x.lineTo(v[0], v[1]);
        x.stroke();
      }
    };
    if (trail) {
      const a = 1 - (performance.now() - trail.t) / 700;
      if (a > 0) go(trail.p, trail.col, a);
      else trail = null;
    }
    if (line0?.p.length > 1) go(line0.p, INK, 1);
  }

  /* ---------- results ---------- */
  const current = () => rounds.filter(r => r.v === READER);
  function sums() {
    const now = current(),
      fast = !!now[now.length - 1]?.fast,
      rs = now.filter(r => !!r.fast === fast),
      tries = rs.flatMap(r => r.tries),
      ok = t => t.s.every(q => q.got === q.want),
      of = (k, way) => tries.filter(t => t.want === k && t.way === way);
    return {
      fast,
      n: rs.length,
      rows: WAYS.map(k => {
        const one = of(k, 'one'),
          two = of(k, 'two');
        return {
          k,
          right: one.filter(ok).length,
          of: one.length,
          one: one.length ? med(one.map(t => t.ms)) : 0,
          two: two.length ? med(two.map(t => t.ms)) : 0,
        };
      }),
      join: tries.filter(t => t.way === 'one').flatMap(t => t.s),
      single: tries.filter(t => t.way === 'two').flatMap(t => t.s),
      bad: tries.flatMap(t => t.s).filter(q => q.got !== q.want),
    };
  }
  function openRes() {
    show('res');
    const none = !current().length;
    $('#rsB').hidden = $('#rCopy').hidden = $('#rsS').hidden = none;
    $('#rFast').hidden = none;
    $('#rSlow').textContent = none ? 'Practice the strokes' : 'Again, at your own pace';
    if (none) {
      $('#rsH').textContent = 'No results yet';
      $('#rsP').textContent = 'A round is 18 spells: each of the nine in one stroke, and again as two runes.';
      return;
    }
    const s = sums(),
      both = s.rows.filter(r => r.one && r.two),
      right = l => l.filter(q => q.got === q.want).length,
      top = Math.max(1, ...s.rows.flatMap(r => [r.one, r.two]));
    $('#rsH').textContent = both.length
      ? `${sec(med(both.map(r => r.one)))} in one stroke, ${sec(med(both.map(r => r.two)))} as two`
      : 'So far';
    $('#rsP').textContent =
      `Read right: ${right(s.join)} of ${s.join.length} joined strokes and ${right(s.single)} of ${s.single.length} single runes. ` +
      `From ${s.n} ${s.fast ? 'fast ' : ''}${s.n > 1 ? 'rounds' : 'round'}.`;
    const bar = v =>
      `<div class="b"><i style="width:${(v / top) * 100}%"></i><span class="num">${v ? sec(v) : ''}</span></div>`;
    $('#rT').innerHTML = s.rows
      .filter(r => r.one || r.two)
      .map(
        r =>
          `<div class="r">${joinSvg(r.k)}<div><div class="n"><b>${nm(r.k)}</b><span>${r.of ? `${r.right} of ${r.of} right` : ''}</span></div>${bar(r.one)}${bar(r.two)}</div></div>`,
      )
      .join('');
    $('#rMw').hidden = !s.bad.length;
    $('#rM').innerHTML = s.bad
      .slice(-12)
      .map(q => {
        const xs = q.p.map(v => v[0]),
          ys = q.p.map(v => v[1]),
          a = Math.min(...xs),
          b = Math.min(...ys),
          w = Math.max(...xs) - a,
          h = Math.max(...ys) - b,
          m = Math.max(w, h, 20) * 0.08;
        return `<div><svg viewBox="${a - m} ${b - m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true"><path d="M${line(q.p.map(v => v.slice(0, 2)))}" fill="none" stroke="#ffb49a" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg>${nm(q.want)}, read as ${nm(q.got)}</div>`;
      })
      .join('');
    tellSaved();
  }
  $('#rCopy').onclick = async () => {
    const s = sums();
    const t =
      `Stroke test, ${s.n} ${s.fast ? 'fast' : 'own pace'} round(s)\n` +
      s.rows.map(r => `${nm(r.k)}: ${r.right}/${r.of} right, one ${sec(r.one)}, two ${sec(r.two)}`).join('\n') +
      '\nMisread: ' +
      (s.bad.map(q => `${nm(q.want)} as ${nm(q.got)}`).join(', ') || 'none');
    try {
      await navigator.clipboard.writeText(t);
      $('#rsS').textContent = 'Copied.';
    } catch {
      $('#rsS').textContent = 'This browser would not copy them.';
    }
  };

  /* ---------- getting around ---------- */
  document.title = 'Stroke test';
  $('#title').style.display = 'none';
  for (const s of ['nine', 'nights', 'res']) {
    SHEETS.push(s);
    const b = $('#pause .shut').cloneNode(true);
    b.onclick = leave;
    $('#' + s + ' .sheet').prepend(b);
  }
  $('#nSoft').textContent = pct(1 - TUNE.joined);
  $('#nL').innerHTML = WAYS.map(
    k => `<div>${joinSvg(k)}<b>${nm(k)}</b>${RUNES[k[0]].name} + ${RUNES[k[1]].name}<br>${JOINS[k].how}</div>`,
  ).join('');
  $('#sPrac').onclick = $('#rSlow').onclick = () => startRound(false);
  $('#rFast').onclick = () => startRound(true);
  $('#sRes').onclick = openRes;
  go('#sNine', null, 'nine');
  go('#sPlay', null, 'nights');
  go('#rPlay', null, 'nights');
  $('#gMore').onclick = () => $('#bLab').onclick();
  $('#nights').addEventListener('click', e => {
    const n = +e.target.closest('[data-n]')?.dataset.n;
    if (n)
      begin(
        null,
        {
          keeper: 'hazel',
          winter: 1,
          night: n,
          runes: 'all',
          chain: 0,
          foe: '',
          path: 'moor',
          boss: '',
          mark: '',
          safe: true,
          town: false,
          nums: false,
        },
        false,
      );
  });
  /* the strokes at hand while paused */
  const b = document.createElement('button');
  b.className = 'pill tonal';
  b.id = 'pNine';
  b.textContent = 'The nine strokes';
  $('#bBook2').before(b);
  go('#pNine', null, 'nine');
  /* the page's own front stands in for the game's title */
  new MutationObserver(() => {
    $('#sT').hidden = $('#title').hidden;
  }).observe($('#title'), { attributes: true, attributeFilter: ['hidden'] });
}
