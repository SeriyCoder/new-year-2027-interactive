# Memo — SHELL-03 Round navigation, reveals, and TV presentation

| Field | Value |
| --- | --- |
| item | SHELL-03 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | closed |
| created | 2026-12-17 |
| closed | 2026-12-17 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The app currently exposes the five rounds only as a static list, so the host cannot start or move through the 57 source questions. Add an offline controller and readable question screen that supports round selection, in-round navigation, deliberate hint and answer reveals, and the specified keyboard shortcuts without allowing a missing media asset or keyboard focus state to hide controls or expose answers.

## Scope

**In scope**

- Replace the static round list with an accessible title/round-selection screen. Choosing a round starts its first question; provide a visible way to return to round selection.
- Implement question rendering from `window.QUIZ_DATA`: current round and question position, prompt, hidden hint and answer, visible hint and answer controls, and previous/next controls. On every question entry, reset hint and answer visibility.
- Implement left/right arrow navigation, `H` hint toggle, `Space` answer reveal, and `F` fullscreen guidance in Russian. Do not steal normal keyboard activation from focused buttons, links, or form controls; ignore application shortcuts while text-entry controls are active.
- Handle the start, end, and revisit boundaries according to the approved recommendation in Open Question 1; navigation must not silently wrap or change to a different round.
- Apply the specified high-contrast, dark navy and gold TV presentation, large text, responsive layout, visible keyboard focus, and reduced-motion behavior.
- Add offline browser tests for all five rounds, all 57 questions, previous/next boundary behavior, reset on revisit, hidden hints and answers, keyboard and focus behavior, and no-network operation.

**Out of scope** (at least two)

- Adding, downloading, generating, or slicing image, audio, or video files; interpreting the supplied cue sheet; or changing any media mappings.
- Implementing image/audio/video playback, asset error fallbacks, background music, or playback isolation; these belong to SHELL-04.
- Adding the optional countdown timer, scoreboard, score persistence, or wager automation; these belong to SHELL-05.
- Rewriting source prompts, hints, answers, and media descriptions, or fact-checking the source script.

## Approach

Keep the existing root page and classic local-script setup. Add `script.js` as the controller for a small view state containing the selected round and current question; read the records from `window.QUIZ_DATA` without altering them. Render one question at a time, keeping hint and answer content hidden until the host requests it. Explicit controls and keyboard shortcuts use the same reveal and navigation actions. Returning to the round selector and starting again establishes a fresh question state. Keep missing-media handling independent: the question screen and controls remain usable with every media folder empty, while media display and error recovery stay with SHELL-04. Use reduced-motion-aware CSS so reveal transitions do not interfere with content access.

**Rejected alternative:** automatically advancing from the final question in one round into the next would make accidental key presses cross a round boundary and conceal the host's round-selection decision.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Runtime question data | None; consume the existing five rounds and 57 question records | No migration |
| In-memory view state | Track selected round, question position, hint visibility, and answer visibility | Session-only; no persistence |

## Interface Delta

Replace the static round list with an accessible round selector and a question view. Add Russian buttons for starting a round, returning to round selection, previous/next question, hint toggle, answer reveal, and fullscreen guidance. Add a visible question counter. The hint and answer remain hidden until explicitly requested, and out-of-round boundary controls do not wrap.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | Add only the relative classic `script.js` controller and local CSS. The UI reads the already loaded data global; no network, server, module import, runtime package, or persistence is introduced. |
| What does the host see when a required asset is absent or unplayable? | Navigation, prompt, hint, and answer controls remain usable even when media folders are empty. This item does not implement a media element or fallback card; SHELL-04 owns the exact-path fallback. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes. Start and complete every round using local quiz data alone; media absence must not disable navigation or reveal controls. |
| Could playback, hints or answers leak across slides? | There is no playback in this item. Hint and answer visibility resets on every question entry and when returning to round selection; the answer is initially hidden for every question. |
| What needs rehearsal on the intended TV or HDMI setup? | Check legibility of prompts, round labels, counters, and controls from 3–4 meters, along with focus visibility and whether all controls fit at the intended resolution. Final device rehearsal remains required before release. |
| How it is proven by tests | In offline Edge, open the real `file://` entry point; traverse all five rounds and all 57 questions without media; assert navigation boundaries, hint/answer reset and hidden states, keyboard shortcuts, focused-control behavior, visible focus, reduced-motion compatibility, no page errors, and no network requests. |

## Files

| Path | Change |
| --- | --- |
| `index.html` | Add the controller script and replace the static list with accessible screen containers and controls |
| `script.js` | Implement round selection, question navigation, state reset, hint/answer reveal, shortcuts, and fullscreen guidance |
| `style.css` | Add the final TV theme, responsive question layout, focus treatment, and reduced-motion behavior |
| `tests/e2e/quiz-navigation.spec.js` | Test round and question navigation, all-question traversal, state resets, keyboard shortcuts, focus handling, and offline behavior |
| `tests/e2e/offline-shell.spec.js` | Update the shell smoke test for the interactive selector if its existing assertions change |
| `.github/copilot-instructions.md` | Mark `script.js` as implemented and update the current project state |
| `doc/work/active/SHELL-03-memo.md` | Record the design proposal and decisions |
| `doc/work/active/SHELL-03-test-plan.md` | Create the test plan in `/2-tests` |
| `doc/work/STATUS.md` | Track the active item and current loop stage |

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present where applicable
- [x] Full browser suite green; no type-check or linter is introduced unless required by the chosen harness
- [x] All five rounds and 57 questions are reachable without media or network
- [x] Hint and answer begin hidden and reset on every question entry and selector return
- [x] Keyboard and visible controls work without interfering with standard focused-control activation
- [x] Boundary navigation does not wrap or silently change rounds
- [x] TV contrast, readable sizing, responsive fit, visible focus, and reduced motion are verified
- [x] Domain Risk hard rules respected; no media or network dependency added
- [x] Project brief and repository map synced
- [x] Deviations recorded

## Open Questions

1. What should happen at the first and last question in a round? — **Approved:** Keep navigation within the selected round, disable the previous/next button at its boundary, and never wrap. The host can return to the round selector and deliberately choose another round.
2. Which interactions should be available on the title and question screens? — **Approved:** Use visible start/return, previous/next, hint, and answer buttons alongside the agreed shortcuts, with the same actions sharing one behavior and visible focus.
3. What should `F` do when browser fullscreen is unavailable or refused? — **Approved:** Show a Russian tip explaining how to enter or exit fullscreen manually; do not make question navigation depend on the fullscreen API.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| `/3-implement` | None | Implementation follows the approved files and behavior. |
| `/4-close` | `tests/e2e/offline-shell.spec.js` was not changed. | Its existing semantic round-list and no-network assertions remained valid and passed after the selector became interactive. |
| `/4-close` | Updated `doc/spec/new-year-2027-interactive.md` and `doc/backlog.md`, then moved this memo and its test plan to the phase archive. | Required documentation sync, backlog completion, and lifecycle actions for the close step. |
