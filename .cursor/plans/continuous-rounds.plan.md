---
name: "Continuous Color Match rounds"
overview: "Remove freeze-and-match pauses and end interrupted rounds instead of resuming them."
todos:
  - id: timing
    content: "Remove pause controls and terminate hidden-page rounds with an explicit interruption result"
    status: completed
  - id: verify
    content: "Verify full rounds, removed pause shortcuts and hidden-page restart behavior"
    status: completed
  - id: release
    content: "Deploy reviewed changes and update the portfolio description"
    status: in_progress
isProject: true
---

# Continuous Color Match rounds

Every active round requires continuous timing. A player cannot freeze a visible matching color and resume it later.

## Current state

2026-12-04, main after fbc7c29. Manual pause and the P shortcut are removed. Hiding the page ends the run with an interruption explanation, and a new round starts without a remembered target. Regression tests cover this lifecycle. New media is staged separately.

## Contract

Idle and finished rounds remain unaffected by visibility changes. Active hidden rounds cancel their timer and sounds, disable the wheel and offer Play again. Matching retains the original pending deadline during uninterrupted play. The game remains a client-side timing game without accounts or saved scores.
