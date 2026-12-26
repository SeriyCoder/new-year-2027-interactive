# Memo — SHELL-02 Transcribe and verify quiz data

| Field | Value |
| --- | --- |
| item | SHELL-02 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | closed |
| created | 2026-12-17 |
| closed | 2026-12-17 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The quiz shell has no question records, so later navigation and media controls have nothing to present. Transcribe the five rounds from `idea.md` into the project's local data contract and add regression coverage for round counts, ordering, required fields, media paths, and representative exact source wording without implementing gameplay.

## Scope

**In scope**

- Create `data.js` as a classic local script exposing static quiz data through one documented `window.QUIZ_DATA` global. Group records by the five rounds; every question records its numeric round and one-based position, prompt, hint, answer, media description, and expected relative media path.
- Transcribe all five source tables in order: 10 character questions, 25 music questions, 7 logic questions, 12 video questions, and 3 final questions. Preserve the Russian source text and supplied non-Russian titles, punctuation, quotes, emoji, media descriptions, and approximate clip cue text.
- Add `data.js` to the root page using a relative classic script reference. Keep every expected asset path relative and keep the media directories empty.
- Add browser regression coverage for the loaded data shape, exact round counts and titles, sequential positions, unique expected media paths and round-appropriate extensions, required non-empty fields, UTF-8/emoji, and representative exact records from all five rounds.
- Extend the existing offline test command to run both shell and data browser checks, then record the exact command and manual source-comparison results.

**Out of scope** (at least two)

- Implementing round or question navigation, hints, answer reveals, keyboard shortcuts, the final TV theme, timer, or scoreboard; those belong to SHELL-03 and SHELL-05.
- Loading, creating, downloading, generating, or slicing real media, or changing the media folder contents.
- Implementing asset fallbacks, audio/video controls, playback isolation, or background music; those belong to SHELL-04.
- Silently correcting factual claims, changing answers, editing approximate cue times, or otherwise rewriting the host's script. Any approved editorial correction is separate from this transcription.

## Approach

Use the existing vanilla runtime: `data.js` is a classic relative script and publishes one static `window.QUIZ_DATA` object so the later controller can consume it without modules, a server, or a build step. Keep round metadata and question records explicit; each question carries its round number and one-based position, plus the source prompt, hint, answer, short media description, and expected file path. Reference the script from `index.html`, but do not render question content or add behavior. Use the existing offline Playwright runner in installed Edge to verify the data loaded on the real `file://` page and assert its structural invariants and representative source strings. Manually compare every record and its ordering against the corresponding table in `idea.md` during implementation.

**Rejected alternative:** embedding the question content directly in `index.html` would mix content with presentation and make later data validation and round navigation harder to maintain.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| `window.QUIZ_DATA.rounds` | Add the five round IDs, exact source titles, media type, and ordered question lists | Static browser data; no migration |
| Question record | Add round number, one-based position, source prompt, hint, answer, media description, and expected relative path | Static browser data; no persistence or migration |
| Browser test command | Run all browser specs, including shell and data regression checks | Development-only; runtime remains dependency-free |

## Interface Delta

The browser exposes `window.QUIZ_DATA` as a static global loaded from the local `data.js` classic script. No visible question, round-selection interaction, or gameplay control is added in this item.

