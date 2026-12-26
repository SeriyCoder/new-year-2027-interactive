# Memo — SHELL-05 Question timer

| Field | Value |
| --- | --- |
| item | SHELL-05 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | closed |
| created | 2026-12-17 |
| closed | 2026-12-17 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The specification (Player experience, Milestones `SHELL-05`) requires a manually started, resettable 30-second question countdown. Its expiry must not reveal the answer or advance, and it must never start on its own. The question screen has no timer yet, so the host has no on-screen way to give guests a fixed answering time. Scoring, points and wagers are out of this version (`LATER-01`).

## Scope

**In scope**

- A visible timer on the question screen showing the remaining time, starting at 0:30 and idle until the host acts.
- Russian controls «Старт таймера» and «Сброс таймера», usable by mouse and keyboard with visible focus.
- A visible, non-blocking «Время вышло!» state at 0:00 that does not reveal the hint or answer and does not change the question.
- A fresh idle timer on entering any question, revisiting a question, starting a round and returning to round selection.
- TV-readable styling in the existing navy and gold theme; no motion that ignores reduced-motion preferences.

**Out of scope** (at least two)

- Scoreboard, points, teams and wager tracking (`LATER-01`).
- A New Year midnight countdown (not in the specification; can be filed separately if the host wants it).
- An audible expiry signal or any new media asset.
- Configurable durations per round or per question.
- Pause and resume as a separate action (reset covers the host's need; see Open Question 2).

## Approach

The timer lives entirely in `script.js` with the other host controls; `data.js` is unchanged. The remaining time is derived from a deadline taken at the moment the host presses start, so a slow or throttled browser tab cannot make the countdown drift; a periodic tick only refreshes the display. Starting while it already runs does nothing; reset stops the tick and restores 0:30 in the idle state; reaching zero stops the tick, shows 0:00 and «Время вышло!», and leaves every other control enabled. The navigation paths that already clear hint and answer state (`startRound`, `enterQuestion`, `returnToRounds`) also reset the timer, so no countdown survives a slide change. The timer never touches the hint, answer, media or navigation state, and those controls never wait for it. The display uses a polite live region announced only on start, reset and expiry, not every second.

**Rejected alternative:** a CSS-animation-only countdown — it cannot reliably report expiry to the script and would freeze under reduced motion.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Quiz data in `data.js` | None | None |
| Runtime timer state in `script.js` | New in-memory state: running flag, deadline, displayed remaining seconds, expired flag | Not persisted; lost on reload by design |

## Interface Delta

- `index.html`: a timer group in the question screen with a time display, a status line and the two buttons above.
- `style.css`: large tabular-digit timer display, expired-state emphasis that works without colour alone.
- No keyboard shortcut; only the visible timer buttons control it. Existing shortcuts are unchanged and do not affect the timer.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | Only existing local `index.html`, `script.js` and `style.css`; no new file, asset, font or network use. |
| What does the host see when a required asset is absent or unplayable? | Unchanged media fallback; the timer works identically with the whole `media` folder absent. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes; the timer never disables or gates navigation, hint or answer controls, before, during or after expiry. |
| Could playback, hints or answers leak across slides? | No timer state survives a slide change; expiry reveals nothing and does not start or stop media. |
| What needs rehearsal on the intended TV or HDMI setup? | Readability of the digits and the «Время вышло!» state from 3–4 m, and that the timer group does not push host controls off-screen. Done in `MEDIA-03`. |
| How it is proven by tests | New `tests/e2e/question-timer.spec.js` over `file://` with Playwright's controlled clock: no autostart on entry, start counts down, reset restores 0:30, expiry at 30 s shows the expired state with hint and answer still hidden and the question unchanged, navigation and reveals work while running and after expiry, fresh timer after next, previous, revisit and round return, and no uncaught errors in the no-media run. Existing 15 tests remain green. |

## Files

| Path | Change |
| --- | --- |
| `index.html` | Add the timer group to the question screen |
| `script.js` | Timer state, start, reset, tick, expiry, reset on slide changes |
| `style.css` | Timer display and expired-state styling |
| `tests/e2e/question-timer.spec.js` | New browser tests (written in `/2-tests`) |
| `tests/e2e/quiz-navigation.spec.js` | Update the display test's expected control count for the two timer buttons |
| `doc/spec/new-year-2027-interactive.md` | Sync final timer behavior and controls during close |
| `.github/copilot-instructions.md` | Close step: question timer no longer "planned" |
| `doc/work/active/SHELL-05-test-plan.md` | Created in `/2-tests` |
| `doc/backlog.md` | Mark SHELL-05 complete |
| `doc/work/STATUS.md` | Reset active item and append it to the closed log |
| `doc/work/archive/phase-1/SHELL-05-memo.md` | Archive this memo during close |
| `doc/work/archive/phase-1/SHELL-05-test-plan.md` | Archive the test plan during close |

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present where applicable
- [x] Full suite green; no type-check or lint command is configured in the project stack instructions
- [x] Domain Risk hard rules respected
- [x] Spec and project brief synced
- [x] Deviations recorded

## Open Questions

Resolved by host approval on 2026-12-17:

1. Keyboard shortcut — no; use the visible buttons.
2. Pause/resume — no; provide start and reset only.
3. Expiry sound — no; show «Время вышло!» without sound.
4. Question coverage — show the idle timer on every question, including music and video questions.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| `/3-implement` | Updated `tests/e2e/quiz-navigation.spec.js` to expect eight question-screen buttons instead of six. | The two approved timer controls change the real button count; retaining six would make the existing display regression test fail for the intended UI addition rather than a presentation defect. |
| `/4-close` | Updated the specification, project brief, backlog and STATUS; moved the memo and test plan into the phase archive. | Required behavior sync, backlog completion, and lifecycle close actions. |
