/* ---------- on the home screen, playing offline, and keeping progress safe ---------- */
/* when a finished vigil suggests a backup: after this many kept vigils, at most once in this many days, and only once light has grown this much since the last backup */
const SAFE = { vigils: 2, days: 7, grown: 1.25 };
/* the claude.ai copy keeps progress with the account and cannot be installed, so none of this shows there */
const onSite = !window.claude && location.protocol.startsWith('http'),
  installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let offer = null; /* the browser's own install prompt, where it has one */
const canAdd = () => onSite && !installed;
const hasSave = () => save.total > 0 || save.runs.length > 0;
const backedUp = () => {
  save.backed = { at: Date.now(), total: save.total };
  keep();
};
/* an iPhone gives the home screen its own empty save, so a first opening there points to the progress left in the browser */
const movedIn = () => onSite && installed && !hasSave() && !save.cp;
function showFetch() {
  $('#best').innerHTML = '<button class="text" id="bFetch">Played before? Bring in your progress</button>';
  $('#bFetch').onclick = toMove;
}
function toMove() {
  wake();
  openMove();
  show('move', open() || undefined);
}
/* the note under a finished vigil, or nothing when it is not time for one */
function safeNote() {
  const rested = Date.now() - Math.max(save.nudged || 0, save.backed?.at || 0) > SAFE.days * 864e5,
    grown = save.total > (save.backed?.total || 0) * SAFE.grown;
  if (!onSite || save.runs.length < SAFE.vigils || !rested || !grown) return '';
  save.nudged = Date.now();
  keep();
  const add = canAdd() && (offer || apple);
  return (
    '<div class="note"><b>Keep your progress safe</b>' +
    (installed
      ? 'It is kept only on this device. A copy somewhere else means you can always get it back.'
      : `It is kept only in this browser, ${apple ? 'which can clear it after a week away' : 'and goes if its data is cleared'}.` +
        (add ? ' On your home screen it is safer.' : '')) +
    (add
      ? '<button class="pill" data-add>Add to your home screen</button><button class="text" data-move>Copy a backup</button>'
      : '<button class="pill" data-move>Copy a backup</button>') +
    '</div>'
  );
}
$('#oK').onclick = e => {
  if (e.target.closest('[data-move]')) toMove();
  if (e.target.closest('[data-add]')) toInstall();
};
function toInstall() {
  wake();
  $('#bAdd').hidden = !offer;
  $('#inL').hidden = !!offer;
  $('#inL').innerHTML = (
    apple
      ? [
          ...(hasSave()
            ? [
                `Copy your progress. The home screen starts with a save of its own.${save.cp ? ' A vigil under way stays here, so finish it first if you want its light.' : ''}<button class="pill tonal" id="bCarry">Copy your progress</button>`,
              ]
            : []),
          'Tap your browser’s Share button, then Add to Home Screen. In Safari, Share may be under the three dots.',
          ...(hasSave()
            ? ['Open The Kindled Vigil from your home screen, tap Bring in your progress, and paste.']
            : []),
        ]
      : ['Open your browser’s menu and choose Install or Add to Home screen. Your progress comes with it.']
  )
    .map(t => `<li>${t}</li>`)
    .join('');
  show('install', open() || undefined);
  const b = $('#bCarry');
  if (b) carryOut(b);
}
/* the code is made before the tap, because a browser only lets a page copy straight after one */
async function carryOut(b) {
  b.disabled = true;
  const code = await writeCode().catch(() => '');
  b.disabled = false;
  b.onclick = async () => {
    try {
      if (!code) throw 0;
      await navigator.clipboard.writeText(code);
      backedUp();
      b.textContent = 'Copied';
    } catch {
      toMove();
    }
  };
}
$('#bInst').onclick = toInstall;
$('#bAdd').onclick = async () => {
  const q = offer;
  offer = null;
  $('#bAdd').hidden = true;
  await q?.prompt();
  shut();
};
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  offer = e;
});
if (onSite) navigator.serviceWorker?.register('sw.js').catch(() => {});
/* asks the browser not to clear the save when space runs short. Only once installed, because some browsers ask the player */
if (onSite && installed) navigator.storage?.persist?.().catch(() => {});