The global has a `rounds` array. Each round has `id` (1–5), `title`, `mediaType` (`image`, `audio`, or `video`), and `questions`. Each question has `round`, `position`, `prompt`, `hint`, `answer`, `mediaDescription`, and `mediaPath`. Source quotation marks are retained as part of the text; editorial `(замена)` markers in round 4 question 3 and round 5 question 2 are not guest-facing text.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | Add only the relative classic `data.js` script to the existing entry page. The browser data remains local and does not use a server, module imports, network requests, or runtime packages. |
| What does the host see when a required asset is absent or unplayable? | No question is rendered in this item. Each record keeps its exact expected relative path and source description for SHELL-04 to display as a fallback; no asset file is required here. |
| Can the host still navigate and reveal without media, network or special hardware? | The shell remains usable as before; no navigation or reveal behavior is introduced. Data records and paths load without network, and media folders stay empty. |
| Could playback, hints or answers leak across slides? | There are no slides or playback states in this item. Answers and hints exist only in the static source data and are not added to the visible page. |
| What needs rehearsal on the intended TV or HDMI setup? | Confirm the existing shell still opens locally; viewing-distance typography and full question rendering are later presentation and release checks. |
| How it is proven by tests | Load the actual page over `file://` in offline Edge; assert the global exists, has 5 rounds with counts 10 / 25 / 7 / 12 / 3, 57 unique correctly mapped relative paths, sequential positions, required fields, and representative exact Russian and emoji text. Manually compare all 57 records against the five source tables and record the result. |

## Files

| Path | Change |
| --- | --- |
| `data.js` | Create the five-round static data global with all 57 source records |
| `index.html` | Load `data.js` through a relative classic script reference |
| `tests/e2e/quiz-data.spec.js` | Create offline browser regression checks for the data contract |
| `package.json` | Extend the existing offline test command to run every browser spec |
| `.github/copilot-instructions.md` | Update the brief to reflect the created data file |
| `doc/backlog.md` | Record the brief's contour edit and the stale repository-status finding for later follow-up |
| `doc/spec/new-year-2027-interactive.md` | Reconcile the media handoff section with the newly supplied cue sheet; local media remains absent |
| `doc/work/active/SHELL-02-memo.md` | Record this approved-scope proposal and decisions |
| `doc/work/active/SHELL-02-test-plan.md` | Create the test plan in `/2-tests` |
| `doc/work/STATUS.md` | Track the active item and current loop stage |

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present where applicable
- [x] Full browser suite green; no type-check or linter is introduced unless required by the chosen harness
- [x] Exactly five rounds and 57 questions with per-round counts 10 / 25 / 7 / 12 / 3
- [x] Every question has the required source fields, sequential round position, and correct unique relative media path
- [x] All source records have been manually compared in order against `idea.md`; representative exact-text and emoji assertions pass
- [x] Domain Risk hard rules respected; no real media or runtime dependency added
- [x] Spec and project brief synced if the data contract or entry-point map needs clarification
- [x] Deviations recorded

## Open Questions

1. Should the records be exposed to the future controller as a browser global or an ES module? — **Approved:** Use the single `window.QUIZ_DATA` global in a classic local script; ES modules can fail under direct `file://` loading and violate the offline launch contract.
2. How should questionable or inconsistent wording in the source script be handled during transcription? — **Approved:** Preserve the supplied text verbatim and list any editorial concern separately for the host; do not silently change the script or answers in this data-only item.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| `/2-tests` | Removed the editorial `(замена)` marker from the expected round 5 question 2 prompt and accepted explicit classic-script MIME types in the test. | The specification excludes editorial annotations, and a classic script may legitimately specify its JavaScript MIME type. |
| `/3-implement` | Updated the project brief and recorded `CONTOUR-02` and `DOC-01` in the backlog. | The brief incorrectly said quiz data did not exist, and the specification's repository-status statement predates local Git initialization. |

## Host review notes

- Round 1 question 7's media description names Olaf, so displaying it as an unavailable-media fallback would reveal the answer. Preserve it as requested and flag it for rehearsal.
- Round 3 question 1 treats the presence of antlers as proof that the whole reindeer team is female. This is a claim for the host to review, not a change to the source answer.
- Round 2 question 4 names two musical alternatives, and the round 4 clip cue times are approximate. Confirm the selected recording and actual timings when the host supplies media.
- A host-provided source and cue list now exists at `docs/Idea/media list.md`; its links and cut notes have not been independently verified and are not the media assets themselves.
