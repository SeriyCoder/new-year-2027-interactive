# Memo — MEDIA-07 Combined remaining recuts

| Field | Value |
| --- | --- |
| item | MEDIA-07 |
| epic | MEDIA |
| phase | Phase 1 - offline shell |
| status | approved |
| created | 2026-12-18 |
| closed | 2026-12-18 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The host accepts the existing quiz functionality and wants the remaining requested clip changes handled as one batch. Ghostbusters and «Группа крови» need longer or shifted audio, and the Harry Potter lesson needs three more seconds at the end. The present cuts are insufficient to reconstruct the missing portions; the original sources were subsequently found in the local session backup. The previously recut Mariah Carey clip still needs the host's listening confirmation.

## Scope

**In scope**

- Recut the three existing mapped assets below together, using the recovered locally supplied sources and preserving their paths and all question text.
- Preserve recoverable copies of current cuts and source files before replacement; prepare and validate separate candidates before installing them.
- Ask the host to listen to the existing Mariah Carey clip. Keep it unchanged unless the host requests a correction, which requires an agreed separate scope.
- Record each source, identity evidence, cue, measured duration, codecs, decode result and separate host review.

**Out of scope**

- New controls, changes to navigation, question text, answers, background music or the accepted seek behavior. The single exception is the host-approved answer-video swap on the Harry Potter slide (see Interface Delta).
- Downloading media from online links, publishing the quiz, GitHub setup and resolving rights for public distribution; these belong to the separate release process.
- Additional recuts not listed below or a Mariah Carey replacement without a further host decision.

## Approach

Follow the specification's Content and Media Contract and Offline Playability rules, and the established media handoff in MEDIA-01 and MEDIA-02. The cue sheet uses the original numbering; the table uses the current mapped paths verified in `data.js`. Source offsets are references for the original editions, not a guarantee for a different source. Establish the matching content and the actual start and end against each supplied source before cutting.

| Current target | Requested edit | Source and cue status | Current duration |
| --- | --- | --- | --- |
| `media/r2/10.mp3` | Ghostbusters: final host cue 6.439–16.000 s, 9.561 s. | Original numbered R2 12; archived `media-sources/r2/12.mp3`, 245.316 s. | 7.000 s |
| `media/r2/14.mp3` | «Группа крови»: final host cue 9.929–21.000 s, 11.071 s. | Original numbered R2 16; archived `media-sources/r2/16.mp3`, 284.029 s. | 7.000 s |
| `media/r4/04.mp4` | Harry Potter question clip: final host cue 36–57 s, 21 s, without the feather lift. | Original numbered R4 05; archived in `media-sources/r4/` (filename starts `05 Вингардиум Левиоса`), 112.083 s. | 15.000 s |
| `media/r4/04-answer.mp4` (new) | Harry Potter answer clip: the following 57–67 s, 10 s, with the feather lift. Shown in place of the question clip when the answer is revealed. | Same source; feather lift confirmed on extracted frames. | — |

**Host cue history 2026-12-18.** Preview cuts 0.439–18 s, 4.929–22 s and 36–67 s were reviewed by the host. The host then asked to drop 6 s from the start and 2 s from the end of Ghostbusters, 5 s from the start and 1 s from the end of «Группа крови», and to split Leviosa into a 21 s question clip and the remaining 10 s answer clip. The host waived further previews and approved completing the item. Audio cuts use a 0.1 s fade-in and a 0.5 s fade-out. The question video has a 0.5 s audio fade-out; the answer video has a 0.1 s audio fade-in and a 0.5 s fade-out. All cuts are re-encoded for exact boundaries: MP3 via libmp3lame VBR quality 2; MP4 via H.264 yuv420p and AAC with faststart.
| `media/r2/01.mp3` | Review the already recut Mariah Carey clip; no recut is currently planned. | MEDIA-02 records the existing local source and 0.1–7.1 s cut. Host listening approval remains outstanding. | 7.000 s |

