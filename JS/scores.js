/* High scores, kept in this browser's localStorage. */

const Scores = (() => {
  const KEY = 'pirateGame.highScores';
  const MAX = 10;
  const dialog = document.getElementById('scores-dialog');
  const form = document.getElementById('score-form');
  const nameIn = document.getElementById('score-name');
  const valueIn = document.getElementById('score-value');
  const list = document.getElementById('score-list');
  const empty = document.getElementById('score-empty');
  const sub = document.getElementById('scores-sub');
  const trophy = document.getElementById('scores-trophy');
  const addBtn = document.getElementById('scores-add');
  const clearBtn = document.getElementById('scores-clear');
  trophy.innerHTML = ICONS.trophy;

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(v) ? v.filter(s => s && typeof s.name === 'string' && Number.isFinite(s.score)) : [];
    } catch (e) { return []; }
  }
  function save(all) {
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* storage full or blocked */ }
  }

  function render(highlightId) {
    const all = load();
    list.innerHTML = '';
    all.forEach(s => {
      const li = document.createElement('li');
      if (s.id === highlightId) li.className = 'new';
      const name = document.createElement('span'); name.className = 's-name'; name.textContent = s.name;
      const date = document.createElement('span'); date.className = 's-date';
      date.textContent = new Date(s.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
      const score = document.createElement('span'); score.className = 's-score'; score.textContent = s.score.toLocaleString();
      li.append(name, date, score);
      list.appendChild(li);
    });
    empty.hidden = all.length > 0;
    clearBtn.hidden = all.length === 0;
  }

  function showForm(show) {
    form.hidden = !show;
    addBtn.hidden = show;
    if (show) { nameIn.value = ''; valueIn.value = ''; setTimeout(() => nameIn.focus(), 50); }
  }

  function open({ gameOver = false } = {}) {
    sub.textContent = gameOver
      ? 'All 49 squares called! Add up Bank + Cash and save the winning scores.'
      : `The top ${MAX} scores saved on this device.`;
    trophy.classList.toggle('party', gameOver);
    showForm(gameOver);
    render();
    if (!dialog.open) dialog.showModal();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameIn.value.trim().slice(0, 20);
    const score = Math.round(Number(valueIn.value));
    if (!name || !Number.isFinite(score)) return;
    const entry = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, score, date: Date.now() };
    const all = load();
    all.push(entry);
    all.sort((a, b) => b.score - a.score || a.date - b.date);
    const kept = all.slice(0, MAX);
    save(kept);
    render(entry.id);
    const madeIt = kept.some(s => s.id === entry.id);
    sub.textContent = madeIt ? `Saved! Add another, or close when you're done.` : `${name} didn't make the top ${MAX} this time.`;
    nameIn.value = ''; valueIn.value = '';
    nameIn.focus();
  });

  addBtn.addEventListener('click', () => showForm(true));
  clearBtn.addEventListener('click', async () => {
    if (await confirmBox('Clear every high score saved on this device?', 'Clear')) { save([]); render(); }
  });

  return { open };
})();
