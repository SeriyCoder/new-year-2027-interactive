# Memo — MEDIA-01 Supplied media mapping and offline rehearsal

| Field | Value |
| --- | --- |
| item | MEDIA-01 |
| epic | MEDIA |
| phase | Phase 1 - offline shell |
| status | approved |
| created | 2026-12-17 |
| closed | 2026-12-17 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The quiz shell supports local images, audio, video, and recoverable missing-media fallbacks, but the host-supplied collection is incomplete and does not yet match the repository's expected paths and formats. The initial inventory found 43 files across Rounds 1–4, with two final-round images misplaced in the Round 3 folder; some descriptive names also conflict with their numbered slots. Prepare an offline mapping and rehearsal plan that uses the numbered question order, keeps missing assets playable through the existing fallback, and catches mismatched media before the event.

## Scope

**In scope**

- Reconcile the supplied local files with the cue sheet and all 57 records in `data.js`, using the numbered question slot as the intended mapping and flagging any title or content mismatch for host confirmation.
- Move approved files from the host staging folder into `media/r1/` through `media/r5/` using Cut/Move, only after validating their target slot; preserve the real file format and extension.
- Map supplied JPEG images by their actual `.jpeg` extension rather than renaming them to `.png`; update the relative media paths and path-contract tests accordingly.
- Support an explicitly mapped MP3 replacement for a question whose original media is unavailable, including audio-only rendering for that question while retaining the round's default media type for other questions.
- Apply cue-sheet cuts to supplied video files where exact times are provided; identify and get host confirmation for any segment whose start time is only described as approximate or "to be checked manually."
- Leave missing files absent and retain their expected local paths so the existing exact-path fallback remains available; do not create fake media files.
- Verify local format, duration, and playable media type, then rehearse the complete quiz offline on the intended TV or HDMI setup.

**Out of scope**

- Downloading from YouTube or another source, bypassing access controls, or using network services to obtain media.
- Using or processing media without the rights or permission required for the intended event; public distribution of event media or drafts.
- Rewriting quiz prompts, hints, answers, question order, or source descriptions.
- Adding host timer, scoring, or other SHELL-05 behavior.

## Approach

Use the question number as the proposed slot key, then compare the actual file content and cue description before moving it. Where a numbered filename and its descriptive title disagree, do not silently infer that the contents are correct: flag the mismatch and keep that question on its missing-media fallback until confirmed. Move only validated files into the repository's relative `media/rN/NN.ext` layout, preserving each actual extension. Because the supplied images are JPEGs while the current mappings say PNG, update their media paths and regression expectations to `.jpeg` rather than changing file extensions without conversion.

Keep the round-level media type as the default and add an explicit per-question override only for approved substitutions. This lets a replacement MP3 use the existing native audio controls without changing the other questions in that round. A supplied MP4 in the music round may be mapped to audio only if the supported browser can play its audio stream reliably; otherwise use an authorized audio alternative or leave the question on fallback. Preserve explicit playback, background-music isolation, navigation, hints, answers, and the current missing/corrupt-media fallback. Use synthetic fixtures in browser tests; do not use event media in tests. No YouTube links are required for offline testing.

**Rejected alternative:** Renaming a JPEG to `.png` or an MP3 to `.mp4` without converting its format would misrepresent the file and could make browser playback fail.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Question media paths | Use relative paths with each asset's actual extension, including `.jpeg` for supplied JPEG images | No migration |
| Question media type | Add an optional per-question media type for explicitly approved replacements; otherwise inherit the round's type | Authored static data only; no persistence |
| Media files | Place validated local assets under the existing `media/r1/` through `media/r5/` folders | No runtime dependency |

## Interface Delta

