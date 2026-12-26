# Memo — MEDIA-02 Remaining media

| Field | Value |
| --- | --- |
| item | MEDIA-02 |
| epic | MEDIA |
| phase | Phase 1 - offline shell |
| status | approved |
| created | 2026-12-17 |
| closed | 2026-12-18 |

## Problem

The quiz already plays offline with recoverable missing-media fallbacks. The host supplied seven files for empty question slots, three alternate sources for already filled slots, and a separate Christmas music mix for the optional background track. Two original silhouette candidates were generated separately at the host's request. A second Round 2 delivery (`Round 2 music/missed 2`) adds sources for R2 06, 17 and 24, and a Round 4 delivery (`Round 4 Video Youtube/missed_1`) adds R4 06–10. This batch fills all seventeen remaining question slots and the background slot. The existing background control is limited to Round 2 and stops at the end of the file; the host wants the image rounds to play under a looping background mix with a mute icon, and the music and video rounds to have no background at all.

## Scope

**In scope**

- Confirm the source-to-slot mapping against the [cue sheet](../../../docs/Idea/media%20list.md) and current [quiz data](../../../data.js).
- Prepare seven seven-second audio clips as real MP3 files and five images as real JPEG files at their existing mapped paths.
- Validate the supplied full-length Christmas mix and install it as `media/r2/bg.mp3` without trimming or splitting it.
- Background policy by round (host decision, 2026-12-17): the image rounds 1, 3 and 5 play under the background mix; the music round 2 and the video round 4 have no background at all. Entering an image round from the round selector starts the mix (the round button click is the user gesture browsers require) and it repeats at its end. A mute icon button sits in the top-right corner of the question screen in rounds 1, 3 and 5; it toggles mute/unmute, its state persists across questions and rounds until the host changes it or reloads the page. Rounds 2 and 4 show no background control and entering them pauses the mix. Returning to the round selector pauses the mix; the next image round resumes from that position. A question audio or video clip, if one ever plays in an image round, also pauses the mix until it ends. Images, hints, answers, the timer and the tiles never interrupt it. A missing or unplayable `bg.mp3` shows the existing exact-path notice and never blocks the round.
- Source handoff (host request, 2026-12-17): after each prepared output passes validation, move its original source out of the incoming folder into the project's local source archive `media-sources/<round>/`, keeping the original file name and extension. Files used unchanged (the three JPEGs and the background MP3) move directly to their runtime path and are not duplicated. Copy the two generated PNG originals to `media-sources/r1/`. Move the three unused R2 02–04 alternates to `media-sources/unused/` so the incoming folder holds nothing processed. `media-sources/` is listed in `.gitignore` and is never referenced by `data.js` or the runtime. Never overwrite an existing file; stop and report on a name collision.

**Out of scope**

- Replacing existing clips for R2 02–04; compare alternatives only if requested later.
- Acquiring missing tracks or film clips online, changing quiz content or unrelated controls, or publishing assets.
- Final judgment of audio cut points, visual quality, and event-display readability; those belong to MEDIA-03.

## Approach

Use the specification's Content and Media Contract and the MEDIA-01 format and cue conventions. Start R2 clips from the first usable music near the cue sheet's 0:00 mark, check for leading silence or non-musical intros in the supplied edition, and record actual start offsets. Audio names match the intended tracks but timing and recording identity remain subject to host review. Keep all existing relative paths; no title, prompt, hint, or answer changes are needed.

Use native audio looping for the one supplied mix, not a playlist manager. Reuse the current background control and question playback coordination; the control must not start background music while a question clip is active. The relative path stays under `media/r2/` for compatibility even though the control is available in every round.

