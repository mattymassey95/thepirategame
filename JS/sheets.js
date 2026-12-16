/* Printable player sheets: 1–100 unique 7×7 grids, each with one of every
   bonus and the same mix of cash values. */

(() => {
  const COLS = 'ABCDEFG';
  const MONEY = [[5000, 1], [3000, 2], [1000, 10], [200, 25]];
  // Same order as the key on the original sheet: attacks, defence, then "just you"
  const KEY_ORDER = ['rob', 'kill', 'gift', 'ultimate', 'swap', 'choose', 'shield', 'mirror', 'bomb', 'double', 'bank'];
  const MIN = 1, MAX = 100;

  const $ = id => document.getElementById(id);
  const pagesEl = $('pages');
  const qty = $('qty'), range = $('qty-range');

  /* ---------- icons: define each picture once as an SVG <symbol> ---------- */
  $('icon-defs').innerHTML = Object.entries(ICONS)
    .map(([id, svg]) => svg
      .replace(/^\s*<svg[^>]*>/, `<symbol id="ic-${id}" viewBox="0 0 100 100">`)
      .replace(/<\/svg>\s*$/, '</symbol>'))
    .join('');
  const icon = id => `<svg class="ic" aria-hidden="true"><use href="#ic-${id}"/></svg>`;

  /* ---------- generating unique boards ---------- */
  const POOL = [...ITEMS.map(i => i.id)];
  for (const [value, count] of MONEY) for (let i = 0; i < count; i++) POOL.push(String(value));
  if (POOL.length !== 49) console.error('Sheet pool should have 49 squares, has', POOL.length);

  function randomInt(n) {
    // unbiased random integer in [0, n) using the browser's crypto RNG
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / n) * n;
    do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
    return buf[0] % n;
  }
  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function makeBoards(n) {
    const seen = new Set();
    const boards = [];
    while (boards.length < n) {
      const b = shuffled(POOL);
      const key = b.join(',');
      if (seen.has(key)) continue;         // never repeat a board within a batch
      seen.add(key);
      boards.push(b);
    }
    return boards;
  }

  /* ---------- drawing a sheet ---------- */
  function cellHtml(v) {
    if (ICONS[v]) return `<td class="bonus">${icon(v)}</td>`;
    return `<td class="money${v.length > 3 ? ' big' : ''}">${v}</td>`;
  }

  function sheetHtml(board, n, total) {
    let grid = '<thead><tr><th></th>' + [...COLS].map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
    for (let r = 0; r < 7; r++) {
      grid += `<tr><th>${r + 1}</th>` + board.slice(r * 7, r * 7 + 7).map(cellHtml).join('') + '</tr>';
    }
    grid += '</tbody>';

    const key = KEY_ORDER.map(id => {
      const item = ITEMS.find(i => i.id === id);
      return `<li class="${item.group}"><span class="hand">${item.group === 'attack' ? icon('hand') : ''}</span>` +
        `<span class="kicon">${icon(id)}</span><span class="ktext"><b>${item.name}</b>${item.desc}</span></li>`;
    }).join('');

    const defence = id => `<table class="def"><thead><tr><th></th><th>Got</th><th>Used</th></tr></thead>` +
      `<tbody><tr><td>${icon(id)}</td><td></td><td></td></tr></tbody></table>`;

    return `<section class="sheet" aria-label="Sheet ${n} of ${total}">
      <header class="s-head">
        <h2>The Pirate Game</h2>
        <div class="s-name">Name<span></span></div>
      </header>
      <div class="s-main">
        <table class="s-grid">${grid}</table>
        <ul class="s-key">${key}</ul>
      </div>
      <div class="s-lower">
        <div class="s-left">
          <div class="s-defence">${defence('shield')}${defence('mirror')}</div>
          <div class="s-cash"><b>Cash</b><span>Keep a running total here</span></div>
        </div>
        <div class="s-totals">
          <div><b>Bank</b><span></span></div>
          <div><b>Cash</b><span></span></div>
          <div class="total"><b>Total</b><span></span></div>
        </div>
      </div>
      <footer class="s-foot"><span>${icon('hand')} Shout it out!</span><span>Sheet ${n} of ${total}</span></footer>
    </section>`;
  }

  function render() {
    const n = clamp(qty.value);
    qty.value = range.value = n;
    const boards = makeBoards(n);
    pagesEl.innerHTML = boards.map((b, i) => sheetHtml(b, i + 1, n)).join('');
    $('summary').textContent = `${n} unique sheet${n === 1 ? '' : 's'} ready to print (${n} page${n === 1 ? '' : 's'}).`;
    fit();
  }

  /* ---------- controls ---------- */
  function clamp(v) {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n)) return 30;
    return Math.min(MAX, Math.max(MIN, n));
  }
  let timer;
  const renderSoon = () => { clearTimeout(timer); timer = setTimeout(render, 250); };
  qty.addEventListener('change', render);
  qty.addEventListener('input', () => { if (qty.value !== '') { range.value = clamp(qty.value); renderSoon(); } });
  range.addEventListener('input', () => { qty.value = range.value; renderSoon(); });
  $('qty-down').addEventListener('click', () => { qty.value = clamp(qty.value) - 1; render(); });
  $('qty-up').addEventListener('click', () => { qty.value = clamp(qty.value) + 1; render(); });
  $('gen-form').addEventListener('submit', e => { e.preventDefault(); render(); });
  $('bw').addEventListener('change', e => document.body.classList.toggle('bw', e.target.checked));
  $('print').addEventListener('click', async () => {
    clearTimeout(timer);
    if (clamp(qty.value) !== pagesEl.children.length) render();
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    window.print();
  });

  // Scale the A4 previews to fit narrow screens (print is always full size)
  function fit() {
    const pageW = 210 * 96 / 25.4;                      // A4 width in CSS px
    const avail = pagesEl.clientWidth - 24;
    document.documentElement.style.setProperty('--zoom', Math.min(1, avail / pageW).toFixed(3));
  }
  addEventListener('resize', fit);

  render();
})();
