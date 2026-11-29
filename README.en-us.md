# Block Rush

An original arcade block game built with React 19, TypeScript, Vite and Canvas 2D. No backend, accounts, external images or audio.

## Running locally

Requires Node.js 22.12+ (or a newer version compatible with Vite and Vitest).

```sh
npm install
npm run dev
```

Open the address displayed by Vite. To validate:

```sh
npm test
npm run typecheck
npm run build
```

`dist/` contains the static production build. The build is not deployed automatically.

## Gameplay

- 10 × 20 board, with two hidden entry lines.
- Seven pieces, 7-bag distribution, SRS rotation in both directions and I-specific wall kicks.
- Preview of the next five pieces, hold once per piece placed, and a ghost piece showing where the active piece will land.
- Gravity of `max(60, 1000 × 0.8^(level − 1))` milliseconds per cell.
- Lock after 500 ms in contact with floor. Movements and valid rotations while supported renew this deadline up to 15 times per piece; dropping does not renew the deadline.
- Cleared lines flash for 160 ms; next piece enters after animation.
- Game over when blocking entry or blocks remain in hidden lines after line removal.
- Game pauses when losing focus or hiding tab. Time only counts active play.

## Scoring

| Action | Points |
| --- | --- |
| Single-line clear | 100 × level |
| Two-line clear | 300 × level |
| Three-line clear | 500 × level |
| Four-line clear | 800 × level |
| Combo | 50 × combo index × level |
| Soft drop | 1 per cell |
| Hard drop | 2 per cell |

The first clear has combo index 0; the second consecutive clear, 1; the third, 2. Placing a piece without clearing lines ends the combo. Scoring uses the level before the level-up. The level starts at 1 and increases every 10 lines. No T-spin or back-to-back bonuses.

## Controls

| Key | Action |
| --- | --- |
| ← / → | Move |
| ↓ | Soft drop |
| ↑ / X | Clockwise rotation |
| Z | Counter-clockwise rotation |
| Space | Hard drop |
| C / Shift | Hold |
| P / Esc | Pause or resume |
| R | Restart, with confirmation during a game |
| Enter | Start on main menu or after game over |

Keyboard uses its own repetition: DAS 150 ms, ARR 40 ms, soft drop every 35 ms. Last pressed direction takes priority. Game prevents scrolling via control keys. Mobile devices have touch buttons and repetition while held.

## Structure

```text
src/
  game/
    types.ts           Shared contracts and colors
    pieces.ts          Shapes, rotation, SRS tables and 7-bag
    engine.ts          Board, collisions, time, score and state
    input.ts           DAS/ARR repetition clock
    renderer.ts        Canvas drawing, silhouette and effects
    *.test.ts          Rule and input tests
  services/
    audio.ts           Original synthesis via Web Audio API
    storage.ts         Preferences, high score and persistent stats
    storage.test.ts    Invalid data and unavailable storage
  components/
    PiecePreview.tsx   Piece thumbnails
  useGame.ts           React integration, events, focus and rAF loop
  App.tsx              Interface, screens and controls
  style.css            Themes and responsive layout
```

The engine does not use the DOM or React and accepts an injected source of randomness. Updates receive elapsed time in milliseconds. The game loop caps each frame's time step at 100 ms to avoid jumps after stalls. No background simulation.

## Persistence and audio

LocalStorage key: `block-rush.v1`. Saves high score, finished games, lines, pieces, total play time, sound, theme and DAS/ARR parameters. High scores are saved during play; totals are consolidated on game end, restart or leaving the page. Corrupted storage, blocked storage and space limits do not interrupt game play. An in-progress game is not restored after reload.

Sounds are synthesized and released only after user interaction. Can be silenced in the header; choice is saved. Browsers without Web Audio remain silent.

## Validation and limits

Automated tests cover distribution, limits, collisions, rotation and kicks, gravity, lock delay and renewal limits, hold, silhouette, clears, combos, levels, game over, pause, determinism and persistence. The build checks types before packaging.

Visual and functional validation in a real browser remains pending in this session because the browser service is unavailable. Audio on real devices, multi-touch gestures and cross-browser compatibility have not been verified. No guarantee of absence of console errors without this execution.
