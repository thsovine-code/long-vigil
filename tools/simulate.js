/* Plays many vigils with a simulated player, to see how a change moves the difficulty.
   node tools/simulate.js 40 mid:1:hazel:25 ace:5:sorrel:33
   Each player is skill:winter:keeper:settlers:landmarks:districts:spell:lean:keep:relics. Skill is new, mid, ace or god. Naming a spell makes it cast little else,
   or only that share of the time if lean is given, such as 0.5. keep is the level of every keepsake, the best few set beside buildings.
   relics are the bosses whose relics are worn, and their level, such as stag+bell+mask+2. A spell of tap plays with sparks alone, and draws nothing */
const P = require('./harness.js');
const n = +process.argv[2];
for (const t of process.argv.slice(3)) {
  const [who, win, kee, pts, rims, like, spam, lean, keep, relics] = t.split(':');
  const rs = [];
  for (let i = 0; i < n; i++)
    rs.push(
      BOT({
        ...P[who],
        winter: +win,
        keeper: kee || 'hazel',
        max: 3000,
        pts: +pts || 0,
        rims: rims ? rims.split('+') : [],
        like,
        spam,
        lean: +lean,
        keep: +keep,
        relics: relics?.split('+').filter(isNaN),
        relicLv: +relics?.split('+').pop() || 1,
      }),
    );
  const med = (l, q = 0.5) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, (l.length * q) | 0)],
    H = {};
  let tot = 0;
  for (const r of rs)
    for (const k in r.hurt) {
      H[k] = (H[k] || 0) + r.hurt[k];
      tot += r.hurt[k];
    }
  const fl = {};
  for (const r of rs) for (const q of r.log) (fl[q[0]] ||= []).push(q[1]);
  const ns = rs.map(r => r.n);
  const beat = ((rs.filter(r => r.n >= 8).length / n) * 100) | 0;
  console.log(
    `${who} w${win} ${kee || 'hazel'} ${pts || 0}p ${rims || ''} ${spam || ''}: nights ${med(ns, 0)}..${med(ns, 0.25)}.. ${med(ns)} ..${med(ns, 0.75)}..${med(ns, 0.99)}  past-8 ${beat}%  light ${med(rs.map(r => r.light))}  min ${med(rs.map(r => r.min))} max ${med(
      rs.map(r => r.min),
      0.999,
    )}  casts ${med(rs.map(r => r.casts))}`,
  );
  console.log(
    '   hurt',
    Object.entries(H)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([k, v]) => k + ' ' + (((v / tot) * 100) | 0) + '%')
      .join(' '),
    '| flame',
    Object.entries(fl)
      .slice(0, 12)
      .map(([k, l]) => k + ':' + Math.round(l.reduce((a, b) => a + b, 0) / l.length))
      .join(' '),
  );
}
