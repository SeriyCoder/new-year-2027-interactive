# Test Plan — SHELL-09 Quiz question wording

| Field | Value |
| --- | --- |
| item | SHELL-09 |
| memo | `doc/work/active/SHELL-09-memo.md` |
| created | 2026-12-18 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/quiz-data.spec.js` | Playwright, Edge, offline | Approved exact prompts and question 10 fields; existing hints, answers and media mappings in the affected samples |
| `tests/e2e/quiz-navigation.spec.js` | Playwright, Edge, offline | Question 10 presentation and separate reveals with a synthetic unavailable video; reset after navigation |
| `tests/e2e/media-playback.spec.js` | Playwright, Edge, offline | Existing no-media, fallback and playback regression coverage |
| `tests/e2e/offline-shell.spec.js` | Playwright, Edge, offline | Existing direct-file shell and no-network coverage |
| `tests/e2e/question-timer.spec.js` | Playwright, Edge, offline | Existing expiry and reveal-state coverage |

## Happy Path

- The representative-record test requires each approved prompt, the exact new
  question 10 hint and answer, and unchanged media paths and descriptions.
- The new question 10 UI test checks the exact prompt, hint and answer in the
  direct-file page, including hidden-before-reveal and reset-on-revisit states.

## Offline Playability

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | `renders the Russian five-round shell directly from disk while offline` |
| No-media progression through all questions | `keeps all 51 questions reachable offline when every mapped asset is missing` |
| Exact placeholders and handled image, audio and video errors | `shows source-described fallbacks for corrupt image, audio, and video fixtures`; the new parking-question test checks the exact video path and description |
| Clip and background playback isolation | Existing `uses native audio controls and an explicit replay action without autoplay`, `keeps the music and video rounds free of background music`, and `swaps to the answer video on reveal without autoplay and resets it on return` |
| Hidden answer state across slides and timer expiry | `keeps hints and answers hidden initially and resets them when changing or revisiting questions`; `question timer expiry neither reveals nor advances and leaves host controls usable`; the new parking-question test |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | Not applicable: editing fixed authored records, not accepting input |
| Single element | Not applicable: no collection-handling logic changes |
| All values equal | Not applicable: no comparison or aggregation logic changes |
| Maximum realistic size | Existing 51-question offline navigation and data tests |
| No feasible solution | Existing missing-media traversal and the new unavailable-video test |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Factual accuracy of authored answers | Outside the approved scope; the host supplied the replacement answer |
| Full live-site gameplay | Focused live checks and a complete live data comparison were performed; a full live rehearsal was not |
| TV/HDMI readability | Requires host rehearsal on the intended display; automated tests are not a substitute |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-18 | `npx playwright test` | RED: 2 failed, 40 passed; exit 1 | Representative-record test finds the old Round 2 question 20 wording. The new UI test reaches Round 4 question 10 with unavailable video and reports the old prompt, hint and answer instead of the approved text. All other tests passed. |
| 2026-12-18 | `npx playwright test` | GREEN: 42 passed; exit 0 | All offline regression tests and the revised question's unavailable-video reveal test passed. |
| 2026-12-18 | `node --check` on local and release `data.js` | GREEN: both exit 0 | The two data files have identical SHA-256 hashes. The project defines no separate type-check or lint command. |
| 2026-12-18 | GitHub Pages browser check | PASS, focused | After the host pushed commit `22ea0ef`, opened the public site, checked revised Round 4 questions 1 and 10, question 10's hint and answer, and video metadata. Other revised slides and actual video playback were not checked in this live smoke. |
| 2026-12-18 | `npx playwright test` | GREEN: 42 passed; exit 0 | Full suite rerun for close. |
| 2026-12-18 | `node --check` on local and release `data.js` | GREEN: both exit 0 | No separate type-check or lint command is configured. |
| 2026-12-18 | HTTPS comparison of live and release `data.js` | PASS | HTTP 200; complete file matches the release copy after normalizing line endings. The four local and release runtime text files have matching SHA-256 hashes. |
