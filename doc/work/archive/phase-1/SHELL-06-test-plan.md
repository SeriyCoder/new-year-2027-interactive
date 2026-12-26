# Test Plan — SHELL-06 Round 1 tile reveal and adjustable timer

| Field | Value |
| --- | --- |
| item | SHELL-06 |
| memo | `doc/work/archive/phase-1/SHELL-06-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/question-timer.spec.js` | Playwright, offline, installed clock | 40 s default in image rounds, duration select 10–60 s, persistence across image rounds, disabled while running, change after expiry, no timer in Rounds 2 and 4 |
| `tests/e2e/tile-reveal.spec.js` | Playwright, offline, installed clock | Round 1 strips and Round 3 mosaic tile coverage, schedule, random order, reset, navigation, hint, answer, round limit, fallback |
| `tests/e2e/quiz-data.spec.js` | Playwright, offline | Representative question text, paths and YouTube URL mappings |
| `tests/e2e/quiz-navigation.spec.js` | Playwright, offline, installed clock | Answer-image timing, no eager load, reveal, navigation reset and keyboard activation |
| `tests/e2e/media-playback.spec.js` | Playwright, offline | Missing answer image fallback, text answer availability and original-link behavior |

## Happy Path

- Round 1 images open under ten strips and Round 3 images under ten mosaic shapes matching the image box; nothing changes until the timer starts.
- After start: one tile gone at 0.7 s; one tile fading at 6 s; five gone and one fading at 21 s; all gone at expiry (40 s).
- With 60 s selected, the schedule stretches (one gone and one fading at 9 s; all gone at 60 s).
- Duration select defaults to 40, offers 10–60 in 5 s steps, and the choice carries over between image rounds; music and video rounds have no timer.
- The checked Round 3 calendar loads only after answer reveal; the text answer remains readable if that image fails.
- Each Round 2 original link is mapped to its song and opens a new tab only after activation; the short clip pauses then.

## Offline Playability

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | Existing `offline-shell.spec.js`; all new tests run offline from `file://` |
| No-media progression through 51 questions | Existing no-media tests, unchanged |
| Exact placeholders and handled image, audio and video errors | `tiles appear only in round 1 and never cover the missing-image fallback` |
| Clip and background playback isolation | Existing media-playback tests, unchanged |
| Hidden answer state across slides and timer expiry | `question timer expiry neither reveals nor advances…`; `tiles re-cover on reset and navigation…` |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Start pressed twice / no restart | `question timer stays idle until started and reset restores 40 seconds` |
| Duration changed after expiry | `host-selected timer length…` |
| Answer revealed before timer start | `tiles re-cover on reset and navigation, ignore the hint and uncover on the answer` |
| Image missing | `tiles appear only in round 1 and never cover the missing-image fallback` |
| Maximum duration 60 s | `tiles follow a longer selected duration` |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Visual smoothness of fading on the TV | Host check in MEDIA-03 rehearsal |
| Uniform distribution of the random order | Only non-constant order is asserted; a distribution test would be flaky |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `npm run test:offline` | 16 passed, 8 failed | RED as intended: timer still shows 0:30, no «Время» select, no `.reveal-tile` elements. The round/fallback guard passes vacuously before implementation. The three existing timer tests changed from 30 s to 40 s by host requirement, not weakened. |
| 2026-12-17 | `node --check script.js`; `npm run test:offline` | syntax ok; 24 passed | GREEN. No type check or linter is configured. Manual screenshot at 1280 × 720 mid-reveal confirmed tiles cover the image box and the «Время» select fits beside the timer. |
| 2026-12-17 | `npx playwright test tests/e2e/quiz-data.spec.js -g "representative source records" --reporter=line`; `npm run test:offline` | RED: 1 failed; GREEN: 31 passed | Added the Round 2 question 18 Pirates record sample before changing its prompt, hint and answer; it failed against the old content and passed after the update. The full offline suite passed. |
| 2026-12-17 | `npx playwright test -g "checked calendar" --reporter=line`; `npm run test:offline` | RED: 2 failed; GREEN: 33 passed | Round 3 question 4 loads the checked artwork only on answer, restores the plain version on revisit, and reports the exact path and description if the answer artwork fails. The actual JPEG decoded from disk; offline Chromium showed no horizontal overflow at 1280 × 720, 900 × 700 or 375 × 800. |
| 2026-12-17 | `npm run test:offline` | 33 passed | Final SHELL-06 close gate. No type-check or linter scripts are configured. |