No new screen is planned. Existing native audio/video controls and the exact-path fallback remain; an approved audio replacement shows the audio controls for that question, even if its round normally uses video.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | Only local media files and their relative mappings change. Keep the existing classic-script page and browser-native media controls; no server or network dependency is added. |
| What does the host see when a required asset is absent or unplayable? | The existing accessible fallback shows the exact relative path and source description; missing assets remain absent rather than being replaced with fake files. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes. All 57 questions remain reachable, and hint/answer controls remain independent of successful media playback. |
| Could playback, hints or answers leak across slides? | No new state is stored. Preserve the existing reset behavior, no autoplay, stop-on-navigation, and background/question playback isolation. |
| What needs rehearsal on the intended TV or HDMI setup? | Confirm codecs, audio level, clip start/end, native controls, fit/readability, and all missing-media fallbacks with the actual playback device while offline. |
| How it is proven by tests | Extend direct-file Playwright checks to validate relative paths and per-question media types, use synthetic failure/playback fixtures, traverse all 57 questions with missing assets, assert no network requests or app errors, and record a manual offline TV/HDMI rehearsal. |

## Files

| Path | Change |
| --- | --- |
| `media/r1/01.jpeg`–`media/r1/10.jpeg` | Move supplied images by verified question number; leave missing slots absent |
| `media/r2/01`–`25` with each validated source extension, and `media/r2/bg.mp3` | Move validated question audio and optional background music; keep missing slots absent |
| `media/r3/01.jpeg`–`media/r3/07.jpeg` | Move supplied images by verified question number; leave missing slots absent |
| `media/r4/01.mp4`–`media/r4/12.mp4` | Move and trim validated video clips to approved cue points; leave missing slots absent |
| `media/r5/01.jpeg`–`media/r5/03.jpeg` | Move supplied final-round images by verified question number; leave missing slots absent |
| `data.js` | Use actual relative extensions and record approved per-question media-type overrides |
| `script.js` | Render approved per-question media-type overrides through the existing media controls and recovery path |
| `style.css` | Keep real media and question controls within the short-height TV viewport |
| `tests/e2e/quiz-data.spec.js` | Verify each record's expected relative path and effective media type |
| `tests/e2e/media-playback.spec.js` | Verify replacement types, missing-media recovery, explicit playback, and offline behavior |
| `doc/spec/new-year-2027-interactive.md` | Sync the final media path and replacement contract |
| `doc/work/active/MEDIA-01-memo.md` | Record the approved scope and decisions |
| `doc/work/active/MEDIA-01-test-plan.md` | Create the test plan in `/2-tests` |
| `doc/work/STATUS.md` | Track the active item and current loop stage |

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present and passing
- [x] All supplied, approved media are mapped to the intended question slots; mismatches are resolved or left on fallback
- [x] Missing assets remain recoverable without blocking all 57 questions
- [x] Approved MP3 substitutions render as audio without changing other questions' media behavior
- [x] Available audio/video formats and cue points are checked; no media starts automatically or overlaps background music
- [x] Complete quiz passes offline browser checks with no network requests or app errors
- [x] Intended TV/HDMI rehearsal — moved to MEDIA-03 by host decision (see Deviations)
- [x] Every integrated file uses a browser-native format (JPEG, MP3, AAC MP4, H.264 + AAC MP4), verified with ffprobe
- [x] Only media the host is authorized to use is processed; no media is published
- [x] Specification synced and deviations recorded

## Applied Cut Points

The R2 clips are seven seconds long. Start offsets below skip leading silence detected at -45 dB; numbered-only files retain the approved slot mapping. MP4 audio sources were converted to audio-only MP4.

| R2 slot | Source selection | Start offset |
| --- | --- | ---: |
| 01 | Mariah Carey title-matched source (staging filename 06) | 3.383s |
| 02 | Existing numbered source; embedded title is Hedwig's Theme | 0.390s |
| 03 | Existing numbered source; embedded title is All Star | 1.112s |
| 04 | Existing numbered source; embedded title is Somewhere in My Memory | 0.255s |
| 07 | Existing numbered source | 0.000s |
| 09 | Existing numbered source | 0.207s |
| 11 | Existing numbered source | 0.000s |
| 12 | Existing numbered source | 0.439s |
| 13 | Existing numbered source | 0.000s |
| 14 | Existing numbered source | 0.232s |
| 16 | Existing numbered source | 0.929s |
| 18 | Sedaya Noch title-matched source (staging filename 17) | 0.825s |
| 19 | Dabro title-matched source (staging filename 18) | 0.444s |
| 20 | Existing numbered source | 0.684s |
| 21 | Existing numbered source | 0.440s |
| 22 | Existing numbered source | 0.502s |
| 23 | Pink Panther title-matched source (staging filename 24) | 0.000s |
| 25 | Existing numbered source | 0.189s |

