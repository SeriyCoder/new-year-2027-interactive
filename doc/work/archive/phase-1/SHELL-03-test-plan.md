# Test Plan — SHELL-03 Round navigation, reveals, and TV presentation

| Field | Value |
| --- | --- |
| item | SHELL-03 |
| memo | `doc/work/archive/phase-1/SHELL-03-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/quiz-navigation.spec.js` | Playwright / Edge | Direct-file navigation, all authored questions, reveal state, keyboard, focus, boundaries, and TV viewport |
| `tests/e2e/offline-shell.spec.js` | Playwright / Edge | Retained Russian entry-point and no-network baseline |
| `tests/e2e/quiz-data.spec.js` | Playwright / Edge | Retained complete source-data and local-path checks |

## Happy Path

- Start every round from the selector and visit all 57 prompts and counters from the real `file://` entry point.
- Reveal a hint and answer deliberately, then verify both are hidden after navigation, returning to the selector, and restarting a round.
- Use keyboard shortcuts for hint, answer, previous/next question, and fullscreen guidance; use the visible fullscreen-guidance control and ensure shortcuts do not fire in a focused text field.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | `starts and traverses all 57 questions in all five rounds from file with no media or network` |
| No-media progression through 57 questions | `starts and traverses all 57 questions in all five rounds from file with no media or network`; `keeps hints and answers hidden initially and resets them when changing or revisiting questions` |
| Exact placeholders and handled image, audio and video errors | Not in SHELL-03 scope; SHELL-04 owns media fallbacks and error handling |
| Clip and background playback isolation | Not in SHELL-03 scope; no media playback is added |
| Hidden answer state across slides and timer expiry | Navigation/revisit reset is covered by `keeps hints and answers hidden initially and resets them when changing or revisiting questions`; timer expiry is not in SHELL-03 scope (SHELL-05) |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | Not applicable: this controller consumes the fixed authored quiz data and does not accept a user-supplied collection |
| Single element | Not applicable: no arbitrary collection input is accepted |
| All values equal | Not applicable: no sorting, ranking, or aggregation is implemented |
| Maximum realistic size | `starts and traverses all 57 questions in all five rounds from file with no media or network` |
| No feasible solution | Not applicable: round navigation always has a question in the authored data |
| First/last question boundary | `preserves native Space activation on focused buttons and does not wrap at round boundaries` |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Missing/corrupt media rendering and exact-path fallback | Media elements and fallback behavior are explicitly deferred to SHELL-04 |
| Clip/background playback isolation | Playback is explicitly deferred to SHELL-04 |
| Timer behavior | Timer behavior is explicitly deferred to SHELL-05 |
| Real TV/HDMI viewing distance | Browser geometry and text-size assertions are a repeatable desktop proxy; release rehearsal is still required on the intended TV |
| Display-device color calibration | Browser tests check a 7:1 text contrast ratio, but cannot calibrate or assess the intended TV panel |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `npm run test:offline` | RED | 5 new navigation tests fail because the static shell has no round-selection buttons; all 4 existing offline/data tests pass. No syntax, browser, or tooling failures. |
| 2026-12-17 | `npm run test:offline` | GREEN | All 9 Playwright tests pass, including traversal of 57 questions, resets, shortcuts, boundaries, focus, reduced motion, TV viewport, and offline checks. The JavaScript instructions define no separate type-check or linter. |
| 2026-12-17 | `npm run test:offline` | GREEN | Close-gate rerun: all 9 Playwright tests pass. |
