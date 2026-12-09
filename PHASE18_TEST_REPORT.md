# Bass Bounce — Phase 18 Test Report

**Date:** 2026-12-09  
**Scope:** Player physics, collisions, objectives, progression, persistence, HUD, menu, and result-state behavior.

## Results

| Area | Test | Result |
| --- | --- | --- |
| Player | Horizontal movement responds to left/right input | PASS |
| Player | Gravity increases downward velocity while airborne | PASS |
| Player | Grounded bass pulse launches the player upward | PASS |
| Player | Falling player lands on the floor/platform | PASS |
| Player | World boundaries clamp the player to the playable area | PASS |
| Collisions | Platform sweep collision and grounded platform detection | PASS |
| Collisions | Static spike collision reduces energy and applies hit response | PASS |
| Collisions | Moving orb crossing the player is detected | PASS — fixed during Phase 18 |
| Collisions | Level 2 target pulse detection | PASS |
| Level 1 | Pulse-launch and both-step objectives track independently | PASS |
| Level 1 | Destination completion is blocked until all objectives are complete | PASS |
| Level 2 | One precise pulse can activate both targets from the target pad | PASS |
| Level 2 | Destination completion is blocked until dual-target completion | PASS |
| Progression | Level 2 is locked initially | PASS |
| Progression | Restarting Level 1 does not unlock Level 2 | PASS |
| Progression | Direct locked-level access returns no playable level | PASS |
| Progression | Valid Level 1 completion unlocks Level 2 | PASS |
| Persistence | Unlocked levels, completed levels, scores, and best times restore after reload | PASS |
| Persistence | Corrupt or non-sequential save data is rejected and canonicalized | PASS |
| Persistence | Reset progress requires confirmation and returns to Level 1 only | PASS |
| UI | Score, timer, level, objective progress, and pulse status update live | PASS |
| UI | Timer expiry transitions the game into game-over state | PASS — fixed during Phase 18 |
| UI | Pause/resume and result-state controls are present and wired | PASS |
| UI | Retry resets the active run without changing campaign records | PASS by state/progression integration check |

## Fixes made during testing

### Moving hazard tunneling

The relative swept-AABB check translated the player twice, which could miss an orb crossing the player between frames. The collision now sweeps the player against the hazard's previous position using relative displacement.

### Countdown expiry

The timer previously reached `00:00` without changing game state. `gameState.advance()` now transitions to `gameover` when a configured level timer expires, and the engine skips another physics step after expiry.

## Test evidence

- Node-based deterministic checks passed for player movement, gravity, launch, landing, boundary clamping, static hazards, moving hazards, target activation, objective completion, progression validation, persistence, corruption recovery, and reset behavior.
- Browser smoke check passed for the main menu, locked Level 2 state, reset confirmation, Level 1 launch, live score update (`000100` after one pulse), objective progress (`1/3`), pulse cooldown state, and timer decrement.
- JavaScript syntax checks and editor diagnostics reported no errors.

## Remaining issues

- No automated browser test runner is configured; result-screen and full physical route completion were verified through state-level checks and browser smoke testing rather than a repeatable end-to-end script.
- Audio output quality and visual feel remain hardware/display dependent and should receive a short human playtest pass with sound enabled.

