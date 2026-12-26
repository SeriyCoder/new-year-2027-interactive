# Test Plan — MEDIA-01 Supplied media mapping and offline rehearsal

| Field | Value |
| --- | --- |
| item | MEDIA-01 |
| memo | `doc/work/active/MEDIA-01-memo.md` |
| created | 2026-12-17 |
| state | green |

## Test Files

| Path | Runner | Covers |
| --- | --- | --- |
| `tests/e2e/quiz-data.spec.js` | Playwright / Edge | Authored media paths, actual image extensions, per-question media types, all 57 records, and no network |
| `tests/e2e/media-playback.spec.js` | Playwright / Edge | Per-question audio override, explicit playback, fallbacks, navigation, and offline behavior |
| `tests/e2e/offline-shell.spec.js` | Playwright / Edge | Retained direct-file and no-network baseline |
| `tests/e2e/quiz-navigation.spec.js` | Playwright / Edge | Retained question access, reveal reset, keyboard, and boundaries |

## Happy Path

- Open the real entry point over `file://` with no network.
- Validate all 57 media paths use the correct round and question number, and use the actual supported extension for the record's effective media type.
- Render a synthetic MP3 replacement as audio-only for one question in a normally video round; verify native audio controls, no autoplay, and the explicit replay control.
- Traverse all rounds with missing assets and keep exact-path fallbacks, navigation, hints, and answers available.
- Keep approved MP4 music assets in the audio player only when browser/device playback is verified; otherwise use an authorized audio alternative or the existing fallback.

## Offline Playability (mandatory when tests.instructions.md requires it)

| Check | Test name |
| --- | --- |
| Direct-file launch with no network requests | Retained `renders the Russian five-round shell directly from disk while offline` |
| No-media progression through 57 questions | Retained `keeps all 57 questions reachable offline when every mapped asset is missing` |
| Exact placeholders and handled image, audio and video errors | Retained fallback tests; paths are read from each authored record |
| Playback isolation | Retained `pauses background music for a question clip and stops that clip on navigation` |
| Per-question replacement type | New `plays an approved audio replacement in a normally video round without autoplay` |
| Hidden answer state across slides and timer expiry | Existing SHELL-03 test verifies reset across slide navigation; MEDIA-01 adds no timer behavior |

## Edge And Degenerate Cases

| Case | Test name |
| --- | --- |
| Empty input | Not applicable: media paths come from the fixed authored quiz records |
| Single element | The synthetic replacement test exercises one question with a type override |
| All values equal | Not applicable: no sorting, ranking, or aggregation is introduced |
| Maximum realistic size | Retained all-57-question offline progression and data contract checks |
| No feasible solution | Missing files remain absent and must show the exact-path fallback |
| Mismatched file type | Data-path contract and synthetic per-question type test |

## Deliberately Not Tested

| What | Why |
| --- | --- |
| Real event audio/video in automated tests | Tests use synthetic fixtures only; media content is checked locally and rehearsed on the intended device |
| YouTube source downloads or online playback | The runtime and tests must remain offline; only host-supplied local files are considered |
| Exact subjective cut quality | Host approves segments marked for manual review; the final playback check is part of the rehearsal |
| Actual TV/HDMI codec and speaker behavior | Requires the intended display and playback device; record the manual rehearsal separately |

## Run Record

| Date | Command | Result | Notes |
| --- | --- | --- | --- |
| 2026-12-17 | `node --check tests/e2e/quiz-data.spec.js; node --check tests/e2e/media-playback.spec.js` | GREEN | Both modified Playwright specs parse successfully. |
| 2026-12-17 | `npm run test:offline` | RED | 12 passed, 3 failed. Two data assertions fail because image paths still use `.png` instead of the supplied `.jpeg` format; the new replacement test fails because the renderer still selects the round-level video type. No syntax, browser, or tooling failures. |
| 2026-12-17 | `npm run test:offline -- --grep "TV-sized viewport"` | RED → GREEN | The initial run caught a real-image layout overflow at 720px. After the short-height layout adjustment, the focused test passed (1 passed). |
| 2026-12-17 | `npm run test:offline` | GREEN | Full offline suite: 15 passed, including all-57-question navigation, media fallbacks, replacement playback, and TV-sized layout. |
| 2026-12-17 | `node --check data.js; node --check script.js; node --check tests/e2e/quiz-data.spec.js; node --check tests/e2e/media-playback.spec.js` | GREEN | All changed JavaScript files parse; the stack instructions define no separate type-check or linter. |
| 2026-12-17 | FFmpeg/ffprobe cut verification and Edge `file://` media metadata smoke | GREEN | 25/25 integrated R2/R4 assets loaded in Edge; R2 clips are 7 seconds, R4 clips are 5.83–15.02 seconds, and all expose supported local streams. |
| 2026-12-17 | `npm run test:offline` | GREEN | Re-run after real media integration: 15 passed. |
| 2026-12-17 | Manual offline TV/HDMI rehearsal | MOVED | Rescoped by the host to MEDIA-03, after the product is functionally complete; no longer a MEDIA-01 close gate. |
| 2026-12-17 | ffprobe format audit of all 40 files in `media/` | GREEN | R1/R3/R5: baseline JPEG; R2: MP3 or AAC audio-only MP4, 7 s each; R4: H.264 + AAC MP4, 5.83–15.02 s. All formats are browser-native. |
| 2026-12-17 | `npm run test:offline` | GREEN | Closing full offline suite: 15 passed. |
| 2026-12-17 | `node --check data.js; node --check script.js; node --check tests/e2e/quiz-data.spec.js; node --check tests/e2e/media-playback.spec.js` | GREEN | All four JavaScript files parse; repository instructions define no separate type-check or linter command. |
| 2026-12-17 | ffprobe audit of all 40 local assets | GREEN | Rechecked extensions, stream types/codecs, and duration bounds against their round contracts. |
