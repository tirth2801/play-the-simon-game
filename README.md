# Simon Game

A modern take on the classic Simon memory game. Watch the pattern, repeat it, and see how long you can keep up.

<p align="center">
  <img src="docs/screenshots/start-light.png" alt="Simon start screen, light theme" width="300">
  <img src="docs/screenshots/start-dark.png" alt="Simon start screen, dark theme" width="300">
</p>

## Features

- The full sequence replays each round, and playback speeds up at levels 6, 10, and 14.
- Play with the mouse, touch, or the keyboard (<kbd>Q</kbd> <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> or <kbd>1</kbd>–<kbd>4</kbd>). Any key starts a game.
- Light and dark themes. The game follows your system setting until you pick one with the sun/moon button.
- Your best score, mute setting, and theme choice are saved in the browser.
- Works on phones and desktops, follows `prefers-reduced-motion`, and announces game status to screen readers.

| Theme | Watching the sequence | Your turn | Game over |
| --- | --- | --- | --- |
| Light | ![Red pad lit during sequence playback, light theme](docs/screenshots/playback-light.png) | ![Player's turn at level 3 with two steps to go, light theme](docs/screenshots/your-turn-light.png) | ![Game over screen with Play again button, light theme](docs/screenshots/game-over-light.png) |
| Dark | ![Red pad lit during sequence playback, dark theme](docs/screenshots/playback-dark.png) | ![Player's turn at level 3 with two steps to go, dark theme](docs/screenshots/your-turn-dark.png) | ![Game over screen with Play again button, dark theme](docs/screenshots/game-over-dark.png) |

## Tech stack

- [Vite](https://vite.dev) + [React 19](https://react.dev) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) for tests
- [oxlint](https://oxc.rs) for linting

## Getting started

Requires Node.js 22.12 or newer.

```bash
npm install
npm run dev        # start the dev server
npm test           # run the tests once
npm run lint       # lint
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
```

The build uses a relative base path, so you can host `dist/` from any folder. Pushes to `master` build and deploy the game to GitHub Pages through `.github/workflows/deploy.yml` (Pages source must be set to "GitHub Actions").

## Project layout

```
src/
  game/logic.ts      Pure game state machine (reducer) and timing rules
  game/useSimon.ts   Hook that runs sequence playback and round timing
  game/audio.ts      Preloaded sound effects with mute support
  components/        Board, pads, and mute button
public/sounds/       Original sound effects
```
