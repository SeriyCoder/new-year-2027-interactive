# Test Plan — MEDIA-07 Combined remaining recuts

| Field | Value |
| --- | --- |
| item | MEDIA-07 |
| memo | `doc/work/active/MEDIA-07-memo.md` |
| created | 2026-12-18 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/media-recuts.spec.js` | Playwright (Edge, offline) | Browser-metadata duration (±0.15 s) and video dimensions of `media/r2/10.mp3`, `media/r2/14.mp3`, `media/r4/04.mp4`, `media/r4/04-answer.mp4`; no playback. |
| `tests/e2e/media-playback.spec.js` | Playwright (Edge, offline) | Answer-video swap on reveal, its exact fallback, no autoplay, reset on return; questions without `answerVideo` keep their clip. |
| `tests/e2e/quiz-data.spec.js` | Playwright (Edge, offline) | Round 4 position 4 sample includes the `answerVideo` mapping and description. |

## Happy Path

- Revised clips have the host's cue lengths: 9.561 s, 11.071 s, 21 s and 10 s.
- Revealing the answer on the Harry Potter slide loads `media/r4/04-answer.mp4` into the video player, paused.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | existing `offline-shell.spec.js`; `loads all round records … offline` |
| No-media progression through all questions | existing `keeps all 51 questions reachable offline when every mapped asset is missing` |
| Exact placeholders and handled image, audio and video errors | `swaps to the answer video on reveal without autoplay and resets it on return` (missing answer clip shows exact path and description); existing corrupt-fixture test |
| Clip and background playback isolation | same swap test (no play calls; next slide clears the answer clip); existing background-music tests |
| Hidden answer state across slides and timer expiry | same swap test (return shows question clip with answer hidden); existing navigation and timer tests |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | Not applicable: the swap only reacts to an existing optional field. |
| Single element | Not applicable. |
| All values equal | Not applicable. |
| Maximum realistic size | Full 51-question no-media traversal (existing). |
| No feasible solution | Missing answer clip: fallback with exact path, text answer still visible (swap test). Question without `answerVideo`: clip unchanged on reveal (swap test). |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Audible content, cue accuracy by ear, feather lift on screen | Host review and frame inspection; automated tests must not play event media. |
| Full stream decode | Checked with FFmpeg `-xerror` during implementation and recorded in the memo. |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-18 | `npx playwright test` | 6 failed, 35 passed | Red for the intended reasons: durations 7/7/15 s (differences 2.561, 4.071, 6 s); `04-answer.mp4` missing (MEDIA_ERR_SRC_NOT_SUPPORTED); `answerVideo` absent in data; reveal keeps `media/r4/04.mp4`. |
| 2026-12-18 | `node --check script.js`; `node --check data.js` | Clean | No lint or type-check tooling exists in the project. |
| 2026-12-18 | `npx playwright test` (twice) | 41 passed, 41 passed | Green after installing the recuts and the answer-video swap. |
| 2026-12-18 | `node --check script.js`; `node --check data.js`; `npx playwright test` | Clean; 41 passed | Close gate. |
