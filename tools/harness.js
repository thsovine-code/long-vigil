/* Stands in for a browser, so the game can run in node with nothing drawn. Sets the globals V, the game's insides, and BOT, the simulated player.
   Gives back how each skill of player draws, pauses, errs, and how long a chain it likes */
const fs = require('fs');
const noop = () => {};
const ctx = new Proxy(
  {},
  {
    get: (t, k) =>
      k in t
        ? t[k]
        : k === 'measureText'
          ? () => ({ width: 50 })
          : k === 'createRadialGradient' || k === 'createLinearGradient'
            ? () => ({ addColorStop: noop })
            : k === 'getTransform'
              ? () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 })
              : k === 'getImageData'
                ? () => ({ data: [] })
                : noop,
    set: (t, k, v) => {
      t[k] = v;
      return true;
    },
  },
);
const els = {};
function el() {
  const e = {
    style: { setProperty: noop },
    classList: { add: noop, remove: noop, toggle: noop },
    children: [{}, {}],
    dataset: {},
    append: noop,
    prepend: noop,
    before: noop,
    after: noop,
    setAttribute: noop,
    addEventListener: noop,
    focus: noop,
    getContext: () => ctx,
    toDataURL: () => '',
    getBoundingClientRect: () => ({ top: 500, left: 0, width: 390 }),
    setPointerCapture: noop,
    hidden: true,
    disabled: false,
    click() {
      this.onclick();
    },
    textContent: '',
    innerHTML: '',
    clientHeight: 760,
  };
  return e;
}
global.window = global;
global.document = {
  querySelector: s => (els[s] ||= el()),
  querySelectorAll: () => [],
  createElement: el,
  documentElement: el(),
  addEventListener: noop,
  hidden: false,
};
global.location = { protocol: 'file:' };
global.matchMedia = () => ({ matches: false });
global.localStorage = { getItem: () => null, setItem: noop };
global.addEventListener = noop;
global.requestAnimationFrame = noop;
global.innerWidth = 390;
global.innerHeight = 760;
global.devicePixelRatio = 1;
global.Path2D = class {
  rect() {}
  addPath() {}
  moveTo() {}
  quadraticCurveTo() {}
  arc() {}
  ellipse() {}
};
const src = fs.readFileSync(process.env.SRC || __dirname + '/../test.html', 'utf8');
const js = src.slice(src.lastIndexOf('<script>') + 8, src.lastIndexOf('</script>'));
new Function(js)();
new Function(fs.readFileSync(__dirname + '/bot.js', 'utf8'))();
const P = {
  new: { draw: 1, pause: 0.75, err: 0.09, len: 2 },
  mid: { draw: 0.75, pause: 0.5, err: 0.05, len: 3 },
  ace: { draw: 0.52, pause: 0.32, err: 0.02, len: 3 },
  god: { draw: 0.42, pause: 0.25, err: 0.01, len: 4 },
};
module.exports = P;