| Source in the incoming folder or chat | Existing target | Match and preparation |
| --- | --- | --- |
| Generated clockwork silhouette, `image-ac8ceafa593cee65.png` | `media/r1/09.jpeg` | Round 1 oval-and-goggles clue; use the standalone original illustration as a visual clue, not a character replica. |
| Generated wide-eared silhouette, `image-a50c05c8cfbee607.png` | `media/r1/10.jpeg` | Round 1 pointed ears over a table; use the standalone original illustration as a visual clue. |
| Round 2 nested source 05, Three White Horses (MP4) | `media/r2/05.mp3` | Number and title match; extract audio only. |
| Round 2 nested source 08, Netta — TOY (WebM) | `media/r2/08.mp3` | Number and title match; check that the cut lands on the opening music/vocal cue. |
| Round 2 nested source 10, Eye of the Tiger (WebM) | `media/r2/10.mp3` | Number and title match; check for clip intro before the recognizable riff. |
| Round 2 nested source 15, Kroshka moya (MP4) | `media/r2/15.mp3` | Number and title match; check for non-musical intro. |
| `Round 2 music/missed 2/r2_06 John_Williams_-_The_Imperial_March…Audio.mp4` (H.264 + AAC, 185 s) | `media/r2/06.mp3` | Number and title match. Leading silence ends at 1.29 s; planned cut 1.3–8.3 s, consistent with the host-supplied reference timing 0:01–0:08 (official studio audio, no speech). |
| `Round 2 music/missed 2/r2_17 Звери — «Районы-кварталы».mp4` (H.264 + AAC, 204 s) | `media/r2/17.mp3` | Number and title match. Leading silence ends at 1.08 s; planned cut 1.1–8.1 s over the opening guitar riff, consistent with reference 0:01–0:08. |
| `Round 2 music/missed 2/r2_024 Бременские музыканты».mp4` (H.264 + AAC, 111 s) | `media/r2/24.mp3` | Number and title match; the 111 s duration fits the 1969 song without the studio's drum intro. Leading silence ends at 0.89 s; planned cut 0.9–7.9 s, consistent with reference 0:01–0:08 (guitar intro, vocal at about 0:04). |
| `Fon/Top_100_Christmas_Songs_of_All_Time_2027_Best_Pop_Christmas_Hits_Holiday_Music_Playlist.mp3` | `media/r2/bg.mp3` | The host's full Christmas mix replaces the originally proposed jazz mix; verify the MP3 and keep the original duration. |
| `Round 1/2027.jpeg` | `media/r3/04.jpeg` | Year and calendar-grid artwork match the R3 calendar clue, despite the source directory. The cells are unnumbered. |
| `Round 3/r3_05.jpeg` | `media/r3/05.jpeg` | Illustration of a child with macaroni at a Christmas table, not a film still; suitable as a provisional scene clue. |
| `Round 5/r05_02.jpeg` | `media/r5/02.jpeg` | Lion, crown, warthog and meerkat rebus matches the mapped question. |
| Round 2 nested sources 02, 03 and 04 | None | Existing targets are present as audio-only MP4; do not replace them. Move the alternates to `media-sources/unused/`. |

Cut offsets above were planned from measured leading silence (−40 dB, 0.3 s) and host-supplied reference timings; the actual offsets are in the Preparation Record. With R4 06–10 supplied, no question slot remains without a file. Do not use any existing asset to fill an unrelated question.

**Rejected alternative:** Overwrite by source folder and filename alone; this would misplace the calendar artwork and replace three working clips without a demonstrated defect.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Question media records | None; seventeen files fill already-mapped paths | None |
| Local assets | Add five JPEGs, seven question MP3s and one background MP3 | No new runtime dependency |
| Local source archive | New git-ignored `media-sources/` holding processed originals | Not loaded by the runtime |

## Interface Delta

