window.BOT = o => {
  const V = window.V,
    R = Math.random;
  V.save.seen.lesson = V.save.seen.trae = 1;
  /* made+EFO+EE+O is the player's own mage, with those runes and those spells varied */
  const [id, runes, ...slots] = (o.keeper || 'hazel').split('+');
  V.save.keeper = id;
  if (runes) V.save.made = { name: '', runes, slots: slots.map(V.keyOf), t: 1 };
  /* nothing carries over from the vigil before, not even one cut short */
  V.save.cp = null;
  V.save.winter = o.winter ?? 1;
  /* beat: the highest winter won, which decides what has opened */
  V.save.beat = o.beat ?? 19;
  V.save.seen.all = 0;
  V.save.total = o.pts ? V.pointAt(o.pts) + 1 : 0;
  V.save.builds = null;
  V.tidy();
  if (o.pts) V.save.builds[0] = { r: BUILD(o.pts, o.rims || [], o.like), kit: o.kit || null };
  V.save.asks = { ...o.asks };
  if (o.keep) SETTLE(o.keep, o.only);
  V.save.relic = o.relic || '';
  /* relics: the level every relic is at already, for a player who has won many */
  V.save.relics = Object.fromEntries(Object.keys(V.RELICS).map(k => [k, o.relics || 0]));
  if (o.relic) V.save.relics[o.relic] = o.relicLv || o.relics || 1;
  if (o.book === 0) V.save.book = {};
  V.begin();
  const G = () => V.G,
    who = V.KEEPERS[V.G.keeper];
  /* adds a rune the way this keeper does. A tap is quicker than a stroke, but time does not slow for it */
  const put = (k, q, from) => {
    busy = o.draw * (0.8 + R() * 0.5) * (who.rest ? 0.6 : 1);
    if (who.rest) {
      busy = Math.max(busy, who.rest);
      return V.tapRune(k);
    }
    drawing = 0.45;
    if (R() > o.err || !from) V.addRune(k, q, from);
  };
  let real = 0,
    busy = 0.8,
    plan = null,
    drawing = 0;
  const dt = 1 / 30,
    log = [];
  let f0 = 0,
    cnt = {};
  window.Z = 0;
  /* against a foe with no mark: the rune in hand that its kind minds most */
  const fair = f => G().runes.filter(r => !f.shy?.includes(r));
  const bites = f => fair(f).reduce((a, b) => (V.bodyMul(f.type, b) > V.bodyMul(f.type, a) ? b : a));
  const think = () => {
    const g = G(),
      foes = g.foes.filter(
        f =>
          !f.dead &&
          f.born > 0.4 &&
          /* one on its way to a snare is left to it */
          !(who.traps && g.snares.some(s => s.meant === f && f.y < s.y + 10)) &&
          !(f.type === 'wraith' && f.fade > 0.5) &&
          (!f.shut || f.lit) &&
          !(
            f.deep &&
            !(
              g.runes.includes('S') ||
              g.runes.includes('M') ||
              (V.digs('GGZ') && g.runes.includes('G') && g.runes.includes('Z') && g.cap > 2)
            )
          ) &&
          !(g.path === 'fog' && f.y < V.H * 0.42),
      );
    const ordered = o.spam && V.ORDERED?.[o.spam];
    if (!foes.length) {
      if (ordered) return null; /* a rune in hand early would spoil the order */
      // idle: preload
      if (g.chain.length < Math.min(2, g.cap) && R() < 0.5) return { add: g.runes[(R() * g.runes.length) | 0] };
      return null;
    }
    if (o.spam === 'tap')
      return { t: foes.filter(f => !f.seal.length && !f.shut).sort((a, b) => b.y - a.y)[0], tap: 1 };
    if (
      o.spam &&
      !(g.inHand && !g.chain.length) &&
      R() < (o.lean || 1) &&
      [...o.spam].every(c => g.runes.includes(c))
    ) {
      let b = foes[0],
        bn = -1;
      for (const f of foes) {
        const n = foes.filter(q => Math.hypot(q.x - f.x, q.y - f.y) < 85).length + (f.y / V.H) * 2;
        if (n > bn) {
          bn = n;
          b = f;
        }
      }
      return { t: b, need: [...o.spam].slice(0, g.cap), spam: 1 };
    }
    /* a rune in hand goes at the nearest foe it can touch before another is drawn */
    if (g.inHand && !g.chain.length) {
      const l = foes.filter(f => !f.shut && (!f.seal.length || !V.lacks(g.inHand.r, f.seal))).sort((a, b) => b.y - a.y);
      if (l.length) return { t: l[0], hand: 1 };
    }
    const boss = foes.find(f => f.boss),
      t =
        foes
          .filter(f => (f.type !== 'mote' && f.type !== 'boulder') || f.y > V.H * 0.55)
          .sort((a, b) => b.y + b.v * 2.5 + (b.type === 'elder' ? 40 : 0) - (a.y + a.v * 2.5))[0] || foes[0];
    /* the nearest threat gets a spark in place of a spell when a whole one will finish it, if no rune is waiting.
       With a Sign painter in town, every spell is worth a spark first */
    if (
      !V.ownRunes().length &&
      !t.seal.length &&
      V.T - g.sparkT >= V.sparkGather() &&
      ((V.pk.touch && !(t.touch < 0)) || t.hp <= V.TUNE.spark.harm * V.sparkMight() * V.hpAt(V.dread(g.night)))
    )
      return { t, tap: 1 };
    if (t.deep)
      return { t, need: g.runes.includes('S') ? ['S'] : g.runes.includes('M') ? ['M'] : ['G', 'G', 'Z'], only: 1 };
    if (t.pure && t.seal.length) return { t, need: [...t.seal], only: 1 };
    let need = t.seal.length ? [...t.seal] : [t.weak || bites(t)];
    const rush = t.y > V.H * 0.62;
    const max = Math.min(g.cap, rush ? Math.max(need.length, 1) : o.len || 3);
    if (boss && t !== boss && !rush) {
      const n = boss.seal.length ? boss.seal : boss.weak ? [boss.weak] : [];
      for (const c of n) if (need.length < max && !need.includes(c)) need.push(c);
    }
    for (const f of foes.filter(f => f !== t && Math.hypot(f.x - t.x, f.y - t.y) < 75).sort((a, b) => b.y - a.y))
      for (const c of f.seal.length ? f.seal : f.weak ? [f.weak] : [])
        if (need.length < max && !need.includes(c) && !t.shy?.includes(c)) need.push(c);
    /* a rune the foe wears crossed is left out. Plant and Metal do not go in to fill a spell up, as they add little harm */
    const plain = fair(t).filter(r => !'PI'.includes(r)),
      use = plain.length ? plain : fair(t),
      calm = t.y < V.H * 0.5 && !t.seal.length;
    /* with time to spare, a construct goes up in the way of a walker, or brambles do */
    if (calm && !t.weak && g.cap > 1 && R() < 0.35) {
      const has = r => g.runes.includes(r),
        with1 = use.filter(r => 'EFSGZ'.includes(r));
      if (has('I') && g.works?.length < 2 && with1.length) {
        const r = with1[(R() * with1.length) | 0];
        return {
          t,
          need: g.cap > 2 && R() < 0.5 && V.ORDERED[r + 'I' + r] ? [r, 'I', r] : [r, 'I'],
          spam: 1,
          build: 1,
        };
      }
      if (has('P') && !t.air && !g.zones.some(z => z.k === 'thicket'))
        return { t, need: ['P', 'P'], spam: 1, build: 1 };
    }
    while (need.length < max && (need.length < 2 || R() < 0.55))
      need.push(R() < 0.5 && !'PI'.includes(need[0]) ? need[0] : use[(R() * use.length) | 0]);
    return { t, need: need.slice(0, g.cap) };
  };
  /* where Wren lays a snare for a foe: a little down its way, or right on it when it is close to the wall, stands still, or every snare is out. o.lay of top never plans ahead */
  const ahead = f => {
    const v = f.stun > 0 || f.boss ? 0 : f.v * (1 - 0.6 * f.chill) * (f.lag > 0 ? 0.35 : 1);
    return o.lay === 'top' || f.y > V.H * 0.62 ? 0 : Math.min(v * 3, V.H * 0.68 - f.y);
  };
  const meant = [];
  let steps = 0;
  let hs = 0;
  while (V.phase !== 'over' && real < o.max && steps++ < 4e5) {
    real += dt;
    const g = G();
    if (V.phase === 'hearth') {
      if (++hs > 90) {
        console.log(
          'STALL hearth',
          JSON.stringify([
            V.offers,
            V.picks,
            g.gifts,
            g.runes.length,
            g.night,
            document.querySelector('#bGo').disabled,
          ]),
        );
        break;
      }
      log.push([g.night, Math.round(g.flame), Math.round(g.light), +g.harmony.toFixed(1)]);
      const os = V.offers,
        want = os
          .map((x, i) => [x.t === 'master' ? 5 + R() * 3 : x.t === 'gift' ? 4 + R() * 4 : 5 + R() * 2, i])
          .sort((a, b) => b[0] - a[0])
          .slice(0, V.picks)
          .map(q => q[1]);
      V.chosen = want;
      if (V.learns.length) V.learned = 0;
      if (g.trophy?.pick) {
        const l = V.versions(g.trophy.of);
        g.trophy.pick = l.find(k => k === o.relic) || l[(R() * l.length) | 0];
      }
      V.hearth();
      const ws = g.offers.ways;
      g.next =
        g.flame < g.max * 0.45 && ws.includes('glade') ? 'glade' : R() < 0.4 ? 'moor' : ws[(R() * ws.length) | 0];
      const p = g.next;
      cnt[p] = (cnt[p] || 0) + 1;
      document.querySelector('#bGo').click();
      plan = null;
      busy = 1.2;
      continue;
    }
    if (V.phase === 'won') {
      if (o.until && g.night >= o.until) break;
      document.querySelector('#bEnd').click();
      plan = null;
      continue;
    }
    if (V.phase !== 'play') {
      V.tick(dt);
      continue;
    }
    if (g.clock > 200 && !window.Z) {
      window.Z = 1;
      console.log(
        'LONG',
        JSON.stringify({
          n: g.night,
          clock: g.clock | 0,
          cap: g.cap,
          runes: g.runes.join(''),
          chain: V.chainKey(),
          path: g.path,
          plan: plan && plan.need,
          foes: g.foes.map(f => [
            f.type,
            f.x | 0,
            f.y | 0,
            +f.hp.toFixed(1),
            f.weak,
            f.seal.join(''),
            +f.stun.toFixed(1),
            f.age | 0,
            f.dead,
            +f.fade.toFixed(1),
          ]),
        }),
      );
    }
    drawing = Math.max(0, drawing - dt);
    busy -= dt;
    /* a gate leads as far up the field as it can. The beat is what the second tap takes */
    const gate = V.gateWaiting();
    if (gate && gate.t > o.pause - V.TUNE.gate.wait) V.leadGate(gate, gate.x, 0);
    if (busy <= 0) {
      if (
        !plan ||
        (plan.t && plan.t.dead) ||
        (plan.t && !plan.spam && plan.t.seal.length && V.lacks(plan.need.join(''), plan.t.seal))
      )
        plan = think();
      if (!plan) busy = 0.3;
      else if (plan.add) {
        put(plan.add, 0.7 + R() * 0.3, who.strict ? { cx: 0, cy: 0, s: 1, p: [], g: [] } : null);
        plan = null;
      } else if (plan.hand) {
        V.throwAt(plan.t.x + (R() - 0.5) * 24, plan.t.y + (R() - 0.5) * 24);
        busy = Math.max(V.TUNE.hold.gap, 0.5 * o.pause * (0.7 + R() * 0.6));
        plan = null;
      } else if (plan.tap) {
        if (plan.t) V.sparkAt(plan.t.x, plan.t.y);
        /* nothing but sparks: one each time it has gathered */
        busy = o.spam === 'tap' ? V.sparkGather() : 0.5 * o.pause * (0.7 + R() * 0.6);
        plan = null;
      } else {
        const h = V.ownRunes().length ? [...V.chainKey()] : [],
          miss = [];
        for (const c of plan.need) {
          const i = h.indexOf(c);
          if (i < 0) miss.push(c);
          else h.splice(i, 1);
        }
        if (
          plan.spam &&
          (plan.build || V.ORDERED[o.spam]) &&
          !(plan.build ? plan.need.join('') : o.spam).startsWith(g.chain.map(r => r.k).join(''))
        ) {
          busy = 0.22;
          V.dropRune();
        } else if (plan.only && h.length && plan.t.pure) {
          busy = 0.22;
          V.dropRune();
        } else if ((miss.length && g.chain.length < g.cap) || (miss.length && plan.t.seal.length && !plan.spam)) {
          put(miss[0], 0.6 + R() * 0.42, { cx: 0, cy: 0, s: 1, p: [], g: [] });
        } else {
          /* past a Doorkeeper's door, if the finger lands well */
          const over = plan.t.type === 'door' ? plan.t.r * 0.9 : 0;
          const lead = who.traps && g.snares.length < V.TUNE.snare.most ? ahead(plan.t) : 0;
          V.castAt(plan.t.x + (R() - 0.5) * 24, plan.t.y - over + lead + (R() - 0.5) * 24);
          if (lead) meant.push(plan.t);
          busy = o.pause * (0.7 + R() * 0.6);
          plan = null;
        }
      }
    }
    V.step(dt * (drawing > 0 ? 0.55 : 1));
    for (const s of who.traps ? g.snares : []) s.meant ||= meant.shift();
  }
  const g = G();
  const r = {
    n: g.night - (V.phase === 'won' ? 0 : 1),
    light: Math.round(g.light),
    min: +(real / 60).toFixed(1),
    casts: g.casts,
    seals: g.seals,
    hurt: g.hurt,
    log,
    found: g.found.length,
  };
  V.home();
  return r;
};

