# Test Plan — SHELL-01 Offline entry point and test harness

| Field | Value |
| --- | --- |
| item | SHELL-01 |
| memo | `doc/work/archive/phase-1/SHELL-01-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/offline-shell.spec.js` | Playwright in installed Microsoft Edge | Direct-file offline launch, Russian document language, title, five round labels, local stylesheet, no HTTP(S) requests, and no page errors |

## Happy Path

- Open the root entry point using its `file://` URL with browser network access disabled.
- Verify the Russian page title and all five round labels appear in the specified order.
- Verify the relative stylesheet loads and the page makes no HTTP(S) requests or uncaught page errors.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | `renders the Russian five-round shell directly from disk while offline` |
| No-media progression through 57 questions | Not applicable: this shell has no question data or navigation; covered by SHELL-02 through SHELL-04 |
| Exact placeholders and handled image, audio and video errors | Not applicable: no question media or player exists in this item; covered by SHELL-04 |
| Clip and background playback isolation | Not applicable: no playback exists in this item; covered by SHELL-04 |
| Hidden answer state across slides and timer expiry | Not applicable: there are no slides, answers, or timer in this item; covered by SHELL-03 and SHELL-05 |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | Not applicable: the shell is a fixed five-round screen, not an input processor |
| Single element | Not applicable: a single round does not meet the five-round specification |
| All values equal | Not applicable: no ranking or aggregation occurs in the shell |
| Maximum realistic size | All five specified round labels render in order |
| No feasible solution | Missing root entry point prevents the browser smoke test from opening; no fallback entry point is in scope |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Functional round selection or question navigation | Reserved for SHELL-03 |
| Question text, hints, answers, and media mapping | Reserved for SHELL-02 |
| Missing or unplayable media recovery | Reserved for SHELL-04 |
| TV-distance typography and final layout | Reserved for SHELL-03 and the release rehearsal |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `npm run test:offline` | Red, expected | Playwright and installed Edge launch successfully; page navigation fails with `net::ERR_FILE_NOT_FOUND` because `index.html` has not been created yet. |
| 2026-12-17 | `npm run test:offline` | Green | The root page opens over `file://` in offline Edge; title, Russian language, five ordered round labels, local stylesheet, and no-network/no-page-error checks pass. |
