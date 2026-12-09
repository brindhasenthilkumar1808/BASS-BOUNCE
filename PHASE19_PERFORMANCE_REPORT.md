# Phase 19 — Performance and UI Optimization

## Changes implemented

- Reused the input state object returned each frame instead of allocating a new object on every input read.
- Replaced particle, ring, flash, and pulse-wave `filter()` cleanup with in-place compaction to reduce garbage collection pressure.
- Reused moving-hazard previous bounds during swept collision checks; the collision path no longer spreads a hazard object every test.
- Cached static platform body gradients per canvas context and platform.
- Cached the static sky gradient per canvas context.
- Reused the target activation set so rendering does not rebuild target collections every frame.
- Kept the existing `requestAnimationFrame` loop and clamped frame deltas to 50 ms, including protection against negative deltas after tab visibility changes.
- Preserved listener lifecycle cleanup in the input, menu, audio, and engine modules so reinitialization does not duplicate handlers.

## Verification results

| Area | Result |
| --- | --- |
| JavaScript syntax check | Passed for every file in `src/` |
| Git whitespace check | Passed; only expected line-ending warning from an existing file was reported |
| Moving hazard swept collision | Passed deterministic assertion |
| Level 2 dual-target activation and reset | Passed deterministic assertion |
| Level 2 locked before completion | Passed in browser; locked card rejected activation with an explanatory message |
| Responsive viewport smoke test | Passed at 390×844 and 1440×900 |
| Browser console errors/warnings during reload | None observed |
| Progression behavior | Existing Phase 18 deterministic and browser checks remain the baseline and were not changed |

## Remaining notes

- Audio playback still depends on a user gesture because of browser autoplay policy; the existing audio system handles this gracefully.
- A full hardware-specific FPS profile is still best performed in DevTools on the target device. No heavy dependency or additional runtime profiler was added.