Newly filled questions show the existing image or native audio controls instead of the missing-file fallback. The text background toggle is replaced by a compact speaker icon button in the top-right corner of the question screen, shown only in rounds 1, 3 and 5, with a Russian accessible name and tooltip that names the action («Выключить фоновую музыку» / «Включить фоновую музыку»); the icon shows a speaker with sound waves or with a cross. It is not shown on the round selector or in rounds 2 and 4.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | Eighteen local asset files use existing browser-native formats and mapped relative paths. The loop uses a native browser audio element. |
| What does the host see when a required asset is absent or unplayable? | The existing exact-path and description fallback; known missing slots remain absent. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes; the runtime and synthetic no-media checks stay unchanged. |
| Could playback, hints or answers leak across slides? | Question clips still start only on host action and stop on navigation. The background never plays in rounds 2 and 4, so it cannot overlap a question clip; it continues across questions of an image round and pauses on returning to round selection. |
| What needs rehearsal on the intended TV or HDMI setup? | Host review of both silhouettes, the calendar and macaroni clues, song identity and cut points; then the offline display rehearsal in MEDIA-03. |
| How it is proven by tests | Check the eighteen target paths, decoded formats, seven-second question clips, 10–15 second R4 clips and full background duration. Over `file://`, use a short synthetic background fixture to verify that entering rounds 1, 3 and 5 starts and loops it, the top-right mute icon toggles it and keeps its state across questions and rounds, rounds 2 and 4 show no control and stop it, the round selector pauses it, and a missing file shows the exact path without blocking. Rerun the full offline suite including synthetic missing-media checks. |

## Files

| Path | Change |
| --- | --- |
| `media/r1/09.jpeg`, `media/r1/10.jpeg` | Encode the two generated silhouette candidates as JPEG. |
| `media/r2/05.mp3`, `08.mp3`, `10.mp3`, `15.mp3`, `06.mp3`, `17.mp3`, `24.mp3` | Extract, trim and validate the seven question clips. |
| `media-sources/r1/`, `media-sources/r2/`, `media-sources/unused/` | Receive the processed originals and unused alternates moved from the incoming folder. |
| `.gitignore` | Add `media-sources/`. |
| `media/r2/bg.mp3` | Validate and move the full background mix. |
| `media/r3/04.jpeg`, `media/r3/05.jpeg`, `media/r5/02.jpeg` | Validate and move matching host JPEGs without re-encoding. |
| `index.html`, `script.js`, `style.css` | Native looping, start on entering image rounds, top-right mute icon in rounds 1, 3, 5, no background in rounds 2 and 4. |
| `tests/e2e/media-playback.spec.js` | Check the per-round background policy, looping, mute persistence and missing-file notice with synthetic fixtures; adapt the existing Round 2 background test to the new policy. |
| `doc/work/active/MEDIA-02-memo.md`, `doc/work/STATUS.md` | Record decisions, technical checks, exact cut offsets and workflow state. No separate test plan was added at close; the full offline suite already covers the relevant behavior. |
| `doc/spec/new-year-2027-interactive.md`, `doc/backlog.md` | At close, sync the inventory, note the authorized R1 illustrations, and track the outstanding slots. |

## Definition of Done

- [x] Exact target verification recorded before and after placement.
- [x] Eighteen files decode under their mapped paths; seven question MP3s meet the cue duration, five R4 MP4s run 10–15 s, and the background MP3 retains its full duration.
- [x] Every processed source sits in `media-sources/` and is gone from the incoming folder; `media-sources/` is git-ignored.
- [x] Background plays and loops in rounds 1, 3 and 5 with a working top-right mute icon, and never plays in rounds 2 and 4.
- [x] Full offline suite green, including no-media progression and playback isolation (41 passed on 2026-12-18).
- [x] No prior assets overwritten; unmatched files preserved.
- [x] Remaining gaps, final content review and rehearsal recorded; host confirms MEDIA-02, MEDIA-03 and MEDIA-05 are complete and as designed (2026-12-18).
- [x] Deviations recorded.

## Open Questions

1. Use the existing R2 02–04 clips or replace them with the new alternate sources? — **Resolved:** existing clips kept; alternates moved to `media-sources/unused/`.
2. Use the five illustrations, including the calendar with an unnumbered grid and the macaroni illustration instead of a film still? — **Resolved:** host confirms the content and visual fit are complete and as designed (2026-12-18).
3. Where do the uncut originals go? — **Host decision (2026-12-17), applied:** into the project, removed from the incoming folder; `media-sources/` at the repository root, git-ignored, each moved only after its prepared output passed validation.
4. How broadly should background music be available? — **Host decision (2026-12-17):** rounds 1, 3 and 5 play under the mix with a top-right mute icon; rounds 2 and 4 have no background. **Recommendation for the details:** start on entering an image round (round-button click), keep the mute state for the session, pause on returning to the round selector and resume from the same position in the next image round.
5. `media/r2/bg.mp3` is 105.9 MB and `media/` is tracked by git; GitHub rejects files over 100 MB and publication is not approved. — **Recommendation:** keep the file unchanged for the local event; before any public release, review the media size and distribution rights under RELEASE-01.

