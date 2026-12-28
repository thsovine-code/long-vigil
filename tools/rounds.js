const P = require('./harness.js');

/* The chance to win a winter begun fresh, against the chance to come through that same winter as a round of endless.
   node tools/rounds.js 60 ace:hazel:33 3 4 5
   Try other numbers with ROUND='{"from":4.8,"step":0.6,"more":1.4}' in front */
const n = +process.argv[2],
  [who, kee, pts] = process.argv[3].split(':');
if (process.env.ROUND) Object.assign(V.TUNE.round, JSON.parse(process.env.ROUND));
const go = (w, max) => {
  const r = [];
  for (let i = 0; i < n; i++)
    r.push(BOT({ ...P[who], winter: w, keeper: kee, max: 3000, pts: +pts, rims: [], until: +process.env.UNTIL || 24 }));
  return r;
};
const pc = (a, b) => (b ? Math.round((a / b) * 100) + '% of ' + b : '-');
const res = {};
for (const w of process.argv.slice(4).map(Number)) {
  const r = (res[w] = go(w)),
    k = x => r.filter(q => q.n >= x).length;
  console.log(
    `w${w} ${process.argv[3]}: fresh win ${pc(k(8), n)} | round 2 (winter ${w + 1}) ${pc(k(16), k(8))} | round 3 ${pc(k(24), k(16))} | light ${r.map(q => q.light).sort((a, b) => a - b)[n >> 1]} minutes ${r.map(q => q.min).sort((a, b) => a - b)[n >> 1]}`,
  );
}
