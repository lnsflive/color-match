# Color Match

Lock a color, then tap when the active sector matches it. Each success turns the wheel and makes the colors change faster. Match all nine sectors to win; a wrong tap ends the run.

<p align="center">
  <a href="screenshots/gameplay-desktop.png"><img src="screenshots/gameplay-desktop.png" width="75%" alt="Desktop gameplay with four purple sectors matched and blue side color guides"></a>
  <a href="screenshots/gameplay-phone.png"><img src="screenshots/gameplay-phone.png" width="22%" alt="Phone gameplay with three cyan sectors matched and orange side color guides"></a>
</p>

[Play Color Match](https://jaimegonzalezjr.com/games/colormatch/)

A standalone browser recreation of my original Unity game. The wheel, side handles, favicon and interface use SVG/CSS. Sound effects are generated with Web Audio. The runtime requires about 22KB before compression, with no raster images, game engine download, external dependencies or account services. There is no login, leaderboard, high-score system or saved game data.

## Play

- Start a game, then tap the wheel or Match button to lock the first color.
- Wait for that same color before tapping again. Names accompany the colors.
- Use Space/Enter, mouse or touch.
- Rounds cannot be paused. Switching tabs or hiding the page ends the active round; returning never resumes a frozen color.
- Sound can be muted. Reduced-motion preferences remove wheel transitions.
- The wheel and current-color side handles fill the available viewport. Ready and playing screens fit without scrolling on desktop and phones.
- Your locked target stays named inside the hub. Side handles show the current changing color.
- How to play opens instructions in a dialog. Opening it during play ends the round.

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

`npm run icons` generates a simplified wheel favicon with broad lime and cyan arcs for readability at tab-icon sizes. The header uses a simple text wordmark.

## Original mechanics

The C# controller is preserved in `reference/spinController.cs`; `reference/rules.json` records values verified against the original Unity scene. The palette has eight colors, while the wheel has nine sectors. The original RGB values remain in the reference file; the browser presentation lightens purple and blue so every game color reaches at least 4.5:1 contrast against its dark background. The initial interval is 1000ms and drops by 82ms per match. A cycle avoids the last three colors. Matching clears that history but does not reset the pending timer, so the next sector waits for the next tick. The browser version preserves these rules and stops cleanly at nine matches.

The game-state module is independent of the SVG renderer and clock. Node tests cover locking, color history, failure, winning, speed and interruptions. Browser tests exercise actual controls, complete win/loss runs, pending-timer preservation, interrupted rounds, reduced motion, viewport fit, side-handle color feedback, instructions and the absence of external service requests. Browser tests use controlled clocks and a deterministic random fixture.

## Cover artwork

[Project cover artwork and provenance](docs/cover-art/README.md). Gameplay and application screenshots remain separate from the illustrated cover.
