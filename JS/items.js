/* The bonus items on every player's sheet, with hand-drawn SVG pictures.
   Each picture uses a 100x100 viewBox so it scales cleanly to any size. */

const ICONS = {
  rob: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M10 62 L90 62 L80 80 Q50 86 20 80 Z" fill="#6b3f1f" stroke="#2b1a0c" stroke-width="3" stroke-linejoin="round"/>
    <path d="M18 70 H82" stroke="#3d2410" stroke-width="2"/>
    <rect x="47" y="14" width="5" height="49" fill="#3d2410"/>
    <path d="M52 18 Q76 30 52 56 Z" fill="#f5ead2" stroke="#2b1a0c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M47 24 Q28 36 47 56 Z" fill="#f5ead2" stroke="#2b1a0c" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M52 8 L70 12 L52 16 Z" fill="#1a1a1a"/>
    <circle cx="60" cy="12" r="1.6" fill="#fff"/>
    <path d="M4 84 Q14 78 24 84 T44 84 T64 84 T84 84 T104 84" fill="none" stroke="#2e86c1" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  kill: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g stroke="#2b1a0c" stroke-width="2.5" stroke-linejoin="round">
      <path d="M20 14 L76 70 L70 76 L14 20 Z" fill="#d9dde3"/>
      <path d="M80 14 L24 70 L30 76 L86 20 Z" fill="#d9dde3"/>
      <rect x="66" y="66" width="12" height="7" transform="rotate(45 72 70)" fill="#c8961d"/>
      <rect x="22" y="66" width="12" height="7" transform="rotate(-45 28 70)" fill="#c8961d"/>
      <path d="M74 76 L86 88" stroke="#6b3f1f" stroke-width="7" stroke-linecap="round"/>
      <path d="M26 76 L14 88" stroke="#6b3f1f" stroke-width="7" stroke-linecap="round"/>
    </g>
  </svg>`,

  gift: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g stroke="#2b1a0c" stroke-width="3" stroke-linejoin="round">
      <rect x="16" y="42" width="68" height="46" rx="3" fill="#c0392b"/>
      <rect x="11" y="30" width="78" height="15" rx="3" fill="#e74c3c"/>
      <rect x="44" y="30" width="12" height="58" fill="#f1c40f"/>
      <path d="M50 30 C36 10 18 18 30 28 Z" fill="#f1c40f"/>
      <path d="M50 30 C64 10 82 18 70 28 Z" fill="#f1c40f"/>
    </g>
  </svg>`,

  ultimate: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g stroke="#1a1a1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 66 L86 92 M86 66 L14 92" stroke-width="9"/>
      <path d="M14 66 L86 92 M86 66 L14 92" stroke="#f5ead2" stroke-width="5"/>
      <path d="M50 8 C26 8 20 26 22 40 C23 48 28 50 30 56 L30 64 L70 64 L70 56 C72 50 77 48 78 40 C80 26 74 8 50 8 Z" fill="#f5ead2"/>
    </g>
    <circle cx="38" cy="38" r="8" fill="#1a1a1a"/>
    <circle cx="62" cy="38" r="8" fill="#1a1a1a"/>
    <path d="M50 46 L45 54 H55 Z" fill="#1a1a1a"/>
    <path d="M38 58 V64 M46 58 V64 M54 58 V64 M62 58 V64" stroke="#1a1a1a" stroke-width="2.5"/>
  </svg>`,

  swap: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g fill="none" stroke="#1f6fb2" stroke-width="9" stroke-linecap="round">
      <path d="M78 40 A30 30 0 0 0 26 30"/>
      <path d="M22 60 A30 30 0 0 0 74 70"/>
    </g>
    <path d="M14 22 L34 18 L30 40 Z" fill="#1f6fb2"/>
    <path d="M86 78 L66 82 L70 60 Z" fill="#1f6fb2"/>
  </svg>`,

  choose: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="40" fill="#f5ead2" stroke="#2b1a0c" stroke-width="6"/>
    <path d="M66 36 A20 20 0 1 0 66 64" fill="none" stroke="#2b1a0c" stroke-width="9" stroke-linecap="round"/>
  </svg>`,

  shield: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 6 L86 18 C86 52 74 78 50 94 C26 78 14 52 14 18 Z" fill="#1f4e79" stroke="#0e2a44" stroke-width="4" stroke-linejoin="round"/>
    <path d="M50 16 L76 25 C76 52 67 71 50 84 Z" fill="#2e75b6"/>
    <path d="M50 30 V70 M34 46 H66" stroke="#f1c40f" stroke-width="7" stroke-linecap="round"/>
  </svg>`,

  mirror: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M46 64 L36 92 Q40 96 46 94 L56 66 Z" fill="#6b3f1f" stroke="#2b1a0c" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="56" cy="36" rx="28" ry="30" fill="#c8961d" stroke="#2b1a0c" stroke-width="3"/>
    <ellipse cx="56" cy="36" rx="21" ry="23" fill="#bfe3f5"/>
    <path d="M44 24 Q50 16 60 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    <path d="M42 36 L50 28" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  </svg>`,

  bomb: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="44" cy="60" r="32" fill="#1f1f1f"/>
    <circle cx="34" cy="50" r="8" fill="#555"/>
    <rect x="52" y="22" width="16" height="14" rx="2" transform="rotate(40 60 29)" fill="#3a3a3a"/>
    <path d="M66 24 Q72 10 84 14" fill="none" stroke="#8a6a3a" stroke-width="4" stroke-linecap="round"/>
    <g class="spark" stroke="#f39c12" stroke-width="3.5" stroke-linecap="round">
      <path d="M86 4 V10 M86 18 V24 M76 14 H80 M92 14 H96 M79 7 L82 10 M93 7 L90 10 M79 21 L82 18 M93 21 L90 18"/>
    </g>
  </svg>`,

  double: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="#f1c40f" stroke="#a8780e" stroke-width="5"/>
    <circle cx="50" cy="50" r="34" fill="none" stroke="#a8780e" stroke-width="2.5" stroke-dasharray="4 4"/>
    <text x="50" y="64" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="40" fill="#5a3d06">×2</text>
  </svg>`,

  bank: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g stroke="#2b1a0c" stroke-width="3" stroke-linejoin="round">
      <path d="M12 46 H88 V86 H12 Z" fill="#8b5a2b"/>
      <path d="M12 46 C12 22 88 22 88 46 Z" fill="#a0692f"/>
      <path d="M12 46 H88" stroke-width="4"/>
      <path d="M26 30 V86 M74 30 V86" stroke="#c8961d" stroke-width="6"/>
      <rect x="42" y="40" width="16" height="20" rx="3" fill="#f1c40f"/>
    </g>
    <circle cx="50" cy="48" r="3" fill="#2b1a0c"/>
    <path d="M50 50 V55" stroke="#2b1a0c" stroke-width="3"/>
  </svg>`,

  hand: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M40 92 C28 92 22 84 22 72 L22 52 C22 47 30 46 30 52 L30 60 L32 60 L32 14 C32 6 44 6 44 14 L44 46 L46 46 L46 40 C46 33 57 33 57 40 L57 48 L59 48 L59 44 C59 37 70 37 70 44 L70 52 L72 52 L72 50 C72 44 82 44 82 50 L82 70 C82 84 74 92 62 92 Z"
      fill="#f5d0a9" stroke="#2b1a0c" stroke-width="3.5" stroke-linejoin="round"/>
  </svg>`,

  coin: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="#f1c40f" stroke="#a8780e" stroke-width="6"/>
    <circle cx="50" cy="50" r="30" fill="none" stroke="#a8780e" stroke-width="3"/>
    <path d="M42 38 L58 38 M50 30 V70 M42 62 H58" stroke="#a8780e" stroke-width="5" stroke-linecap="round"/>
  </svg>`,

  cannonball: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="40" fill="#2a2a2a"/>
    <circle cx="36" cy="36" r="10" fill="#666"/>
  </svg>`,

  trophy: `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g stroke="#7a5408" stroke-width="3" stroke-linejoin="round">
      <path d="M26 10 H74 V36 C74 52 62 62 50 62 C38 62 26 52 26 36 Z" fill="#f1c40f"/>
      <path d="M26 18 H12 C12 36 20 42 30 44" fill="none" stroke-width="5"/>
      <path d="M74 18 H88 C88 36 80 42 70 44" fill="none" stroke-width="5"/>
      <path d="M44 62 H56 V76 H44 Z" fill="#d4a017"/>
      <path d="M30 76 H70 V90 H30 Z" fill="#8b5a2b"/>
    </g>
  </svg>`
};