## Preparation Record

Performed 2026-12-17 at the host's direct request, ahead of `/2-tests`; see Deviations. FFmpeg 9.1. Question clips: first audio stream only, 7.000 s, MP3 192 kbit/s, 44.1 kHz stereo, 0.05 s fade-in and 0.25 s fade-out, metadata stripped. Every output decoded without errors before its source was moved; the move copied, compared sizes, then deleted the original.

| Target | Source (now in `media-sources/`) | Start | Note |
| --- | --- | --- | --- |
| `media/r2/05.mp3` | `r2/05 Tри белых коня.mp4` | 3.15 s | Silence until 3.13 s |
| `media/r2/08.mp3` | `r2/08 Netta - TOY … .webm` | 4.85 s | A 2 s sound before a silence gap to 4.82 s is skipped; the clip starts at the song's beatbox opening |
| `media/r2/10.mp3` | `r2/10 Survivor - Eye Of The Tiger … .webm` | 0.60 s | Silence until 0.55 s; riff from the start |
| `media/r2/15.mp3` | `r2/15 Руки Вверх! — Крошка моя.mp4` | 6.60 s | Two short sounds separated by gaps (to 6.56 s) treated as non-musical video intro; host to confirm in MEDIA-03 |
| `media/r2/06.mp3` | `r2/r2_06 John_Williams_-_The_Imperial_March….mp4` | 1.30 s | Matches reference 0:01–0:08 |
| `media/r2/17.mp3` | `r2/r2_17 Звери — «Районы-кварталы».mp4` | 1.10 s | Matches reference 0:01–0:08 |
| `media/r2/24.mp3` | `r2/r2_024 Бременские музыканты».mp4` | 0.90 s | Matches reference 0:01–0:08 |
| `media/r1/09.jpeg` | `r1/image-ac8ceafa593cee65.png` (copy) | — | JPEG q2, 1672×941 |
| `media/r1/10.jpeg` | `r1/image-a50c05c8cfbee607.png` (copy) | — | JPEG q2, 1672×940 |
| `media/r3/04.jpeg` | Moved unchanged from `Round 1/2027.jpeg` | — | 2720×1530 |
| `media/r3/05.jpeg` | Moved unchanged from `Round 3/r3_05.jpeg` | — | 2720×1530 |
| `media/r5/02.jpeg` | Moved unchanged from `Round 5/r05_02.jpeg` | — | 2720×1530 |
| `media/r2/bg.mp3` | Moved unchanged from `Fon/Top_100_Christmas_Songs…Playlist.mp3` | — | MP3 228 kbit/s, 3708.7 s (61 min 49 s), embedded cover art; full decode clean |
| `media/r4/06.mp4` | `r4/r4_06 Гринч — похититель Рождества».mp4` (113 s, Russian dub) | 58.0–71.8 s | Mirror outfit try-on up to the scene cut; loudest clip (mean −17.8 dB vs about −26 dB) |
| `media/r4/07.mp4` | `r4/r4_07 Back_To_The_Future_-_88_Miles_Per_Hour.mp4` (35 s, 640×346) | 8.0–22.0 s | Speedometer 76.8 → 88, flash, vanish and fire trails; upscaled from 640 px |
| `media/r4/08.mp4` | `r4/r4_08 Titanic_I_m_Flying_Scene…60fps.mp4` (145 s) | 93.0–107.0 s | Close-up with outstretched arms, then wide shot of the bow |
| `media/r4/09.mp4` | `r4/r4_09 Madagascar_2005_-_I_Like_to_Move_It…Movieclips.mp4` (173 s) | 31.0–46.0 s | Julien sings, lemurs dance |
| `media/r4/10.mp4` | `r4/r4_10 Nobody_dodges_bullets_like_Neo….mp4` (22 s, vertical 480×854) | 9.0–22.1 s | Agent fires, Neo bends back; vertical source pillarboxed |

