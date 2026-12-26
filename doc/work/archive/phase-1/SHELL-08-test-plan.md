# Test Plan — SHELL-08 Background music seek control

| Field | Value |
| --- | --- |
| item | SHELL-08 |
| memo | `doc/work/archive/phase-1/SHELL-08-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/media-playback.spec.js` | Playwright (Edge, offline) | Background seek slider, hidden slider on missing mix |
| `tests/e2e/quiz-navigation.spec.js` | Playwright (Edge, offline) | Real fullscreen toggle and refusal fallback |

## Happy Path

- `seeks the background mix with a slider without changing mute state`: slider visible and enabled in Round 1, max equals the mix length, readout shows elapsed / total, moving it sets the mix position whether playing or muted, hidden in Round 2.
- `enters and leaves real fullscreen from the button and the F key`: button and `F` enter and leave browser fullscreen; button label follows the state.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | existing `starts and traverses all 51 questions…` |
| No-media progression through 51 questions | existing `starts and traverses all 51 questions…` |
| Exact placeholders and handled image, audio and video errors | `shows the background path without blocking an image round when the mix is missing` (slider hidden) |
| Clip and background playback isolation | existing `keeps the music and video rounds free of background music` |
| Hidden answer state across slides and timer expiry | existing navigation tests; unaffected |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Seeking while muted does not start playback | `seeks the background mix…` |
| Mix missing: no slider | `shows the background path…` |
| Browser refuses fullscreen: F11 guidance, no page error | `falls back to F11 guidance when the browser refuses fullscreen` |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Exact TV-remote ergonomics at viewing distance | Host reports the TV browser is visible and works as intended; no specific remote-at-viewing-distance measurement was recorded. |
| F11 fullscreen itself | Browser chrome, not page behaviour. |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `npx playwright test -g "seeks the background\|real fullscreen\|refuses fullscreen\|mix is missing"` | 2 failed, 2 passed | Red as intended: slider not found; fullscreen not entered. Refusal and missing-mix guards already hold. |
| 2026-12-17 | `npx playwright test` (full offline suite) | 36 passed | Green after implementation; `node --check script.js` passed. |
| 2026-12-17 | Manual: TV's own browser over home Wi-Fi via `tv-server.bat` | Pass (host) | Host reports everything is visible and works as intended on the TV. |
| 2026-12-17 | `node --check script.js`, `node --check data.js`, `node --check tools/tv-server.js` | Green | No separate type-check or linter scripts are configured. |
