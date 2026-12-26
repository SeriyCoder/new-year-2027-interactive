# Test Plan — SHELL-02 Transcribe and verify quiz data

| Field | Value |
| --- | --- |
| item | SHELL-02 |
| memo | `doc/work/archive/phase-1/SHELL-02-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/offline-shell.spec.js` | Playwright in installed Edge | Existing offline direct-file shell baseline |
| `tests/e2e/quiz-data.spec.js` | Playwright in installed Edge | Data global, complete record contract, ordered paths, sample transcription, classic script and hidden content |

## Happy Path

- Open the actual root page over `file://` with Playwright's browser context offline.
- Verify five named rounds, counts of 10 / 25 / 7 / 12 / 3, numeric IDs and positions, non-empty source fields, media types, and 57 unique correctly mapped local paths.
- Compare complete representative records from each round, including quotes, the round 4 clip cue and the round 5 emoji.
- Verify the relative classic script is loaded, source hints and answers are not visible on the shell, and no HTTP(S) requests or uncaught page errors occur.
- During implementation, manually compare every record against the five source tables and record the result here.
- Reviewed all five round sections against the source, then independently compared all 57 records and their 228 source-text fields exactly. The two documented editorial markers were excluded; no other text was normalized.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | Existing shell test; `loads all round records with complete fields and exact local media paths offline` |
| No-media progression through 57 questions | No navigation exists yet; data test verifies all 57 records and paths without requesting media. Interactive traversal remains SHELL-03/04. |
| Exact placeholders and handled image, audio and video errors | Data test preserves paths and representative descriptions; rendering and error handling remain SHELL-04. |
| Clip and background playback isolation | Not applicable: this item contains no playback; SHELL-04. |
| Hidden answer state across slides and timer expiry | Shell must not display any data hint or answer; slide state and timer expiry remain SHELL-03/05. |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | An empty round array or empty required source field fails the data-contract test; arbitrary user input is not part of this static dataset. |
| Single element | A round with fewer than its required number of questions fails the per-round count assertion. |
| All values equal | Sequential identifiers, exact representative text, and unique per-question media paths prevent duplicate records from satisfying the contract. |
| Maximum realistic size | The entire authored dataset of 57 questions and all 57 paths is checked. |
| No feasible solution | Missing `window.QUIZ_DATA` fails explicitly; no playable media is needed to load the records. |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Questions, hints, and answers displayed during a playable round | Navigation and reveals are SHELL-03, not this data-only item. |
| Media playback, error fallbacks, and background audio | Reserved for SHELL-04; no real media is used. |
| Exhaustive semantic correctness of source claims | Transcription preserves the host's supplied script; editorial decisions need separate approval. |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `npm run test:offline` | Red, expected: 1 passed, 3 failed | The existing shell test passes in offline Edge. All three new tests fail at the explicit `window.QUIZ_DATA` assertion because the data script has not been implemented or loaded. |
| 2026-12-17 | `npm run test:offline` | Green: 4 passed | Existing shell and all new data checks pass in offline Edge on the direct-file page. |
| 2026-12-17 | `npm run test:offline` | Green: 4 passed | Full close-gate rerun after documentation sync. |
| 2026-12-17 | `node --check data.js` | Green | JavaScript syntax is valid. |