R4 clips: H.264 High yuv420p 1920×1080 (scaled to fit, black padding), CRF 20, AAC 160 kbit/s, fast start, 0.1 s fade-in and 0.3 s fade-out on audio. Cuts follow the host-supplied Gemini timings, adjusted after checking one frame per second.

`media-sources/unused/` holds the R2 02, 03 and 04 alternates. The incoming folder holds no files. The full offline suite passed 18/18 after placement.

**Renumbered 2026-12-17** (SHELL-06 Deviations): Round 4 slides 02 and 11 were removed, so the R4 06–10 clips above are now `media/r4/05.mp4`–`09.mp4`, and old 12 is now 10. The removed clips are in `media-sources/unused/`.

**MEDIA-05 recut 2026-12-17**: `media/r2/01.mp3` (Mariah Carey) replaced from the host-supplied official video `r2/r2_01 Mariah_Carey_-_All_I_Want_For_Christmas_Is_You_Official_Video.mp4` (235 s, AAC 44.1 kHz). Cut 0.1–7.1 s with the question-clip settings above plus +10 dB gain: the soft tonal intro (about −32 dB RMS, spectral flatness 0.02–0.05, so music, not noise) runs to 6.4 s, then the main part enters. Result: 7.000 s, mean −21.4 dB, peak −2.8 dB, clean decode. The previous wrong-melody cut is `unused/r2_01 removed wrong melody cut.mp3`. Host confirms by ear as part of the MEDIA-03 content review (2026-12-18).

**r2/05 recut 2026-12-17** (host request): `media/r2/05.mp3` (Дискотека Авария — «Новогодняя», numbered 07 before the Round 2 renumbering) replaced from the host-supplied `r2/r2_05 Diskoteka avarija.mp4` (312 s, AAC 44.1 kHz) at the host's timing 2–9 s, question-clip settings above, no gain. Result: 7.000 s, mean −14.7 dB, peak 0.0 dB, clean decode. The previous cut is `unused/r2_05 replaced Diskoteka Avariya cut.mp3`.

**r2/08 lengthened 2026-12-17** (host request: five more seconds, source confirmed correct): `media/r2/08.mp3` (Survivor — Eye of the Tiger, numbered 10 above) recut from the same source at 0.60–12.60 s, 12.000 s, question-clip settings with the fade-out moved to 11.75 s. Mean −22.4 dB, peak −0.6 dB, clean decode. The previous 7 s cut is `unused/r2_08 replaced Eye of the Tiger 7s cut.mp3`. This is the only Round 2 clip longer than 7 s.

**Full originals extracted 2026-12-17** (host request: every Round 2 slide links to the full original; see SHELL-06 Deviations for the «Оригинал» button). Full audio from each local source into `media/r2/orig/NN.mp3` (current numbering), from the same start offset as the question clip, 0.05 s fade-in, libmp3lame 160 kbit/s, 44.1 kHz stereo, metadata stripped; each file decodes cleanly. Sources stay in `media-sources/`.

| Target | Source | Start | Duration |
| --- | --- | --- | --- |
| `orig/01.mp3` | `r2/r2_01 Mariah_Carey_…Official_Video.mp4` | 0.10 s | 234.9 s |
| `orig/02.mp3` | `unused/02 Hedwig's Theme[720p+medium].webm` | 0.39 s | 308.7 s |
| `orig/03.mp3` | `r2/05 Tри белых коня.mp4` | 3.15 s | 138.3 s |
| `orig/04.mp3` | `r2/r2_06 John_Williams_-_The_Imperial_March….mp4` | 1.30 s | 184.0 s |
| `orig/05.mp3` | `r2/r2_05 Diskoteka avarija.mp4` | 0 s | 311.7 s |
| `orig/06.mp3` | `r2/08 Netta - TOY … .webm` | 4.85 s | 181.1 s |
| `orig/08.mp3` | `r2/10 Survivor - Eye Of The Tiger … .webm` | 0.60 s | 244.2 s |
| `orig/13.mp3` | `r2/15 Руки Вверх! — Крошка моя.mp4` | 6.60 s | 215.8 s |
| `orig/15.mp3` | `r2/r2_17 Звери — «Районы-кварталы».mp4` | 1.10 s | 203.4 s |
| `orig/20.mp3` | `r2/r2_024 Бременские музыканты».mp4` | 0.90 s | 110.2 s |

