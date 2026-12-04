# Color Match

Lock a color, then tap when the active sector matches it. Each success turns the wheel and makes the colors change faster. Match all nine sectors to win; a wrong tap ends the run.

A standalone browser recreation of my original Unity game. The wheel, branding and interface use SVG/CSS. Sound effects are generated with Web Audio. The runtime requires about 24KB before compression, with no raster images, game engine download, external dependencies or account services. There is no login, leaderboard, high-score system or saved game data.

## Play

- Start a game, then tap the wheel or Match button to lock the first color.
- Wait for that same color before tapping again. Names accompany the colors.
- Use Space/Enter, mouse or touch.
- Rounds cannot be paused. Switching tabs or hiding the page ends the active round; returning never resumes a frozen color.
- Sound can be muted. Reduced-motion preferences remove wheel transitions.

[Play Color Match](https://jaimegonzalezjr.com/games/colormatch/)

## Run and test

A current Node.js version can serve the source directly. No installation or build is needed to play locally.

```sh
npm run dev
npm test
```

Open `http://127.0.0.1:3190`. For browser tests:

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

`npm run icons` regenerates the nine-segment SVG favicon and matching inline brand mark using Node alone.

## Original mechanics

The C# controller is preserved in `reference/spinController.cs`; `reference/rules.json` records values verified against the original Unity scene. The palette has eight colors, while the wheel has nine sectors. The initial interval is 1000ms and drops by 82ms per match. A cycle avoids the last three colors. Matching clears that history but does not reset the pending timer, so the next sector waits for the next tick. The browser version preserves these rules and stops cleanly at nine matches.

The game-state module is independent of the SVG renderer and clock. Node tests cover locking, color history, failure, winning, speed and interruptions. Browser tests exercise actual controls, complete win/loss runs, pending-timer preservation, interrupted rounds, reduced motion, phone layout and the absence of external service requests. Browser tests use controlled clocks and a deterministic random fixture.
