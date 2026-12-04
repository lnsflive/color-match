---
name: "Viewport Color Match play"
overview: "Use branding related to the game and restore side color guides while keeping ready and gameplay states inside the viewport."
todos:
  - id: layout
    content: "Center the wheel between current-color handles and move instructions into a dialog"
    status: completed
  - id: identity
    content: "Use a wheel-and-handles favicon, a simple wordmark and brighter dark game colors"
    status: completed
  - id: verify
    content: "Verify viewport fit, game rules, handles, color visibility and modal interaction"
    status: completed
  - id: deliver
    content: "Deploy reviewed source and stage updated real gameplay captures"
    status: completed
isProject: true
---

# Viewport Color Match play

The game occupies the viewport before and after Start, without a separate scrolling introduction or side instruction panel.

## Outcome

Version 1.2.0 is deployed. Seven model tests and twenty-one browser tests pass, with independent review approval and zero accessibility violations on the ready screen, play screen and instructions dialog. Production checks confirmed no scrolling at four desktop, phone and landscape sizes. Real gameplay captures include a purple-target win and remain staged for owner review.

## Current state

2026-12-04, version 1.2.0 on main. The wheel is centered between side handles, the locked target is named inside its hub, and compact controls remain below. The header uses a simple wordmark and the favicon uses the game’s wheel and handles. The original logo was a reference for game-related identity, not a restoration request. Purple and blue are lightened for the dark background. Seven rules tests and twenty-one browser tests pass. Independent review and live viewport checks passed. Accessibility scans of the ready screen, play state and help dialog report no violations.

## Contracts

The original C# controller sets the side panel to the current cycling color. The browser handles do the same, keeping the last matching color while the next sector awaits its pending tick. The original palette remains recorded in reference/rules.json; presentation colors preserve the eight color names while improving dark-background visibility. Rounds still cannot pause. Opening instructions ends a live round, and hiding the page also ends it. The native dialog traps focus and restores it on close. Game keyboard shortcuts do not operate behind that dialog.

No-scroll browser coverage includes 1440x1000, 390x844, 320x568 and 844x390, in both idle and playing states. New gameplay captures remain staged until owner review, as required in chat.
