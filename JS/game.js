/* Host board: call squares, undo them, play bonus effects, finish the game. */

const COLS = 'ABCDEFG';
const ROWS = 7;
const TOTAL = COLS.length * ROWS;
const STATE_KEY = 'pirateGame.state';

const $ = id => document.getElementById(id);
const board = $('board');
const pop = $('cell-pop');
const banner = $('call-banner');
const lastCalled = $('last-called');
let called = [];          // square ids in the order they were called, e.g. ["C4", "A1"]
let popFor = null;        // square the uncheck popover is showing for
let gameOverShown = false;

/* ---------- small shared helpers ---------- */
function confirmBox(message, yesLabel = 'Yes') {
  const dlg = $('confirm-dialog');
  $('confirm-text').textContent = message;
  $('confirm-yes').textContent = yesLabel;
  dlg.showModal();
  $('confirm-no').focus();
  return new Promise(resolve => {
    const done = v => { dlg.close(); cleanup(); resolve(v); };
    const yes = () => done(true), no = () => done(false), cancel = () => { cleanup(); resolve(false); };
    function cleanup() {
      $('confirm-yes').removeEventListener('click', yes);
      $('confirm-no').removeEventListener('click', no);
      dlg.removeEventListener('cancel', cancel);
    }
    $('confirm-yes').addEventListener('click', yes);
    $('confirm-no').addEventListener('click', no);
    dlg.addEventListener('cancel', cancel);
  });
}

function saveState() {
  try { localStorage.setItem(STATE_KEY, JSON.stringify({ called })); } catch (e) {}
}
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STATE_KEY));
    if (s && Array.isArray(s.called)) return s.called.filter(id => typeof id === 'string' && /^[A-G][1-7]$/.test(id));
  } catch (e) {}
  return [];
}

/* ---------- board ---------- */
function buildBoard() {
  board.appendChild(Object.assign(document.createElement('div'), { className: 'axis' }));
  for (const c of COLS) board.appendChild(Object.assign(document.createElement('div'), { className: 'axis', textContent: c, id: 'axis-' + c }));
  for (let r = 1; r <= ROWS; r++) {
    board.appendChild(Object.assign(document.createElement('div'), { className: 'axis', textContent: r, id: 'axis-' + r }));
    for (const c of COLS) {
      const id = c + r;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cell';
      btn.dataset.id = id;
      btn.setAttribute('aria-label', `Square ${id}`);
      btn.innerHTML = `<span class="coord">${id}</span>`;
      board.appendChild(btn);
    }
  }
}

const cellEl = id => board.querySelector(`.cell[data-id="${id}"]`);

function render() {
  const latest = called[called.length - 1];
  board.querySelectorAll('.cell').forEach(cell => {
    const id = cell.dataset.id;
    const isCalled = called.includes(id);
    cell.classList.toggle('called', isCalled);
    cell.classList.toggle('latest', id === latest);
    cell.setAttribute('aria-pressed', isCalled);
    cell.setAttribute('aria-label', `Square ${id}${id === latest ? ', just called' : isCalled ? ', called' : ''}`);
  });
  board.querySelectorAll('.axis.hot').forEach(a => a.classList.remove('hot'));
  if (latest) { $('axis-' + latest[0]).classList.add('hot'); $('axis-' + latest.slice(1)).classList.add('hot'); }
  lastCalled.textContent = latest || '—';
  $('called-count').textContent = called.length;
  $('progress-bar').style.width = (called.length / TOTAL * 100) + '%';
  $('btn-random').disabled = called.length >= TOTAL;
}

function callSquare(id) {
  if (called.includes(id)) return;
  called.push(id);
  saveState();
  render();
  const cell = cellEl(id);
  // red X stamp shows on the previous square as it loses "latest"
  const prev = called[called.length - 2];
  if (prev) { const p = cellEl(prev); p.classList.remove('stamp'); void p.offsetWidth; p.classList.add('stamp'); }
  lastCalled.classList.remove('bump'); void lastCalled.offsetWidth; lastCalled.classList.add('bump');
  banner.textContent = id;
  banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show');
  cell.focus({ preventScroll: true });
  if (called.length === TOTAL) gameOver();
}

function uncheckSquare(id) {
  called = called.filter(x => x !== id);
  gameOverShown = false;
  saveState();
  render();
}