Baseline durations were read with local ffprobe on 2026-12-18. The three recovered sources have sufficient duration, and their audio matched the existing respective cuts at the recorded offsets with normalized correlations of 0.9990, 0.9945 and 0.9999. The video filename and matching audio support the mapping; visual content and feather lift still require review. Session backups are not a durable source archive: preserve copies under `media-sources/` during implementation without overwriting existing files. Do not treat a YouTube reference or permission to play locally as permission to download or publish. Validate candidate durations at 9.561, 11.071, 21 and 10 seconds, allowing 0.15 seconds for container and frame rounding; check audio/video stream types, expected browser-compatible codecs and full decode. Check that the video contains the requested feather lift rather than merely meeting a duration. Verify playback, navigation and fallback from the real direct-file quiz, and record a TV-browser rehearsal on the intended setup. Have the host judge identity, cuts and sound independently of technical checks.

**Rejected alternative:** extend the existing short clips with silence, looping or guessed material; this would not supply the requested music or scene.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Three mapped media files | Replace contents with verified recuts at the same paths and formats. | No data migration or runtime dependency. |
| Harry Potter question record (Round 4, position 4) | Add an optional `answerVideo` with its own relative `mediaPath` (`media/r4/04-answer.mp4`) and `mediaDescription`, mirroring the existing `answerImage`. | Optional field; other records unchanged. |
| Question records | No text changes. | Existing prompts, answers, descriptions and mappings stay unchanged. |
| Local source archive | Preserve source material and existing cuts before installation. | Local authoring material only; not a public release. |

## Interface Delta

No new controls or format changes. The host sees the existing players with the revised clips; the Mariah Carey clip stays unchanged pending review.

On a video question with an `answerVideo`, revealing the answer (button or keyboard) pauses the question clip and loads the answer clip into the same native player. The answer clip does not start automatically: the host presses play or «Повторить», which now replays the answer clip. Leaving the slide stops it; returning to the slide shows the question clip again with the answer hidden. If the answer clip is missing or unplayable, the fallback shows its exact path and description without blocking the text answer or navigation.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | Only the contents of the three mapped local MP3/MP4 assets change; the native browser players and relative paths remain. FFmpeg and ffprobe are authoring and validation tools, not runtime dependencies. |
| What does the host see when a required asset is absent or unplayable? | The existing exact path and description fallback remains visible without blocking the question. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes; the existing direct-file no-media traversal must continue to pass for all 51 questions. |
| Could playback, hints or answers leak across slides? | No. The answer clip is loaded only on reveal, never autoplays, and is cleared by the existing slide-exit media stop; a focused test proves the swap, its fallback and the reset on return. |
| What needs rehearsal on the intended TV or HDMI setup? | Play all revised clips in the actual quiz, including the answer clip after «Ответ»; check identities, timing, feather lift, sound and navigation on the TV. The host separately confirms Mariah Carey by ear. |
| How it is proven by tests | Red-first `tests/e2e/media-recuts.spec.js` reads the four files' durations and video dimensions from browser metadata (no playback). A synthetic missing-media test in `media-playback.spec.js` proves the answer-video swap, fallback path and reset; the `quiz-data.spec.js` sample adds `answerVideo`. Full decode is checked with FFmpeg. The existing offline suite stays mandatory. |

## Files

| Path | Change |
| --- | --- |
| `media/r2/10.mp3`, `media/r2/14.mp3`, `media/r4/04.mp4` | Replace only after verified sources and candidate outputs are available. |
| `media/r4/04-answer.mp4` | New answer clip. |
| `data.js` | Add `answerVideo` to Round 4 position 4 only. |
| `script.js` | Swap to the answer video on reveal; replay and fallback use the clip currently loaded. |
| `media/r2/01.mp3` | Host listening review only; no modification planned. |
| `media-sources/` | Preserve supplied originals and recoverable pre-change cuts without overwriting existing files. |
| `tests/e2e/media-recuts.spec.js`, `tests/e2e/media-playback.spec.js`, `tests/e2e/quiz-data.spec.js` | Red-first duration checks, answer-video swap test and data sample. |
| `doc/work/active/MEDIA-07-memo.md`, `doc/work/active/MEDIA-07-test-plan.md`, `doc/work/STATUS.md` | Record decisions, validations and loop state. |
| `doc/backlog.md`, `doc/spec/new-year-2027-interactive.md` | At close only, reconcile completed recuts, review status and actual media contract. |

## Definition of Done