/* spend points: straight to the end caps wanted, then the cheapest useful ranks around them */
window.BUILD = (pts, rims, like) => {
  const V = window.V,
    m = {};
  let left = pts;
  const cost = (id, k) => V.rankCost(id, k);
  for (const r of rims) {
    const w = V.pathTo(r, m).filter(n => !m[n]),
      c = w.reduce((n, q) => n + cost(q, 1), 0);
    if (c <= left) {
      for (const q of w) m[q] = 1;
      left -= c;
    }
  }
  for (let g = 0; g < 600; g++) {
    let best = null,
      bs = 0;
    for (const id in V.NODE) {
      const n = V.NODE[id];
      if (id === 'twin' || n.kit !== undefined || (m[id] || 0) >= n.max || (n.tier === 4 && !m[id])) continue;
      if (!m[id] && n.tier && !n.to.some(t => m[t] && V.NODE[t].tier !== 4)) continue;
      const c = cost(id, (m[id] || 0) + 1);
      if (c > left) continue;
      const s =
        ((((like || '').includes(n.b) ? 3 : 1) * (m[id] ? 1.4 : 1) * (n.tier === 4 ? 3 : 1)) / c) *
        (0.8 + Math.random() * 0.4);
      if (s > bs) {
        bs = s;
        best = id;
      }
    }
    if (!best) break;
    left -= cost(best, (m[best] || 0) + 1);
    m[best] = (m[best] || 0) + 1;
  }
  return m;
};
/* every request met up to a level, and the few keepsakes a town has room for where they add the most. only: just these, by request.
   Settlers that a cheaper level saves go to further levels */