/* group: "attack" items are the ones marked with the pointing hand on the
   sheet (shout out and pick a target); "self" happen to you; "defence" are kept. */
const ITEMS = [
  { id: 'rob',      name: 'Rob',           desc: "Rob someone's cash",           group: 'attack'  },
  { id: 'kill',     name: 'Kill',          desc: "Someone's cash goes to 0",     group: 'attack'  },
  { id: 'gift',     name: 'Gift',          desc: 'Give someone 1000',            group: 'attack'  },
  { id: 'ultimate', name: 'Ultimate Kill', desc: 'A kill no Shield or Mirror can stop', group: 'attack'  },
  { id: 'swap',     name: 'Swap',          desc: 'Swap cash with someone',       group: 'attack'  },
  { id: 'choose',   name: 'Choose',        desc: 'Choose the next square',       group: 'attack'  },
  { id: 'bomb',     name: 'Bomb',          desc: 'YOUR cash goes to 0',          group: 'self'    },
  { id: 'double',   name: 'Double',        desc: 'Double your cash',             group: 'self'    },
  { id: 'bank',     name: 'Bank',          desc: 'Bank your cash. Safe!',        group: 'self'    },
  { id: 'shield',   name: 'Shield',        desc: 'Block an attack',              group: 'defence' },
  { id: 'mirror',   name: 'Mirror',        desc: 'Bounce an attack back',        group: 'defence' }
];
