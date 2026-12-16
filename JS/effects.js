/* Full-screen animations that play when the host taps a bonus item.
   Each effect builds sprites in the stage and animates them with the
   Web Animations API. Tapping anywhere (or Esc) closes it early. */

const FX = (() => {
  const fx = document.getElementById('fx');
  const stage = document.getElementById('fx-stage');
  const titleEl = document.getElementById('fx-title');
  const descEl = document.getElementById('fx-desc');
  let running = null;      // animations currently playing, so they can be cancelled
  let closeTimer = null;
  let onClose = null;

  // Every await inside an effect goes through guard(): if the effect was
  // closed (or replaced) meanwhile, it throws CANCEL and the effect stops.
  const CANCEL = Symbol('cancel');
  function guard(promise) {
    const run = running;
    const p = promise.then(v => { if (running !== run || !run) throw CANCEL; return v; },
                           () => { throw CANCEL; });
    p.catch(() => {});
    return p;
  }
  const wait = ms => guard(new Promise(r => setTimeout(r, ms)));

  function sprite(svg, { size = 20, x = 0, y = 0, cls = '' } = {}) {
    const el = document.createElement('div');
    el.className = 'fx-sprite ' + cls;
    el.style.width = el.style.height = size + 'vmin';
    el.style.margin = `${-size / 2}vmin 0 0 ${-size / 2}vmin`;
    el.style.transform = `translate(${x}vmin, ${y}vmin)`;
    el.innerHTML = svg;
    stage.appendChild(el);
    return el;
  }

  function text(str, cls = '') {
    const el = document.createElement('div');
    el.className = 'fx-text ' + cls;
    el.textContent = str;
    stage.appendChild(el);
    return el;
  }

  function flash(color, duration = 500) {
    const el = document.createElement('div');
    el.className = 'fx-flash';
    el.style.background = color;
    stage.appendChild(el);
    return animate(el, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration });
  }

  function animate(el, frames, opts) {
    const a = el.animate(frames, { fill: 'forwards', easing: 'ease-out', ...opts });
    if (running) running.push(a); else a.cancel();
    return guard(a.finished);
  }

  function shake() {
    fx.classList.remove('shake');
    void fx.offsetWidth;
    fx.classList.add('shake');
  }

  const t = (x, y, extra = '') => `translate(${x}vmin, ${y}vmin) ${extra}`;
  const rand = (a, b) => a + Math.random() * (b - a);

  // Coins burst outward from a point
  function coinBurst(x, y, n = 14, spread = 45, size = 6) {
    const all = [];
    for (let i = 0; i < n; i++) {
      const c = sprite(ICONS.coin, { size, x, y });
      const ang = (i / n) * Math.PI * 2 + rand(-.2, .2);
      const d = rand(spread * .5, spread);
      const dx = x + Math.cos(ang) * d, dy = y + Math.sin(ang) * d;
      all.push(animate(c, [
        { transform: t(x, y, 'scale(.2)'), opacity: 1 },
        { transform: t(dx, dy - 10, `rotate(${rand(-360, 360)}deg) scale(1)`), opacity: 1, offset: .6 },
        { transform: t(dx, dy + 25, `rotate(${rand(-540, 540)}deg) scale(.8)`), opacity: 0 }
      ], { duration: 1400, delay: i * 15, easing: 'cubic-bezier(.2,.7,.4,1)' }));
    }
    return guard(Promise.all(all));
  }

  // Expanding ring
  function ring(x, y, color, delay = 0, size = 30) {
    const el = sprite(`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="${color}" stroke-width="6"/></svg>`, { size, x, y });
    return animate(el, [
      { transform: t(x, y, 'scale(.2)'), opacity: 1 },
      { transform: t(x, y, 'scale(4)'), opacity: 0 }
    ], { duration: 900, delay });
  }

  /* ---------------- the effects ---------------- */
  const EFFECTS = {
    async rob() {
      const chest = sprite(ICONS.bank, { size: 16, x: 38, y: -4 });
      const ship = sprite(ICONS.rob, { size: 34, x: -90, y: 0 });
      await animate(ship, [
        { transform: t(-90, 0, 'rotate(-4deg)') },
        { transform: t(-35, -2, 'rotate(4deg)'), offset: .5 },
        { transform: t(-10, 0, 'rotate(-3deg)') }
      ], { duration: 1100, easing: 'ease-out' });
      // coins sail from the chest into the ship
      const flights = [];
      for (let i = 0; i < 10; i++) {
        const c = sprite(ICONS.coin, { size: 6, x: 38, y: -4 });
        flights.push(animate(c, [
          { transform: t(38, -4), opacity: 1 },
          { transform: t(14, -30 - rand(0, 10), `rotate(${rand(180, 360)}deg)`), offset: .5 },
          { transform: t(-10, -2, 'rotate(720deg) scale(.4)'), opacity: 0 }
        ], { duration: 800, delay: i * 90, easing: 'ease-in-out' }));
      }
      await Promise.all(flights);
      animate(chest, [{ transform: t(38, -4) }, { transform: t(38, -4, 'scale(.7)'), opacity: .3 }], { duration: 400 });
      await animate(ship, [
        { transform: t(-10, 0, 'rotate(-3deg)') },
        { transform: t(120, -4, 'rotate(6deg)') }
      ], { duration: 1200, easing: 'ease-in' });
    },

    async kill() {
      const s1 = sprite(`<svg viewBox="0 0 100 100"><path d="M10 10 L90 90" stroke="#c0392b" stroke-width="16" stroke-linecap="round"/></svg>`, { size: 60 });
      const s2 = sprite(`<svg viewBox="0 0 100 100"><path d="M90 10 L10 90" stroke="#c0392b" stroke-width="16" stroke-linecap="round"/></svg>`, { size: 60 });
      const swords = sprite(ICONS.kill, { size: 36 });
      swords.style.opacity = 0;
      const slash = { clipPath: ['inset(0 100% 100% 0)', 'inset(0 0 0 0)'] };
      s2.style.clipPath = 'inset(0 0 100% 100%)';
      await animate(s1, slash, { duration: 220, easing: 'ease-in' });
      shake(); flash('rgba(192,57,43,.55)', 400);
      await animate(s2, { clipPath: ['inset(0 0 100% 100%)', 'inset(0 0 0 0)'] }, { duration: 220, easing: 'ease-in' });
      shake(); flash('rgba(192,57,43,.7)', 500);
      await wait(300);
      animate(s1, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
      animate(s2, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
      await animate(swords, [
        { transform: t(0, 0, 'scale(3) rotate(-30deg)'), opacity: 0 },
        { transform: t(0, 0, 'scale(1) rotate(0)'), opacity: 1 }
      ], { duration: 500, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      const zero = text('0');
      zero.style.top = '22%';
      await animate(zero, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 400, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      await wait(900);
    },

    async gift() {
      const box = sprite(ICONS.gift, { size: 30, y: -80 });
      await animate(box, [
        { transform: t(0, -80) },
        { transform: t(0, 0), offset: .7 },
        { transform: t(0, -6) },
        { transform: t(0, 0) }
      ], { duration: 900, easing: 'ease-in' });
      await animate(box, [
        { transform: t(0, 0, 'rotate(0)') }, { transform: t(0, 0, 'rotate(-10deg)') },
        { transform: t(0, 0, 'rotate(10deg)') }, { transform: t(0, 0, 'rotate(-12deg)') },
        { transform: t(0, 0, 'rotate(12deg) scale(1.1)') }, { transform: t(0, 0, 'rotate(0) scale(1.15)') }
      ], { duration: 700, easing: 'linear' });
      flash('rgba(255,255,255,.8)', 400);
      animate(box, [{ transform: t(0, 0, 'scale(1.15)'), opacity: 1 }, { transform: t(0, 0, 'scale(2)'), opacity: 0 }], { duration: 400 });
      const plus = text('+1000');
      coinBurst(0, 0, 18, 55, 7);
      await animate(plus, [
        { opacity: 0, transform: 'translate(-50%,-50%) scale(.2)' },
        { opacity: 1, transform: 'translate(-50%,-50%) scale(1.1)', offset: .6 },
        { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }
      ], { duration: 600, easing: 'ease-out' });
      await wait(1100);
    },

    async ultimate() {
      const dark = document.createElement('div');
      dark.className = 'fx-flash';
      dark.style.background = '#000';
      stage.appendChild(dark);
      await animate(dark, [{ opacity: 0 }, { opacity: .8 }], { duration: 400 });
      // The skull powers up on the left
      const skull = sprite(ICONS.ultimate, { size: 26, x: -48, y: -4 });
      await animate(skull, [
        { transform: t(-48, -4, 'scale(.1)'), opacity: 0, filter: 'drop-shadow(0 0 0 #c0392b)' },
        { transform: t(-48, -4, 'scale(1.2)'), opacity: 1, filter: 'drop-shadow(0 0 40px #c0392b)', offset: .7 },
        { transform: t(-48, -4, 'scale(1)'), opacity: 1, filter: 'drop-shadow(0 0 25px #c0392b)' }
      ], { duration: 700, easing: 'ease-in' });
      // The target hides behind a shield and a mirror...
      const target = sprite(`<svg viewBox="0 0 100 100"><circle cx="50" cy="30" r="18" fill="#f5d0a9" stroke="#2b1a0c" stroke-width="4"/><path d="M20 95 C20 60 80 60 80 95 Z" fill="#1f6fb2" stroke="#2b1a0c" stroke-width="4"/></svg>`, { size: 16, x: 50, y: 0 });
      const shield = sprite(ICONS.shield, { size: 20, x: 8, y: 0 });
      const mirror = sprite(ICONS.mirror, { size: 20, x: 28, y: 0 });
      animate(target, [{ transform: t(80, 0), opacity: 0 }, { transform: t(50, 0), opacity: 1 }], { duration: 350 });
      animate(mirror, [{ transform: t(28, -70) }, { transform: t(28, 0) }], { duration: 400, delay: 100, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      await animate(shield, [{ transform: t(8, -70) }, { transform: t(8, 0) }], { duration: 400, delay: 250, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      await wait(250);
      // ...but the blast goes straight through both
      const blast = sprite(`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#c0392b"/><circle cx="50" cy="50" r="24" fill="#f9e79f"/></svg>`, { size: 9, x: -36, y: -4 });
      await animate(blast, [{ transform: t(-36, -4) }, { transform: t(6, 0) }], { duration: 300, easing: 'ease-in' });
      shake(); flash('rgba(192,57,43,.6)', 350); ring(8, 0, '#c0392b', 0, 16);
      const smash = (el, x, dir) => animate(el, [
        { transform: t(x, 0, 'rotate(0)'), opacity: 1 },
        { transform: t(x + dir * 10, 50, `rotate(${dir * 120}deg) scale(.7)`), opacity: 0 }
      ], { duration: 800, easing: 'ease-in' });
      smash(shield, 8, -1);
      await animate(blast, [{ transform: t(6, 0) }, { transform: t(26, 0) }], { duration: 180, easing: 'linear' });
      shake(); flash('rgba(191,227,245,.7)', 350); ring(28, 0, '#bfe3f5', 0, 16);
      smash(mirror, 28, 1);
      await animate(blast, [{ transform: t(26, 0) }, { transform: t(48, 0, 'scale(1.5)'), opacity: 0 }], { duration: 200, easing: 'linear' });
      shake(); flash('rgba(192,57,43,.8)', 500);
      ring(50, 0, '#c0392b', 0, 24); ring(50, 0, '#f0b93a', 150, 24);
      await animate(target, [
        { transform: t(50, 0, 'rotate(0)'), opacity: 1 },
        { transform: t(62, 30, 'rotate(100deg)'), opacity: 0 }
      ], { duration: 700, easing: 'ease-in' });
      const zero = text('0');
      zero.style.left = '72%';
      await animate(zero, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 400, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      await animate(skull, [
        { transform: t(-48, -4, 'scale(1)') }, { transform: t(-48, -4, 'scale(1.1)') }, { transform: t(-48, -4, 'scale(1)') }
      ], { duration: 500, iterations: 2 });
    },

    async swap() {
      const a = sprite(ICONS.bank, { size: 20, x: -32 });
      const b = sprite(ICONS.coin, { size: 16, x: 32 });
      const arrows = sprite(ICONS.swap, { size: 26, y: -4 });
      arrows.style.opacity = 0;
      await animate(arrows, [{ opacity: 0, transform: t(0, -4, 'scale(.3)') }, { opacity: 1, transform: t(0, -4, 'scale(1)') }], { duration: 300 });
      const spin = arrows.animate([{ transform: t(0, -4, 'rotate(0)') }, { transform: t(0, -4, 'rotate(360deg)') }], { duration: 900, iterations: 2, easing: 'ease-in-out' });
      running.push(spin);
      await Promise.all([
        animate(a, [{ transform: t(-32, 0) }, { transform: t(0, -32, 'scale(1.1)') }, { transform: t(32, 0) }], { duration: 1200, easing: 'ease-in-out' }),
        animate(b, [{ transform: t(32, 0) }, { transform: t(0, 32, 'scale(1.1)') }, { transform: t(-32, 0) }], { duration: 1200, easing: 'ease-in-out' })
      ]);
      await Promise.all([
        animate(a, [{ transform: t(32, 0) }, { transform: t(0, -32, 'scale(1.1)') }, { transform: t(-32, 0) }], { duration: 1200, easing: 'ease-in-out' }),
        animate(b, [{ transform: t(-32, 0) }, { transform: t(0, 32, 'scale(1.1)') }, { transform: t(32, 0) }], { duration: 1200, easing: 'ease-in-out' })
      ]);
      await wait(300);
    },

    async choose() {
      // Let the real grid show through and spotlight random uncalled squares
      fx.style.background = 'rgba(4,10,18,.35)';
      const open = [...document.querySelectorAll('.cell:not(.called)')];
      const hand = sprite(ICONS.hand, { size: 18, y: -18 });
      animate(hand, [
        { transform: t(-40, -18, 'rotate(-20deg)') }, { transform: t(40, -10, 'rotate(20deg)') },
        { transform: t(-20, 10, 'rotate(-10deg)') }, { transform: t(0, -18, 'rotate(0)') }
      ], { duration: 2400, easing: 'ease-in-out' });
      if (open.length) {
        for (let i = 0; i < 14; i++) {
          const c = open[Math.floor(Math.random() * open.length)];
          c.classList.add('scan');
          await wait(90 + i * 12);
          c.classList.remove('scan');
        }
      } else {
        await wait(2000);
      }
      const q = text('?');
      q.style.top = '30%';
      await animate(q, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(3) rotate(-20deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(0)' }], { duration: 500, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      await wait(1400);
    },

    async shield() {
      const sh = sprite(ICONS.shield, { size: 32, x: 10 });
      await animate(sh, [
        { transform: t(10, -90, 'rotate(-20deg)') },
        { transform: t(10, 0, 'rotate(0)') }
      ], { duration: 500, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      shake();
      for (let i = 0; i < 3; i++) {
        const y = [-14, 6, -4][i];
        const ball = sprite(ICONS.cannonball, { size: 7, x: -80, y });
        await animate(ball, [{ transform: t(-80, y) }, { transform: t(-6, y) }], { duration: 380, easing: 'ease-in' });
        ring(-4, y, '#f0b93a', 0, 10);
        animate(sh, [{ transform: t(10, 0) }, { transform: t(14, 0, 'scale(1.06)') }, { transform: t(10, 0) }], { duration: 200 });
        animate(ball, [
          { transform: t(-6, y) },
          { transform: t(-50, y - 40, 'rotate(-400deg)'), opacity: .8 },
          { transform: t(-90, y + 70, 'rotate(-720deg)'), opacity: 0 }
        ], { duration: 900, easing: 'ease-out' });
      }
      await wait(900);
    },

    async mirror() {
      const m = sprite(ICONS.mirror, { size: 28, x: 28 });
      await animate(m, [{ transform: t(28, 0, 'scale(0) rotate(-90deg)') }, { transform: t(28, 0, 'scale(1) rotate(0)') }], { duration: 500, easing: 'cubic-bezier(.2,1.5,.4,1)' });
      const attacker = sprite(ICONS.rob, { size: 22, x: -50, y: 4 });
      animate(attacker, [{ transform: t(-90, 4) }, { transform: t(-50, 4) }], { duration: 500 });
      await wait(500);
      const ball = sprite(ICONS.cannonball, { size: 7, x: -38, y: 0 });
      await animate(ball, [{ transform: t(-38, 0) }, { transform: t(20, -4) }], { duration: 600, easing: 'ease-in' });
      flash('rgba(191,227,245,.8)', 350);
      ring(22, -4, '#bfe3f5', 0, 14);
      animate(m, [{ transform: t(28, 0) }, { transform: t(32, 0, 'rotate(8deg)') }, { transform: t(28, 0) }], { duration: 250 });
      await animate(ball, [{ transform: t(20, -4) }, { transform: t(-50, 2, 'scale(1.3)') }], { duration: 450, easing: 'ease-in' });
      shake();
      ring(-50, 2, '#c0392b', 0, 20);
      await animate(attacker, [
        { transform: t(-50, 4, 'rotate(0)'), opacity: 1 },
        { transform: t(-70, 40, 'rotate(-90deg)'), opacity: 0 }
      ], { duration: 900, easing: 'ease-in' });
      await wait(500);
    },

    async bomb() {
      const b = sprite(ICONS.bomb, { size: 30 });
      const spark = b.querySelector('.spark');
      spark.style.transformOrigin = '86px 14px';
      const flicker = spark.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: .3, transform: 'scale(1.4)' }], { duration: 120, iterations: Infinity, direction: 'alternate' });
      running.push(flicker);
      await animate(b, [
        { transform: t(0, 0, 'scale(1)') }, { transform: t(0, 0, 'scale(1.06)') }, { transform: t(0, 0, 'scale(1)') },
        { transform: t(0, 0, 'scale(1.1)') }, { transform: t(0, 0, 'scale(1)') }, { transform: t(0, 0, 'scale(1.2)') }
      ], { duration: 1500, easing: 'ease-in' });
      flicker.cancel();
      flash('#fff', 600);
      shake();
      animate(b, [{ transform: t(0, 0, 'scale(1.2)'), opacity: 1 }, { transform: t(0, 0, 'scale(3)'), opacity: 0 }], { duration: 250 });
      const boom = sprite(`<svg viewBox="0 0 100 100"><path d="M50 2 L60 30 L88 14 L72 42 L98 52 L70 60 L84 88 L56 72 L46 98 L40 70 L10 86 L28 58 L2 46 L30 38 L14 10 L42 28 Z" fill="#f39c12" stroke="#c0392b" stroke-width="4"/><circle cx="50" cy="50" r="18" fill="#f9e79f"/></svg>`, { size: 50 });
      ring(0, 0, '#f39c12', 0, 40); ring(0, 0, '#c0392b', 150, 40);
      await animate(boom, [
        { transform: t(0, 0, 'scale(.2) rotate(0)'), opacity: 1 },
        { transform: t(0, 0, 'scale(1.2) rotate(20deg)'), opacity: 1, offset: .4 },
        { transform: t(0, 0, 'scale(1.4) rotate(30deg)'), opacity: 0 }
      ], { duration: 900 });
      const zero = text('0');
      await animate(zero, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.2)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 400, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      await wait(1000);
    },

    async double() {
      const coins = [];
      const spots = [[-12, 0], [0, -6], [12, 0], [-6, 10], [6, 10]];
      spots.forEach(([x, y], i) => {
        const c = sprite(ICONS.coin, { size: 12, x, y });
        coins.push(c);
        animate(c, [{ transform: t(x, y, 'scale(0)') }, { transform: t(x, y, 'scale(1)') }], { duration: 300, delay: i * 80, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      });
      await wait(800);
      const x2 = text('×2');
      x2.style.top = '18%';
      await animate(x2, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(4) rotate(-15deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)' }], { duration: 350, easing: 'ease-in' });
      shake();
      // every coin splits into two
      spots.forEach(([x, y], i) => {
        const c = sprite(ICONS.coin, { size: 12, x, y });
        animate(c, [{ transform: t(x, y) }, { transform: t(x * 2.6 + (x === 0 ? 26 : 0), y * 1.6 + 6, 'rotate(360deg)') }], { duration: 600, delay: i * 60, easing: 'cubic-bezier(.2,1.4,.4,1)' });
        animate(coins[i], [{ transform: t(x, y) }, { transform: t(x * 2.6 - (x === 0 ? 26 : 0), y * 1.6 - 6, 'rotate(-360deg)') }], { duration: 600, delay: i * 60, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      });
      await wait(800);
      await coinBurst(0, 4, 10, 40, 6);
    },

    async bank() {
      const chest = sprite(ICONS.bank, { size: 30, y: 8 });
      await animate(chest, [{ transform: t(0, 60) }, { transform: t(0, 8) }], { duration: 500, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      const drops = [];
      for (let i = 0; i < 16; i++) {
        const x = rand(-30, 30);
        const c = sprite(ICONS.coin, { size: 7, x, y: -70 });
        drops.push(animate(c, [
          { transform: t(x, -70, 'rotate(0)'), opacity: 1 },
          { transform: t(rand(-6, 6), 4, `rotate(${rand(200, 600)}deg)`), opacity: 1, offset: .9 },
          { transform: t(0, 8, 'scale(.3)'), opacity: 0 }
        ], { duration: 900, delay: i * 70, easing: 'ease-in' }));
      }
      await Promise.all(drops);
      await animate(chest, [{ transform: t(0, 8) }, { transform: t(0, 6, 'scale(1.1, .92)') }, { transform: t(0, 8) }], { duration: 300 });
      const lock = sprite(`<svg viewBox="0 0 100 100"><path d="M30 45 V32 A20 20 0 0 1 70 32 V45" fill="none" stroke="#7a5408" stroke-width="10"/><rect x="20" y="44" width="60" height="48" rx="8" fill="#f1c40f" stroke="#7a5408" stroke-width="5"/><circle cx="50" cy="64" r="7" fill="#7a5408"/><path d="M50 66 V80" stroke="#7a5408" stroke-width="6"/></svg>`, { size: 14, y: -26 });
      await animate(lock, [{ transform: t(0, -60), opacity: 0 }, { transform: t(0, -24), opacity: 1 }], { duration: 400, easing: 'cubic-bezier(.2,1.6,.4,1)' });
      ring(0, -24, '#f0b93a', 0, 16);
      await wait(1100);
    }
  };

  function close() {
    if (fx.hidden) return;
    clearTimeout(closeTimer);
    if (running) running.forEach(a => { try { a.cancel(); } catch (e) {} });
    running = null;
    document.querySelectorAll('.cell.scan').forEach(c => c.classList.remove('scan'));
    fx.hidden = true;
    fx.classList.remove('shake');
    fx.style.background = '';
    stage.innerHTML = '';
    if (onClose) { const cb = onClose; onClose = null; cb(); }
  }

  async function play(id, afterClose) {
    const item = ITEMS.find(i => i.id === id);
    if (!item) return;
    close();
    onClose = afterClose || null;
    stage.innerHTML = '';
    titleEl.textContent = item.name + '!';
    descEl.textContent = item.desc;
    // restart caption animations
    titleEl.style.animation = 'none'; descEl.style.animation = 'none';
    void titleEl.offsetWidth;
    titleEl.style.animation = ''; descEl.style.animation = '';
    fx.hidden = false;
    const mine = running = [];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      sprite(ICONS[id], { size: 30 });
      try { await wait(2200); } catch (e) { return; }
    } else {
      try { await EFFECTS[id](); }
      catch (e) { if (e === CANCEL) return; throw e; }
    }
    if (running === mine) closeTimer = setTimeout(close, 900);
  }

  fx.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  return { play, close, isOpen: () => !fx.hidden };
})();
