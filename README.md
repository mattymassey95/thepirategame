# The Pirate Game

The host screen for The Pirate Game, a classroom game played on paper. Live at [thepirategame.co.uk](https://thepirategame.co.uk).

Each player has their own randomly filled 7×7 sheet. The host calls squares on this page, and players act on whatever is in that square on their own sheet.

## Features

- **Rules walkthrough**: an animated, step-by-step guide opens on the first visit. Reopen it any time with **Rules**.
- **Game grid**: tap a square to call it. The square just called glows gold and flashes big on screen. Earlier squares get a red X. Tap a called square again to uncheck it.
- **Random square**: picks an uncalled square for you.
- **Bonus items**: tap any item to play its full-screen animation (Rob, Kill, Gift, Ultimate Kill (a kill that a Shield or Mirror can't stop), Swap, Choose, Bomb, Double, Bank, Shield, Mirror).
- **High scores**: when all 49 squares are called, enter names and scores. The top 10 are saved in the browser (localStorage).
- **Print sheets** (`sheets.html`, opens in a new tab): make 1–100 unique A4 player sheets. Each has one of every bonus plus 25 × 200, 10 × 1000, 2 × 3000 and 1 × 5000. There's an optional black & white mode.
- The game in progress is saved too, so refreshing the page won't lose it.

## Files

- `index.html`: page layout
- `CSS/stylesheet.css`: all styling
- `JS/items.js`: item list and SVG pictures
- `JS/effects.js`: full-screen bonus animations
- `JS/rules.js`: animated rules walkthrough
- `JS/scores.js`: high-score table
- `JS/game.js`: grid, calling and unchecking squares, start-up
- `sheets.html`, `CSS/sheets.css`, `JS/sheets.js`: printable sheet generator

No build step. It's plain HTML, CSS and JavaScript.
