# Test Plan — SHELL-05 Question timer

| Field | Value |
| --- | --- |
| item | SHELL-05 |
| memo | `doc/work/archive/phase-1/SHELL-05-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/question-timer.spec.js` | Playwright / Edge | Manual start/reset, controlled countdown and expiry, non-interference with hints/answers/navigation, and timer reset across question lifecycle on the real `file://` entry point. |
| `tests/e2e/offline-shell.spec.js` | Playwright / Edge | Existing direct-file Russian shell and no-network baseline. |
| `tests/e2e/quiz-navigation.spec.js` | Playwright / Edge | Existing all-round no-media progression, reveal reset, keyboard controls, focus and display checks. |
| `tests/e2e/media-playback.spec.js` | Playwright / Edge | Existing no-media reachability, exact fallbacks, playback isolation and rejected playback behavior. |

## Happy Path

- On a question entry, the accessible timer reads 0:30 and is idle until the host presses «Старт таймера».
- The timer counts down using Playwright's controlled clock; «Сброс таймера» restores 0:30.
- At 0:00, «Время вышло!» is visible, the current question remains selected, and hint and answer remain hidden.
- Navigation and reveal buttons remain usable; entering, revisiting or restarting a round returns the timer to idle at 0:30.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | `renders the Russian five-round shell directly from disk while offline` |
| No-media progression through 57 questions | `starts and traverses all 57 questions in all five rounds from file with no media or network`; `keeps all 57 questions reachable offline when every mapped asset is missing` |
| Exact placeholders and handled image, audio and video errors | Existing media playback tests for corrupt image/audio/video fixtures and rejected replay |
| Clip and background playback isolation | `pauses background music for a question clip and stops that clip on navigation` |
| Hidden answer state across slides and timer expiry | `keeps hints and answers hidden initially and resets them when changing or revisiting questions`; `question timer expiry neither reveals nor advances and leaves host controls usable` |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | Not applicable: duration is fixed and the timer accepts no input. |
| Single element | `question timer stays idle until started and reset restores 30 seconds` checks the single timer state before and after reset. |
| All values equal | Not applicable: there is no collection or value comparison. |
| Maximum realistic size | Existing no-media test traverses all five rounds and 57 questions; new lifecycle test checks resets at navigation and round boundaries. |
| No feasible solution | Not applicable: timer operations have no feasibility solver or external dependency. |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Physical readability from the event viewing distance | Requires the actual display and is reserved for MEDIA-03. |
| Sound or pause/resume | Explicitly out of scope by host approval. |
| OS sleep or a browser process being suspended | The countdown is tab-local and volatile; correctness under process suspension is not an acceptance requirement. |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `npm run test:offline -- --grep "question timer"` | RED — 3 failed as expected | All failures are because the question screen has no timer role or «Старт таймера» control yet; Playwright loaded `file://` and reached those assertions. No syntax or setup failures. |
| 2026-12-17 | `npm run test:offline` | RED — 15 passed, 3 failed as expected | All existing offline, navigation, data and media tests passed. Only the three new timer tests failed because the timer UI is not implemented. |
| 2026-12-17 | `npm run test:offline` | 17 passed, 1 failed | The existing TV display test still expected six buttons; updated its count to include the two new timer controls. |
| 2026-12-17 | `npm run test:offline` | 17 passed, 1 failed | TV-height assertion found the last control 0.11 px below the 720 px viewport; placed timer beside the question counter and tightened compact vertical spacing. |
| 2026-12-17 | `npm run test:offline -- --grep "keeps question controls visible"` | GREEN — 1 passed | Confirmed all question controls fit and are usable at 1280 × 720 with reduced motion. |
| 2026-12-17 | `npm run test:offline` | GREEN — 18 passed | Full offline suite, including timer lifecycle and TV-sized display checks. |
| 2026-12-17 | `npm run test:offline` | GREEN — 18 passed | Repeated as the `/4-close` gate. |
| 2026-12-17 | `node --check script.js`; `node --check tests\e2e\question-timer.spec.js`; `node --check tests\e2e\quiz-navigation.spec.js` | GREEN | No type-check or linter is configured in the project stack instructions. |
