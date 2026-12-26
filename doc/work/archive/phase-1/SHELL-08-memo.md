# Memo — SHELL-08 Background music seek control

| Field | Value |
| --- | --- |
| item | SHELL-08 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | approved |
| created | 2026-12-17 |
| closed | 2026-12-17 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The background mix `media/r2/bg.mp3` that plays under image rounds 1, 3 and 5 is 61 min 49 s long with no embedded chapters. The host can only mute or unmute it, so a song they dislike, or a quiet passage, cannot be skipped. The host asked for a way to scroll through the track.

## Scope

**In scope**

- A seek slider beside the existing top-right mute button, visible only where background music is available (image rounds), with an elapsed / total time readout.
- Dragging or using arrow keys on the slider moves the mix to that position; playback state (playing or muted) is unchanged.
- The slider stays disabled until the mix's duration is known, and is hidden when the mix failed to load.

**Out of scope**

- Next/previous song buttons: the mix has no chapters and no verified cue list; guessing song boundaries is rejected.
- Background music in music and video rounds, volume control, or replacing the mix with separate files.

## Approach

Add a native range input and a time label inside a top-right control group with the mute button. The slider's maximum follows the mix's duration once metadata loads; the playhead updates it while playing, except while the host is dragging. Changing the slider sets the mix position. Visibility follows the same rule as the mute button (spec: image rounds only), and the missing-mix fallback hides it. Nothing auto-plays because of seeking; question clip isolation is unchanged.

**Rejected alternative:** fixed plus/minus 30-second buttons only: slow for a 62-minute mix, and the slider is keyboard-accessible anyway.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| `data.js` | None | None |

## Interface Delta

New UI: range input `#background-music-seek` labelled «Перемотка фоновой музыки» and time readout `#background-music-time` in a `.background-music-controls` group with `#background-music-button`.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | None; native range input on the existing local `media/r2/bg.mp3`. |
| What does the host see when a required asset is absent or unplayable? | The existing path status; the slider is hidden. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes; the slider does not gate any control. |
| Could playback, hints or answers leak across slides? | No; seeking does not start playback, and clip isolation is unchanged. |
| What needs rehearsal on the intended TV or HDMI setup? | Host manually opened the quiz in the TV's own browser over home Wi-Fi and confirmed everything is visible and works as intended. |
| How it is proven by tests | `tests/e2e/media-playback.spec.js` background seek test and existing isolation/missing-mix tests. |

## Files

| Path | Change |
| --- | --- |
| `index.html` | Control group with seek slider and time readout. |
| `script.js` | Duration, playhead and seek wiring; visibility with the mute button; fullscreen toggle. |
| `style.css` | Control group layout and slider styling. |
| `tv-server.bat`, `tools/tv-server.js` | Double-click launcher and dependency-free LAN server for the TV browser. |
| `tests/e2e/media-playback.spec.js` | Seek test; hidden-slider assertions. |
| `tests/e2e/quiz-navigation.spec.js` | Fullscreen toggle and refusal tests. |
| `media/r3/04-answer.jpeg` | English month names (host request). |
| `doc/spec/new-year-2027-interactive.md`, `.github/copilot-instructions.md` | Runtime behaviour and project map. |
| `doc/backlog.md`, `doc/work/STATUS.md`, `doc/work/templates/test-plan.template.md`, `doc/work/archive/phase-1/SHELL-08-*` | Tracking, test-plan template, and workflow state. |

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present where applicable
- [x] Offline suite and JavaScript syntax checks green; no separate type-check or lint scripts are configured.
- [x] Domain Risk hard rules respected
- [x] Spec and project brief synced
- [x] Deviations recorded

## Open Questions

None. Host request 2026-12-17: «обязательно добавь там, где мы играем фоновую музыку, возможность прокрутки/продвижения по треку».

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| Memo | Backlog SHELL-08 planned next/previous by verified cues; reduced to a free seek slider. | The mix has no chapters; the host asked for scrolling through the track. Cue-based skipping can be a later item if a cue list appears. |
| Memo | Memo approved on creation. | The host gave the concrete requirement directly. |
| Tests | Fullscreen added to scope: the button and `F` call the browser Fullscreen API and toggle; F11 guidance only on refusal. The old keyboard test's guidance assertion was replaced by two fullscreen tests. | Host reported 2026-12-17 that the fullscreen button "does not work" on the computer; it only showed guidance by earlier spec. |
| Implement | `media/r3/04-answer.jpeg` re-rendered with English month names (2560×1440, rendered over `media/r3/04.jpeg`, exact text), same path. | Host request 2026-12-17; content-only, covered by existing answer-image tests. |
| Implement | Added `tv-server.bat` and `tools/tv-server.js` for optional TV-browser access over the home Wi-Fi; the server exposes only the quiz entry files and `media/` to private-network clients. Updated the project map and spec. | Host asked for a double-click local server and confirmed the TV browser works. |
| Implement | Updated the test-plan template's no-media progression row to avoid a stale fixed question count; recorded the count history in CONTOUR-04. | Current authored quiz has 51 questions after host-directed removals. |
| Close | Fullscreen behavior and the English-month answer image were included even though not in the original SHELL-08 scope; documented in their implementation deviations above. | Direct host requests. |