| R4 slot | Source selection | Source segment |
| --- | --- | --- |
| 01 | Home Alone booby-trap sequence | 00:48–01:03 |
| 02 | Ivan Vasilyevich quote clip; source was already short | 00:00–00:05.83 |
| 03 | Brill Hand watermelon-slip sequence | 00:13–00:28 |
| 04 | Frozen / Olaf introduction | 00:00–00:15 |
| 05 | Harry Potter / Leviosa classroom scene | 00:36–00:51 |
| 11 | Operation Y cat scene (staging filename 06) | 00:00–00:15 |
| 12 | Pirates of the Caribbean / Jack Sparrow entrance (staging filename 07) | 00:00–00:15 |

## Handed-Off Work

MEDIA-01 closes as technical integration only: correct formats, paths, media types and fallbacks. The host rescoped the remaining work on 2026-12-17:

- **MEDIA-02** — integrate the assets still missing: R1 09–10, R2 05, 06, 08 (Netta), 10, 15, 17, 24 and `bg.mp3`, R3 04–05, R4 06–10, R5 02. Until then their paths stay absent and the exact-path fallback is used.
- **MEDIA-03** — host content review once the product is functionally complete: whether each cut is right, whether each R2 clip is the intended song (number-only MP3s were mapped by slot, not by acoustic fingerprinting), whether images read well, plus the offline TV/HDMI rehearsal.

## Open Questions

1. When a listed video is replaced by an MP3, should that question use audio-only controls? — **Approved:** Yes; record an explicit per-question audio type and keep all other questions' media unchanged.
2. Should the numeric filename be authoritative if its descriptive title disagrees with the cue sheet? — **Approved:** Use the number to identify the intended slot, but verify the content against the cue before moving it; keep it on fallback if the content cannot be confirmed.
3. May the supplied audio/video be processed and used for this event? — **Approved:** Proceed only with files you are authorized to edit and use; exclude any file whose permission is unclear.
4. How should MP4 files supplied for music questions be handled? — **Approved:** Use an MP4 in the audio player only if it plays reliably on the target browser/device; otherwise use an authorized MP3 alternative or retain the fallback. Never change only the extension.
5. For video cues without exact start/end points, who approves the final 10–15 second segment? — **Updated:** The assistant may select cuts for currently supplied files from the cue descriptions and verify the visual scene; missing files will be supplied later, and the host still performs the final TV/HDMI rehearsal.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| `/3-implement` | Added `style.css` to the implementation files and compacted the question prompt and control spacing at short viewport heights. | The TV-sized regression check exposed controls below the viewport with a real image loaded; retaining the 32px minimum prompt size and fitting all controls required a focused layout adjustment. |
| `/3-implement` | Selected and applied cuts for currently supplied R2/R4 media without per-clip host timing approval; mapped title-matched R2 sources to slots 01, 18, 19, and 23, and the Operation Y/Pirates sources to slots 11 and 12, by content rather than staging number. | The user asked the assistant to prepare the existing files independently and said the missing assets would be added later. Full-length R2/R4 sources were preserved in local session backups; missing quiz paths remain unmapped. |
| Rescope 2026-12-17 | The TV/HDMI rehearsal and the subjective review of cut timing, song identity and visual fit left MEDIA-01; missing assets left MEDIA-01. | Host decision: MEDIA-01 must deliver correct formats and integration; content quality is judged in a separate pass (MEDIA-03) on the finished product, and missing files arrive later (MEDIA-02). |
| `/4-close` | Updated `doc/backlog.md`, `doc/spec/new-year-2027-interactive.md`, `.github/copilot-instructions.md`, and `doc/work/STATUS.md`; the unchanged `tests/e2e/offline-shell.spec.js` remains baseline-only. | The backlog/status changes are required by the close step; the spec path table and repository map were stale after integration. The baseline shell spec already covers direct-file launch and required no change. |
