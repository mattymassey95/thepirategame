/* The "How to play" walkthrough. Each step draws a small looping scene
   on a 600 x 290 stage, scaled to fit the dialog. */

const Rules = (() => {
  const dialog = document.getElementById('rules-dialog');
  const stage = document.getElementById('rules-stage');
  const titleEl = document.getElementById('rules-title');
  const textEl = document.getElementById('rules-text');
  const backBtn = document.getElementById('rules-back');
  const nextBtn = document.getElementById('rules-next');
  const dotsEl = document.getElementById('rules-dots');
  const W = 600, H = 290;
  let step = 0;
  let scene = null;

  /* ---------- tiny DOM helpers ---------- */
  function el(cls, html, x, y, extra = {}) {
    const d = document.createElement('div');
    d.className = cls;
    if (html != null) d.innerHTML = html;
    Object.assign(d.style, { left: x + 'px', top: y + 'px', position: 'absolute' }, extra);
    scene.appendChild(d);
    return d;
  }
  const icon = (id, x, y, size = 56) => el('r-icon', ICONS[id], x, y, { width: size + 'px', height: size + 'px' });
  // Looping keyframe animation; offsets let several pieces share one timeline
  const loop = (node, frames, period, opts = {}) => node.animate(frames, { duration: period, iterations: Infinity, easing: 'ease-in-out', fill: 'both', ...opts });
  function box(label, value, x, y) {
    return el('r-box', `<b>${label}</b><div class="num">${value}</div>`, x, y);
  }
  // A number that changes from a to b at a given point in the loop
  function flipNum(box, a, b, at, period) {
    const n = box.querySelector('.num');
    n.innerHTML = `<span class="flip"><span>${a}</span><span>${b}</span></span>`;
    const [s1, s2] = n.querySelectorAll('.flip > span');
    loop(s1, [{ opacity: 1, offset: 0 }, { opacity: 1, offset: at }, { opacity: 0, offset: at + .02 }, { opacity: 0, offset: .97 }, { opacity: 1, offset: 1 }], period, { easing: 'linear' });
    loop(s2, [{ opacity: 0, transform: 'scale(1)', offset: 0 }, { opacity: 0, transform: 'scale(1.6)', offset: at }, { opacity: 1, transform: 'scale(1)', offset: at + .06 }, { opacity: 1, offset: .97 }, { opacity: 0, offset: 1 }], period, { easing: 'linear' });
  }
  const pop = (at, len = .08) => [
    { opacity: 0, transform: 'scale(.2)', offset: 0 },
    { opacity: 0, transform: 'scale(.2)', offset: at },
    { opacity: 1, transform: 'scale(1.15)', offset: Math.min(at + len, .95) },
    { opacity: 1, transform: 'scale(1)', offset: Math.min(at + len * 1.6, .96) },
    { opacity: 1, transform: 'scale(1)', offset: .97 },
    { opacity: 0, transform: 'scale(1)', offset: 1 }
  ];

  // A sample sheet using the real mix: 11 items + 1×5000, 2×3000, 10×1000, 25×200
  function sampleSheet() {
    const pool = ['rob', 'kill', 'gift', 'ultimate', 'swap', 'choose', 'shield', 'mirror', 'bomb', 'double', 'bank',
      '5000', '3000', '3000', ...Array(10).fill('1000'), ...Array(25).fill('200')];
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool;
  }

  /* ---------- the steps ---------- */
  const STEPS = [
    {
      title: 'Ahoy, pirates!',
      text: 'Everyone gets their own sheet. Every sheet is different.',
      draw() {
        el('', '', -1500, 200, { width: (W + 3000) + 'px', height: '90px', background: 'linear-gradient(#1f6fb2,#0e3b63)' });
        const ship = icon('rob', 0, 112, 120);
        loop(ship, [{ transform: 'translateX(-140px) rotate(-3deg)' }, { transform: 'translateX(250px) rotate(3deg)', offset: .5 }, { transform: 'translateX(640px) rotate(-3deg)' }], 7000, { easing: 'linear' });
        // three different sheets
        [0, 1, 2].forEach(i => {
          const sheet = el('', '', 150 + i * 110, 30, {
            width: '90px', height: '110px', background: 'var(--parch)', borderRadius: '8px',
            boxShadow: '0 6px 14px rgba(0,0,0,.4)', display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '3px', padding: '8px'
          });
          sampleSheet().slice(0, 25).forEach(v => {
            const c = document.createElement('div');
            c.style.cssText = 'background:#e7d3a5;border-radius:2px;display:grid;place-items:center;font-size:7px;color:#2b1a0c;font-weight:800';
            c.innerHTML = ICONS[v] || v;
            const svg = c.querySelector('svg'); if (svg) svg.style.cssText = 'width:12px;height:12px';
            sheet.appendChild(c);
          });
          loop(sheet, [{ transform: 'translateY(30px) rotate(0)', opacity: 0, offset: 0 },
            { transform: 'translateY(30px) rotate(0)', opacity: 0, offset: .05 + i * .1 },
            { transform: `translateY(0) rotate(${(i - 1) * 6}deg)`, opacity: 1, offset: .15 + i * .1 },
            { transform: `translateY(0) rotate(${(i - 1) * 6}deg)`, opacity: 1, offset: .94 },
            { transform: `translateY(0) rotate(${(i - 1) * 6}deg)`, opacity: 0, offset: 1 }], 7000);
        });
      }
    },
    {
      title: 'The Grid',
      text: 'The host calls a square. Find it on your sheet.',
      draw() {
        const P = 5000, gx = 60, gy = 22, s = 29;
        const g = el('mini-grid', '', gx, gy);
        const sheet = sampleSheet();
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
          const d = document.createElement('div');
          if (r === 0 && c > 0) { d.className = 'h'; d.textContent = 'ABCDEFG'[c - 1]; }
          else if (c === 0 && r > 0) { d.className = 'h'; d.textContent = r; }
          else if (r > 0) {
            d.className = 'm';
            const v = sheet[(r - 1) * 7 + (c - 1)];
            d.innerHTML = ICONS[v] || v;
            const svg = d.querySelector('svg'); if (svg) svg.style.cssText = 'width:18px;height:18px';
          }
          g.appendChild(d);
        }
        // C4: column index 3, row 4
        const cx = gx + 3 * s, cy = gy + 4 * s;
        const colBar = el('', '', cx - 2, gy - 2, { width: '30px', height: '30px', borderRadius: '6px', background: 'rgba(240,185,58,.55)', transformOrigin: 'top' });
        const rowBar = el('', '', gx - 2, cy - 2, { width: '30px', height: '30px', borderRadius: '6px', background: 'rgba(240,185,58,.55)', transformOrigin: 'left' });
        loop(colBar, [{ opacity: 0, transform: 'scaleY(1)', offset: 0 }, { opacity: 0, transform: 'scaleY(1)', offset: .18 }, { opacity: 1, transform: 'scaleY(1)', offset: .2 }, { opacity: 1, transform: 'scaleY(5)', offset: .4 }, { opacity: 1, transform: 'scaleY(5)', offset: .9 }, { opacity: 0, transform: 'scaleY(5)', offset: 1 }], P);
        loop(rowBar, [{ opacity: 0, transform: 'scaleX(1)', offset: 0 }, { opacity: 0, transform: 'scaleX(1)', offset: .4 }, { opacity: 1, transform: 'scaleX(1)', offset: .42 }, { opacity: 1, transform: 'scaleX(4)', offset: .6 }, { opacity: 1, transform: 'scaleX(4)', offset: .9 }, { opacity: 0, transform: 'scaleX(4)', offset: 1 }], P);
        const ring = el('', '', cx - 5, cy - 5, { width: '36px', height: '36px', borderRadius: '8px', border: '4px solid #c0392b', boxShadow: '0 0 18px #f0b93a' });
        loop(ring, pop(.6, .06), P);
        // host
        const host = el('', `<div style="font-size:64px;line-height:1">🏴‍☠️</div>`, 400, 150);
        loop(host, [{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-6deg)' }], 1600);
        const bubble = el('r-bubble', 'C4!', 400, 80);
        loop(bubble, pop(.04, .08), P);
      }
    },
    {
      title: 'Money',
      text: 'Got a number? Add it to your Cash.',
      draw() {
        const P = 4500;
        const cell = el('', '1000', 90, 95, {
          width: '100px', height: '100px', borderRadius: '12px', background: 'var(--gold)', color: 'var(--ink)',
          display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontSize: '36px', boxShadow: '0 0 0 4px #fff, 0 0 0 8px #c0392b'
        });
        loop(cell, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: .1 }, { transform: 'scale(1)', offset: .2 }, { transform: 'scale(1)' }], P);
        const cash = box('Cash', '', 390, 100);
        cash.style.minWidth = '150px';
        flipNum(cash, '200', '1200', .62, P);
        for (let i = 0; i < 6; i++) {
          const c = el('r-coin', ICONS.coin, 125, 130);
          const st = .2 + i * .05;
          loop(c, [
            { transform: 'translate(0,0) scale(0)', opacity: 0, offset: 0 },
            { transform: 'translate(0,0) scale(0)', opacity: 0, offset: st },
            { transform: 'translate(0,0) scale(1)', opacity: 1, offset: st + .02 },
            { transform: `translate(150px,${-90 - i * 6}px) rotate(200deg)`, opacity: 1, offset: st + .12 },
            { transform: 'translate(320px,-10px) rotate(400deg) scale(.6)', opacity: 0, offset: Math.min(st + .22, .99) },
            { transform: 'translate(320px,-10px) scale(0)', opacity: 0, offset: 1 }
          ], P, { easing: 'linear' });
        }
      }
    },
    {
      title: 'Shout it out!',
      text: 'Got one of these? Shout it, then pick who it hits.',
      draw() {
        const P = 6000;
        const ids = ['rob', 'kill', 'gift', 'ultimate', 'swap', 'choose'];
        const names = ['Rob', 'Kill', '+1000', 'Ultimate Kill', 'Swap', 'Choose square'];
        ids.forEach((id, i) => {
          const x = 30 + i * 93, ic = icon(id, x, 110, 62);
          loop(ic, pop(.04 + i * .09), P);
          const lab = el('r-label', names[i], x - 4, 180);
          loop(lab, pop(.08 + i * .09), P);
        });
        const hand = icon('hand', 0, 20, 60);
        loop(hand, ids.map((_, i) => ({ transform: `translate(${44 + i * 93}px, 0) rotate(160deg)`, offset: .06 + i * .09 }))
          .concat([{ transform: 'translate(509px,0) rotate(160deg)', offset: .97 }, { transform: 'translate(509px,0) rotate(160deg)', offset: 1 }]), P);
      }
    },
    {
      title: 'Just you',
      text: 'These only happen to you.',
      draw() {
        const P = 5000;
        // Bomb: cash goes to 0
        const b = icon('bomb', 60, 30, 70);
        loop(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.15) rotate(-6deg)', offset: .3 }, { transform: 'scale(1.3)', offset: .45 }, { transform: 'scale(0)', offset: .5 }, { transform: 'scale(0)', offset: .9 }, { transform: 'scale(1)' }], P);
        const b1 = box('Cash', '', 35, 150); flipNum(b1, '2400', '0', .5, P);
        // Double: cash doubles
        const d = icon('double', 265, 30, 70);
        loop(d, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(360deg)', offset: .45 }, { transform: 'rotateY(360deg)' }], P);
        const b2 = box('Cash', '', 240, 150); flipNum(b2, '1200', '2400', .5, P);
        // Bank: cash moves into bank
        icon('bank', 470, 30, 70);
        const b3 = box('Cash', '', 445, 112); flipNum(b3, '1500', '0', .5, P);
        b3.style.padding = '2px 14px';
        const b4 = box('Bank', '', 445, 202); flipNum(b4, '0', '1500', .6, P);
        b4.style.padding = '2px 14px';
        const coin = el('r-coin', ICONS.coin, 491, 150);
        loop(coin, [{ opacity: 0, transform: 'translateY(0)', offset: 0 }, { opacity: 0, offset: .45 }, { opacity: 1, transform: 'translateY(0)', offset: .47 }, { opacity: 1, transform: 'translateY(70px)', offset: .6 }, { opacity: 0, transform: 'translateY(80px)', offset: .62 }, { opacity: 0, offset: 1 }], P);
        ['Bomb: back to 0', 'Double it', 'Bank it. Safe!'].forEach((t, i) => el('r-label', t, 64 + i * 205, 6, { width: '120px', marginLeft: '-25px' }));
      }
    },
    {
      title: 'Defence',
      text: 'Keep these for later. Use one when attacked. (Ultimate Kill can’t be stopped!)',
      draw() {
        const P = 5200;
        // Shield blocks
        icon('shield', 200, 60, 80);
        const ball = el('r-coin', ICONS.cannonball, 0, 90);
        loop(ball, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(180px,0)', offset: .3, easing: 'ease-out' }, { transform: 'translate(60px,-80px)', opacity: 0, offset: .55 }, { transform: 'translate(60px,-80px)', opacity: 0 }], P, { easing: 'ease-in' });
        el('r-label', 'Block it', 210, 150);
        // Mirror reflects
        icon('mirror', 500, 60, 80);
        const ship = icon('rob', 300, 70, 60);
        const ball2 = el('r-coin', ICONS.cannonball, 360, 90);
        loop(ball2, [{ transform: 'translate(0,0)', opacity: 0, offset: 0 }, { transform: 'translate(0,0)', opacity: 0, offset: .3 }, { transform: 'translate(0,0)', opacity: 1, offset: .32 }, { transform: 'translate(130px,0)', offset: .5 }, { transform: 'translate(-40px,0)', opacity: 1, offset: .68 }, { transform: 'translate(-40px,0)', opacity: 0, offset: .7 }, { opacity: 0 }], P, { easing: 'linear' });
        loop(ship, [{ transform: 'rotate(0)', opacity: 1, offset: 0 }, { transform: 'rotate(0)', opacity: 1, offset: .68 }, { transform: 'translateY(30px) rotate(-60deg)', opacity: 0, offset: .85 }, { opacity: 0, offset: .97 }, { opacity: 1, offset: 1 }], P);
        el('r-label', 'Bounce it back', 510, 150);
        // Got / Used boxes
        const tick = (x, at) => {
          const t = el('', '✔', x, 222, { fontSize: '28px', color: '#2ecc71', fontWeight: 800 });
          loop(t, pop(at, .05), P);
        };
        [[170, 'Got'], [240, 'Used'], [450, 'Got'], [520, 'Used']].forEach(([x, l]) => {
          el('', `<span style="position:absolute;top:-18px;left:0;right:0;text-align:center;font-size:12px">${l}</span>`, x - 14, 220, { width: '50px', height: '40px', border: '2px solid var(--parch)', borderRadius: '6px' });
        });
        tick(168, .05); tick(238, .3); tick(448, .05); tick(518, .5);
      }
    },
    {
      title: 'The End',
      text: 'All 49 squares called? Bank + Cash = Total. Most wins!',
      draw() {
        const P = 5000;
        const a = box('Bank', '3400', 20, 110); loop(a, pop(.02), P);
        const plus = el('', '+', 172, 112, { fontSize: '50px', fontFamily: 'var(--font-display)', color: 'var(--gold)' }); loop(plus, pop(.15), P);
        const b = box('Cash', '1200', 200, 110); loop(b, pop(.25), P);
        const eq = el('', '=', 352, 112, { fontSize: '50px', fontFamily: 'var(--font-display)', color: 'var(--gold)' }); loop(eq, pop(.38), P);
        const c = box('Total', '4600', 385, 110); c.style.boxShadow = '0 0 0 4px var(--gold)'; loop(c, pop(.48), P);
        const tr = icon('trophy', 425, 10, 80);
        loop(tr, [{ transform: 'translateY(40px) scale(0)', opacity: 0, offset: 0 }, { transform: 'translateY(40px) scale(0)', opacity: 0, offset: .6 }, { transform: 'translateY(-6px) scale(1.1)', opacity: 1, offset: .72 }, { transform: 'translateY(0) scale(1) rotate(-6deg)', opacity: 1, offset: .82 }, { transform: 'translateY(0) rotate(6deg)', opacity: 1, offset: .95 }, { opacity: 0, offset: 1 }], P);
      }
    }
  ];

  function fit() {
    if (!scene) return;
    // Fit the width, but never let the scene take more than ~40% of the screen height
    const k = Math.min(stage.clientWidth / W, (innerHeight * .4) / H);
    scene.style.left = Math.max(0, (stage.clientWidth - W * k) / 2) + 'px';
    scene.style.transform = `scale(${k})`;
    stage.style.height = Math.round(H * k) + 'px';
  }

  function render() {
    stage.innerHTML = '';
    scene = document.createElement('div');
    Object.assign(scene.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', transformOrigin: '0 0' });
    stage.appendChild(scene);
    const s = STEPS[step];
    s.draw();
    fit();
    titleEl.textContent = s.title;
    textEl.textContent = s.text;
    backBtn.disabled = step === 0;
    nextBtn.textContent = step === STEPS.length - 1 ? "Let's play! ⚓" : 'Next ▶';
    dotsEl.innerHTML = STEPS.map((_, i) => `<span class="${i === step ? 'on' : ''}"></span>`).join('');
    [titleEl, textEl].forEach(n => n.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }));
  }

  function open(at = 0) {
    step = at;
    if (!dialog.open) dialog.showModal();
    render();
    nextBtn.focus();
  }
  function close() {
    dialog.close();
  }

  nextBtn.addEventListener('click', () => {
    if (step < STEPS.length - 1) { step++; render(); } else close();
  });
  backBtn.addEventListener('click', () => { if (step > 0) { step--; render(); } });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') nextBtn.click();
    if (e.key === 'ArrowLeft') backBtn.click();
  });
  dialog.addEventListener('close', () => { stage.innerHTML = ''; scene = null; });
  window.addEventListener('resize', fit);

  return { open, close };
})();
