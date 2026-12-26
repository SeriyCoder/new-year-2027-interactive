# Test Plan — SHELL-04 Local media controls and fallbacks

| Field | Value |
| --- | --- |
| item | SHELL-04 |
| memo | `doc/work/archive/phase-1/SHELL-04-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/media-playback.spec.js` | Playwright / Edge | All-question no-media progression, exact fallbacks, corrupt fixtures, native controls, explicit replay, rejected playback, and audio isolation |
| `tests/e2e/quiz-navigation.spec.js` | Playwright / Edge | Retained navigation, reveal reset, keyboard, and boundaries |
| `tests/e2e/quiz-data.spec.js` | Playwright / Edge | Retained quiz record and media-path contract |
| `tests/e2e/offline-shell.spec.js` | Playwright / Edge | Retained direct-file and no-network baseline |

## Happy Path

- Open the actual entry point over `file://`, start every round, and reach all 57 questions with every media file absent.
- Read the exact relative path and source description in each missing-media fallback; retain navigation, hint, and answer controls.
- Start the optional background track only on explicit request; start/replay a question clip and confirm the background track pauses and stays paused.
- Navigate away while a question clip is active and confirm it is stopped; no media starts automatically on entry.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | `keeps all 57 questions reachable offline when every mapped asset is missing` |
| No-media progression through 57 questions | `keeps all 57 questions reachable offline when every mapped asset is missing` |
| Exact placeholders and handled image, audio and video errors | `keeps all 57 questions reachable offline when every mapped asset is missing`; `shows source-described fallbacks for corrupt image, audio, and video fixtures`; `shows the exact fallback and avoids unhandled errors when replay is rejected` |
| Clip and background playback isolation | `pauses background music for a question clip and stops that clip on navigation` |
| Hidden answer state across slides and timer expiry | Existing SHELL-03 test verifies reset across slide navigation; no timer exists in SHELL-04 (SHELL-05 owns timer expiry) |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | Not applicable: media rendering consumes the fixed authored quiz records |
| Single element | Not applicable: no arbitrary media collection input is accepted |
| All values equal | Not applicable: media playback does not sort, rank, or aggregate questions |
| Maximum realistic size | `keeps all 57 questions reachable offline when every mapped asset is missing` |
| No feasible solution | Missing and corrupt media are explicitly recoverable; quiz navigation remains possible |
| Browser rejects playback | `shows the exact fallback and avoids unhandled errors when replay is rejected` |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Real event media or source links | Shell-phase restriction; use only synthetic fixtures and verify the host cue sheet separately |
| Actual TV/HDMI codecs, speaker volume, and remote interaction | Requires host-supplied media and the intended device; release rehearsal remains required |
| Timer behavior or scoreboard interaction | Reserved for SHELL-05 |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `node --check tests/e2e/media-playback.spec.js` | GREEN | The new Playwright spec parses without syntax errors. |
| 2026-12-17 | `npm run test:offline` | RED | All 5 new media tests fail because the current question view has no media element/fallback or playback controls; all 9 existing shell, data, and navigation tests pass. No syntax, browser, or tooling failures. |
| 2026-12-17 | `npm run test:offline` | RED | Initial implementation run: 13 passed, 1 failed because the added fallback pushed a control below the 720px viewport. Added a short-height layout adjustment without changing the test. |
| 2026-12-17 | `npm run test:offline -- --grep "TV-sized viewport"` | GREEN | The focused 1280×720 layout and reduced-motion check passes. |
| 2026-12-17 | `npm run test:offline` | GREEN | Final full suite: 14 passed. No separate type-check or linter is defined in the JavaScript instructions. |
| 2026-12-17 | `node --check script.js` | GREEN | Runtime JavaScript syntax is valid. |
| 2026-12-17 | `npm run test:offline` | GREEN | Final rerun after guarding keyboard shortcuts on native media controls: 14 passed. |
| 2026-12-17 | `npm run test:offline` | GREEN | Close-gate rerun: all 14 Playwright tests passed. The package defines no separate type-check or lint command. |
| 2026-12-17 | `node --check script.js` | GREEN | Close-gate JavaScript syntax check passed. |