Extracted as `orig/22.mp3` and renamed to `orig/20.mp3` when slides 17 and 18 were removed (below). The other eleven slots (07, 09–12, 14, 16–19, 21) had no local originals. The host later replaced local original playback with optional YouTube links on all 21 slides; the extracted files were left untouched and the quiz no longer loads them.

**Round 2 slides 17 and 18 removed 2026-12-17** (host request; Dabro — «Юность», Валерий Меладзе — «Салют, Вера»). Their cuts moved to `media-sources/unused/` (`r2_17 removed Dabro Yunost cut.mp3`, `r2_18 removed Meladze Salyut Vera cut.mp3`); `media/r2/19.mp3`–`23.mp3` renamed to `17.mp3`–`21.mp3`, `orig/22.mp3` to `orig/20.mp3`.

**MEDIA-06 / MEDIA-07 close record (2026-12-18):** the host supplied and approved the final recuts for `media/r2/10.mp3` and `media/r2/14.mp3`; the Harry Potter question and answer clips were split so the feather lift appears in the answer clip. See [MEDIA-07 memo](../archive/phase-1/MEDIA-07-memo.md) for exact cues and technical verification.

**Background policy implemented 2026-12-17** (host: «Seichas nuzhno ubrat iz Muzikalnoi, ostalnie prover»). Before the change the mix was available only in Round 2 (by button) and absent in rounds 1, 3 and 5 — the reverse of the requested policy. Three new tests in `tests/e2e/media-playback.spec.js` failed first for that reason (background paused in image rounds; no path notice), then passed. The previous Round 2 background test was replaced because its expectation contradicts the new policy; the layout test now expects nine buttons in Round 1 (the new icon) with the same geometry checks. Full suite 26/26, three consecutive runs; `node --check script.js` clean. A 1280 × 720 screenshot shows the icon in the top-right corner, clear of the round label.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| Memo (draft) | All eighteen assets prepared, placed and sources moved before `/2-tests`. | Host directly requested cutting and moving the sources out of the incoming folder. Files fill already-mapped paths, `data.js` and runtime code are unchanged, and the full offline suite stayed green. Background behavior changes still follow the loop. |
| Memo → implement | Background policy implemented while SHELL-06 is still at `implement`, without a separate test plan; tests were written and seen red first. | Host asked for the change immediately. The red/green evidence is recorded in the Preparation Record; the test plan is written at `/4-close` from that record. |
| After preparation | Round 2 paths in this memo use the numbering before 2026-12-17, when the host removed slides 3 and 4 (see SHELL-06 Deviations). Old 05–25 are now 03–23: 05 → 03, 06 → 04, 08 → 06, 10 → 08, 15 → 13, 17 → 15, 24 → 22. | Host removed two Round 2 slides after the cuts were made. |
| After preparation | Later the same day the host removed slides 17 and 18 as well; the old 24 (Бременские) is now 20. | Host request. |
| Close | No separate MEDIA-02 test plan was created. | The host approved closing the documentation-only remainder based on the existing offline suite; the complete suite was rerun on 2026-12-18 and passed 41/41. |
| Close | MEDIA-03 content review / display rehearsal and MEDIA-05 listening review were closed based on the host's confirmation rather than separate new artifacts. | Host confirmed on 2026-12-18 that MEDIA-02, MEDIA-03 and MEDIA-05 were checked, complete and as designed. |