- [x] Host approves this memo and any needed cue guidance; recovered originals are preserved in the local source archive before use.
- [x] Focused tests are written first and seen red for the existing durations.
- [x] Separate candidate cuts meet requested timing, stream and decode checks before replacing their mapped assets; originals and previous cuts remain recoverable.
- [x] Existing offline playability suite is green, including no-media progression and playback isolation.
- [x] Host confirms the revised audio, feather lift and answer-clip swap ("vse idealno i approved", 2026-12-18). Mariah Carey review stays open under MEDIA-05.
- [x] Suite (41/41) and `node --check` green; no type-check or lint tooling exists in the project.
- [x] Domain Risk hard rules respected; spec and backlog reconciled at close; the project brief needed no change.
- [x] Deviations recorded, including unresolved review items.

## Open Questions

1. Which source files should be used for Ghostbusters, «Группа крови» and the Harry Potter lesson? — **Resolved 2026-12-18:** the recovered session-backup originals, now copied to `media-sources/` (SHA-256 matched); Harry Potter scene and feather lift confirmed on frames.
2. Is the current Mariah Carey clip correct by ear? — **Recommendation:** listen to Round 2 question 1 in the quiz and confirm it; keep the file unchanged if it is correct. Still open; does not block this batch.
3. Should all three recuts be delivered together? — **Resolved:** yes; host reviewed previews, set final cues and approved completion ("razreshaju vse ispravit").
4. Should the answer clip start automatically on reveal? — **Decision:** no; it loads paused, like every other clip, so reveal never starts sound unexpectedly. The host plays it with the native control or «Повторить».

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| Memo | MEDIA-02 remains parked with an approved memo; MEDIA-07 is the active item. | The host explicitly requested one combined recut batch before finalizing the product. |
| Memo | Initially reported the three original sources as unconfirmed; found them in the earlier session backup on 2026-12-18 and matched their audio against the existing clips. | MEDIA-01 recorded that full sources were saved in local session backups; the earlier search covered the project source archive but not that backup. |
| Memo | Cues changed from the original plan (≈11 s, 20 s, 18 s) to the host's final cues (9.561 s, 11.071 s, 21 s + 10 s answer clip), and the answer-video swap was added to scope. | Host reviewed previews on 2026-12-18 and requested these changes, approving completion without further previews. |
| Tests / Implement | Steps 2 and 3 ran in one session without a separate handoff between them. | Host explicitly authorized completing the item ("razreshaju vse ispravit"). |
| Close | Files outside the Files table: authoring-only previews, candidates and frame grabs in `media-work/MEDIA-07/`; the spec Media row and backlog entries MEDIA-04/05/06 were also updated. No other runtime file changed. | `media-work/` is local scratch for host review and is not loaded by the quiz; documentation reconciliation is the close step's job. |
| Close | The host approved the result from the desktop review; a separate TV rehearsal of these clips was not recorded. MEDIA-05 (Mariah Carey) was not reviewed. | Host closed the item as approved; the event-display rehearsal remains under MEDIA-03 and RELEASE-01, Mariah Carey under MEDIA-05. |

## Implementation Record

Installed 2026-12-18 from `media-work/MEDIA-07/` candidates; installed files are byte-identical to the verified candidates (SHA-256).

| File | Source cue | ffprobe duration | Streams | Full decode (`-xerror`) |
| --- | --- | --- | --- | --- |
| `media/r2/10.mp3` | `12.mp3` 6.439–16.000 s | 9.561 s | MP3 44.1 kHz | Clean |
| `media/r2/14.mp3` | `16.mp3` 9.929–21.000 s | 11.071 s | MP3 44.1 kHz | Clean |
| `media/r4/04.mp4` | Leviosa source 36–57 s | 21.042 s | H.264 1920×1080, AAC 44.1 kHz | Clean |
| `media/r4/04-answer.mp4` | Leviosa source 57–67 s | 10.042 s | H.264 1920×1080, AAC 44.1 kHz | Clean |

Frames checked: the question clip at 20.5 s still shows Hermione before the lift; the answer clip at 9.5 s shows the feather in the air. Previous cuts preserved in `media-sources/unused/` as `r2_10 replaced Ghostbusters 7s cut.mp3`, `r2_14 replaced Gruppa krovi 7s cut.mp3`, `r4_04 replaced Leviosa 15s cut.mp4` (hash-verified copies). `media/r2/bg.mp3` and `media/r2/01.mp3` untouched. Pending: host listening and TV rehearsal; Mariah Carey review.