function gameOver() {
  if (gameOverShown) return;
  gameOverShown = true;
  setTimeout(() => Scores.open({ gameOver: true }), 1300);
}

/* ---------- "already called" popover ---------- */
function showPop(cell) {
  popFor = cell.dataset.id;
  $('cell-pop-name').textContent = popFor;
  pop.hidden = false;
  const r = cell.getBoundingClientRect();
  const pw = pop.offsetWidth, ph = pop.offsetHeight;
  let top = r.bottom + 10, above = false;
  if (top + ph > innerHeight - 8) { top = r.top - ph - 10; above = true; }
  const left = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), innerWidth - pw - 8);
  pop.style.top = top + 'px';
  pop.style.left = left + 'px';
  pop.classList.toggle('above', above);
  $('cell-pop-uncheck').focus();
}
function hidePop() {
  if (pop.hidden) return;
  pop.hidden = true;
  const c = popFor && cellEl(popFor);
  popFor = null;
  if (c) c.focus({ preventScroll: true });
}

board.addEventListener('click', e => {
  const cell = e.target.closest('.cell');
  if (!cell) return;
  e.stopPropagation();
  if (called.includes(cell.dataset.id)) {
    if (popFor === cell.dataset.id) hidePop(); else showPop(cell);
  } else {
    hidePop();
    callSquare(cell.dataset.id);
  }
});
$('cell-pop-uncheck').addEventListener('click', () => { const id = popFor; hidePop(); uncheckSquare(id); });
$('cell-pop-keep').addEventListener('click', hidePop);
document.addEventListener('click', e => { if (!pop.contains(e.target)) hidePop(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') hidePop(); });
addEventListener('resize', hidePop);

/* ---------- bonus items ---------- */
function buildItems() {
  document.querySelector('.hand-mini').innerHTML = ICONS.hand;
  for (const item of ITEMS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'item';
    btn.title = item.desc;
    btn.innerHTML = `${ICONS[item.id]}<span>${item.name}</span>`;
    btn.addEventListener('click', () => { hidePop(); FX.play(item.id, () => btn.focus()); });
    document.querySelector(`.item-group[data-group="${item.group}"] .item-grid`).appendChild(btn);
  }
}

/* ---------- top bar ---------- */
$('btn-rules').addEventListener('click', () => Rules.open(0));
$('btn-scores').addEventListener('click', () => Scores.open());
$('btn-random').addEventListener('click', () => {
  const open = [];
  for (const c of COLS) for (let r = 1; r <= ROWS; r++) if (!called.includes(c + r)) open.push(c + r);
  if (!open.length) return;
  // quick shuffle through a few squares before landing
  const pick = open[Math.floor(Math.random() * open.length)];
  const btn = $('btn-random');
  btn.disabled = true;
  let n = 0;
  const flick = setInterval(() => {
    const c = cellEl(open[Math.floor(Math.random() * open.length)]);
    c.classList.remove('peek'); void c.offsetWidth; c.classList.add('peek');
    if (++n >= 8) { clearInterval(flick); callSquare(pick); btn.disabled = called.length >= TOTAL; }
  }, 90);
});
$('btn-new').addEventListener('click', async () => {
  if (called.length && !(await confirmBox('Start a new game? This clears the board.', 'New game'))) return;
  called = [];
  gameOverShown = false;
  saveState();
  render();
});

const theme = $('theme');
$('btn-music').addEventListener('click', async () => {
  const btn = $('btn-music');
  if (theme.paused) {
    try { await theme.play(); } catch (e) { return; }
    btn.setAttribute('aria-pressed', 'true');
    $('music-icon').textContent = '🎵';
  } else {
    theme.pause();
    btn.setAttribute('aria-pressed', 'false');
    $('music-icon').textContent = '🔇';
  }
});

// Any ✕ button closes its dialog; clicking the dark backdrop does too.
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
document.querySelectorAll('dialog.modal:not(.confirm)').forEach(d => d.addEventListener('click', e => {
  if (e.target !== d) return;
  const r = d.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
}));

/* ---------- start ---------- */
$('year').textContent = new Date().getFullYear();
buildBoard();
buildItems();
called = loadState();
render();
if (called.length === 0) Rules.open(0);       // fresh visit: show the rules
else if (called.length === TOTAL) gameOverShown = true;
