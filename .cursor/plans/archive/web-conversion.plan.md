---
name: "Color Match browser conversion"
overview: "Recreate the original nine-segment Unity timing game as a responsive standalone browser game without login or high scores."
todos:
  - id: source
    content: "Verify original rules, palette, assets and runtime appearance"
    status: completed
  - id: game
    content: "Implement pure game rules and a responsive SVG wheel with pointer and keyboard controls"
    status: completed
  - id: verify
    content: "Test timing, win/loss, pause/resume, restart and mobile behavior"
    status: completed
  - id: review
    content: "Review code and stage game-only media for owner approval"
    status: completed
  - id: deliver
    content: "Publish source, preserve the Unity build and deploy the browser game"
    status: completed
isProject: true
---

# Color Match browser conversion

Recreate the nine-sector timing game with a small SVG runtime.

## Outcome

The public browser game is deployed at the original Color Match URL, with the Unity version preserved at a separate archive URL. Source is published in lnsflive/color-match. Six rules tests and fifteen browser tests pass in GitHub CI. Live phone gameplay completed all nine sectors without page errors. Real gameplay captures remain staged outside the public repository for owner review.

## Current state

2026-12-04, main at 46f9265. Source and the live static game are deployed. Independent review and GitHub CI pass. Real gameplay captures are staged for owner review; no new screenshots were published.

## Scope

The user explicitly excludes login and high scores. No auth SDK, account UI, leaderboard or saved-best system. Preserve the original first-tap color lock, nine successful matches, 40-degree wheel steps, speeding cycle and loss on wrong color. Preserve the C# reference and verified palette. The owner authorizes recreating assets; use SVG/CSS graphics and generated Web Audio rather than raster images or downloaded sound assets. Provide pause/resume, sound toggle and keyboard/touch input. Do not publish new screenshots before owner review.

## Evidence

The original spinController sets spinTime to one second, decreases it by .082 seconds per successful tap, locks the first chosen color, clears recent colors after a match and declares a win at nine. Each subsequent cycle avoids the previous three colors. Successful taps do not reset the current timer; a fresh sector waits for the next tick.

## Palette evidence

The original binary Unity scene was parsed read-only. It defines eight colors: red, green, blue, yellow, cyan, magenta, orange and purple. Exact RGB values are preserved in reference/rules.json. No original image, JPEG, sound-file or Unity runtime is required by the browser version.

## Verification

Six Node model tests and fifteen browser tests pass. Browser tests use a controlled clock and random fixture; new gameplay captures will use the real random source and clock. A phone accessibility scan reports no violations. Phone play keeps the wheel, current/target labels and main action inside a 390x844 viewport. Runtime graphics are SVG/CSS, audio is synthesized, no storage or external service is used.
