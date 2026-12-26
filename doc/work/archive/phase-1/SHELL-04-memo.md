# Memo — SHELL-04 Local media controls and fallbacks

| Field | Value |
| --- | --- |
| item | SHELL-04 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | closed |
| created | 2026-12-17 |
| closed | 2026-12-17 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The quiz records identify local image, audio, and video assets, but question screens do not yet render or control them. Add local-only media presentation that remains recoverable when assets are absent, corrupt, unsupported, or rejected by the browser, and ensure question clips cannot overlap background music or continue after navigation.

## Scope

**In scope**

- Render the current question's media according to its round type, using the existing relative `mediaPath` and `mediaDescription` values without changing quiz records.
- Show an accessible fallback for missing, corrupt, or unsupported image/audio/video assets. Include the exact relative media path and source description; keep navigation, hint, and answer controls available.
- Use native browser controls for question audio/video, with a visible replay action; the native video controls provide mute. Do not start media automatically on question entry.
- Support the optional `media/r2/bg.mp3` track with an explicit host control, off by default. Prevent overlap with question audio/video and stop question playback when leaving or changing a question.
- Handle media error events and rejected playback attempts explicitly, without uncaught errors or unhandled promise rejections.
- Add offline browser checks using synthetic media/error fixtures only; do not obtain or add event media.

**Out of scope**

- Downloading, generating, converting, slicing, or adding actual image, audio, or video files; interpreting or verifying the host cue sheet or its source links.
- Changing `data.js` question text, mappings, or media paths.
- Implementing the SHELL-05 timer, scoreboard, score persistence, or wager automation.
- Reworking round navigation, hint/answer behavior, or the TV theme beyond the direct media layout/fallback needs.

## Approach

Keep the existing classic-script, direct-file architecture. `script.js` will bind local media to the active question and coordinate playback; `index.html` will provide semantic media and control containers; `style.css` will keep media and fallback content readable within the TV layout. An unavailable asset will hide its media element and show an accessible alert containing that record's exact relative path and source description. Playback errors, including a rejected `play()` promise, use the same recoverable fallback and do not disable quiz navigation, hint, or answer controls.

Question media starts only from an explicit host action. Leaving a question stops its clip. The optional background track starts only from its explicit control; if a question clip starts, background music pauses and stays paused until the host explicitly restarts it. Audio and video use native browser controls plus a visible `Повторить` action; video mute remains in its native controls. No media mapping or physical asset is changed.

Tests will run against the real `file://` entry point while offline. Use synthetic fixtures for missing/corrupt media and playback failures, never event clips or internet URLs.

**Rejected alternative:** Downloading sample clips to make playback tests realistic would violate the shell-phase media restriction and make tests depend on assets that are not part of the repository.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Quiz records and media mappings | None; consume existing `mediaType`, `mediaPath`, and `mediaDescription` fields | No migration |
| In-memory playback state | Track the active question media and whether optional background music is enabled/playing | Session-only; no persistence |

## Interface Delta

Add a media surface to the question view. Images render when available with their description as alternative text; audio/video use native playback controls and a visible `Повторить` button; optional background music has an explicit `Включить фоновую музыку` / `Выключить фоновую музыку` control. Media elements use stable IDs `question-image`, `question-audio`, `question-video`, and `background-music`; an error hides the failed media element and shows an accessible alert with the exact relative path and source description. Navigation, hint, and answer controls remain available independently of media success.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | No runtime dependency is added. Media uses only existing relative local paths; native browser media elements and local scripts/styles work when the folder is opened directly from disk. |
| What does the host see when a required asset is absent or unplayable? | An accessible fallback shows the exact relative path and source description; navigation, hint, and answer controls remain usable. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes. All 57 questions remain traversable without usable media, network, server, or special hardware. |
| Could playback, hints or answers leak across slides? | Leaving a question stops its clip; media never starts on entry. Background music is off by default, pauses when a question clip starts, and stays paused until manually restarted. SHELL-03 continues to reset hints and answers on question entry. |
| What needs rehearsal on the intended TV or HDMI setup? | Verify codecs, volume/mute controls, playback response, and visibility of the media fallback on the intended browser/device; actual TV rehearsal remains a release requirement. |
| How it is proven by tests | In offline Edge over `file://`, traverse all 57 questions without media; use synthetic image/audio/video failure fixtures and a rejected-play fixture; assert exact fallback path/description, no page errors or unhandled rejections, explicit playback controls, no autoplay, clip stop on navigation, no background/clip overlap, and zero network requests. |

## Files

| Path | Change |
| --- | --- |
| `index.html` | Add semantic question-media and playback-control containers |
| `script.js` | Render media and fallbacks; coordinate explicit playback, error recovery, and playback isolation |
| `style.css` | Style media and fallback surfaces within the responsive TV layout |
| `tests/e2e/media-playback.spec.js` | Add offline media fallback, controls, error, and playback-isolation coverage with synthetic fixtures |
| `tests/e2e/offline-shell.spec.js` | Update only if the existing no-media smoke assertions need to change |
| `doc/work/active/SHELL-04-memo.md` | Record scope and approved behavior |
| `doc/work/active/SHELL-04-test-plan.md` | Create the test plan in `/2-tests` |
| `doc/work/STATUS.md` | Track the active item and current loop stage |

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present where applicable
- [x] Full browser suite green; no type-check or linter is introduced unless required by the chosen harness
- [x] All 57 questions remain navigable without usable media
- [x] Missing, corrupt, unsupported, and rejected media show exact path and source description without uncaught errors
- [x] Question clips stop on navigation; background music and clips never overlap; nothing autoplays on question entry
- [x] Domain Risk hard rules respected; no media or network dependency added
- [x] Spec and project brief synced
- [x] Deviations recorded

## Open Questions

1. Should background music resume automatically after a question clip finishes? — **Approved:** No. Keep it paused until the host explicitly restarts it, preventing unexpected sound and ensuring there is never overlap.
2. Should the question media use native browser playback controls or a fully custom play/pause interface? — **Approved:** Use native `<audio controls>` and `<video controls>` for standard playback, plus an explicit replay action and the quiz's separate background-music toggle. This avoids rebuilding browser media controls while retaining the required repeat and isolation behavior.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| `/3-implement` | None | Implementation follows the approved files and behavior. |
| `/4-close` | `tests/e2e/offline-shell.spec.js` was not changed. | Its existing direct-file and no-network assertions remained valid and passed. |
| `/4-close` | Updated `doc/spec/new-year-2027-interactive.md`, `.github/copilot-instructions.md`, and `doc/backlog.md`; moved this memo and its test plan to the phase archive. | Required documentation sync, backlog completion, and lifecycle actions for the close step. |