window.SETTLE = (level, only) => {
  const V = window.V;
  let b = V.save.builds[0];
  b.by = {};
  for (const id in V.ASKS) {
    let n = 0;
    for (let k = 1; k <= level; k++) n += V.askNeed(id, k);
    V.save.asks[id] = n;
  }
  const worth = q =>
    Object.entries(V.aids(q)).reduce((n, [id, a]) => n + a * V.rankCost(id, 1) * q.r[id], 0) +
    Object.keys(q.by).filter(at => !['one', 'near', 'kind'].includes(V.ASKS[q.by[at]].aid)).length * 0.4;
  while (Object.keys(b.by).length < V.TUNE.aid.out) {
    let best = null,
      most = worth(b);
    for (const id of only || Object.keys(V.ASKS)) {
      if (Object.values(b.by).includes(id)) continue;
      for (const at in b.r) {
        if (b.by[at] || !V.fitsAt(id, at, b.r)) continue;
        const c = V.moved(b, at, id);
        if (worth(c) > most) {
          most = worth(c);
          best = c;
        }
      }
    }
    if (!best) break;
    b = best;
  }
  for (let go = 1; go;) {
    go = 0;
    for (const id in b.r)
      if (b.r[id] < V.maxOf(id, b) && V.costNext(id, b) <= V.purse(b)) {
        b.r[id]++;
        go = 1;
      }
  }
  V.save.builds[0] = b;
};
