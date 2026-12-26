# Memo — SHELL-01 Offline entry point and test harness

| Field | Value |
| --- | --- |
| item | SHELL-01 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | closed |
| created | 2026-12-17 |
| closed | 2026-12-17 |

<!-- No code anywhere in this memo: prose, tables and file paths only. -->

## Problem

The project has a specification and source script but no launchable app shell or repeatable browser check. Establish the smallest direct-from-disk entry point, expected local folder layout, round-selector screen, and development-only browser test harness so later shell items can add content and behavior without compromising offline launch.

## Scope

**In scope**

- Add a semantic root page with the Russian New Year quiz title and a visible selector listing all five specified rounds. Keep the selector a shell surface; round navigation and question behavior remain for SHELL-03.
- Add a local stylesheet and the five empty media-round directories, without adding, downloading, generating, or slicing real media.
- Establish a development-only browser test harness that opens the actual root page through `file://` with network access disabled and checks the title, selector, and local page dependencies.
- Document the exact setup and test commands after the approved harness is chosen.

**Out of scope** (at least two)

- Transcribing the 57 questions, hints, answers, and media mappings; that is SHELL-02.
- Implementing round or question navigation, hints, answers, keyboard shortcuts, final theme, timer, scoreboard, or playback; those belong to later SHELL items.
- Adding or sourcing real event media, or testing supplied media codecs and cues.
- Building a distributable single-file bundle, adding a server requirement, or publishing the project.

## Approach

Keep `index.html` as a classic, relative-resource entry point that works when opened directly from disk. Add only the title and five round choices needed to establish the page shell; reserve interactions and final presentation for their dedicated items. Keep the round media folders empty apart from directory placeholders. Use a development-only Playwright test against the actual `file://` page in the installed Microsoft Edge browser, with network disabled; verify the page title, five round choices, and successful local stylesheet load. The harness must not introduce a build step or runtime dependency.

**Rejected alternative:** testing only through a local development server would not prove the required `file://` launch path and could conceal offline restrictions.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Runtime quiz data | None; question records are SHELL-02 | No migration |
| Development test configuration | Add a development-only Playwright dependency, test script, and browser configuration | Development lockfile only; no runtime dependency |

## Interface Delta

Add a root-page title and a static, accessible selector containing the five round titles specified in the quiz specification. Add a development-only command to run the browser smoke test. Do not promise functional round selection in this item.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | The page uses only relative local HTML and CSS resources. The test runner is development-only and opens the real root page via `file://`; no runtime package, server, module loader, or build output is required. |
| What does the host see when a required asset is absent or unplayable? | This item adds no question media or player; the empty media directories are only the expected layout. Asset fallbacks are SHELL-04. |
| Can the host still navigate and reveal without media, network or special hardware? | The five rounds are visible on the shell screen; functional round navigation and reveals are deliberately out of scope. The page itself must render offline with media absent. |
| Could playback, hints or answers leak across slides? | No playback, hint, answer, or slide state exists in this shell item. Later behavior items own those guarantees. |
| What needs rehearsal on the intended TV or HDMI setup? | Confirm the title and all five round labels are visible and legible at the intended viewing distance; final TV layout and complete-round rehearsal remain release checks. |
| How it is proven by tests | Open the root page as a file in installed Edge with network disabled; assert the expected title, five round choices, local stylesheet load, no HTTP(S) requests, and no page errors. |

## Files

| Path | Change |
| --- | --- |
| `index.html` | Create the direct-file semantic page shell and five-round selector |
| `style.css` | Create minimal local shell styling; final TV theme is SHELL-03 |
| `media/r1/.gitkeep` through `media/r5/.gitkeep` | Create empty round-media directories only |
| `.github/copilot-instructions.md` | Update the brief to distinguish the delivered shell from planned quiz data and behavior |
| `package.json` | Add development-only browser test tooling and its documented command |
| `package-lock.json` | Lock development test dependencies |
| `playwright.config.js` | Configure the installed Edge browser for offline file-page tests |
| `tests/e2e/offline-shell.spec.js` | Add the browser smoke test for title, selector, local resources, and offline launch |
| `.gitignore` | Exclude local dependency and browser-test output directories |
| `doc/work/STATUS.md` | Record the active item and implementation stage |

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present where applicable
- [x] Browser test command green; no type-check or linter is introduced unless required by the chosen harness
- [x] Domain Risk hard rules respected
- [x] Spec and project brief synced if shell structure or launch behavior changes their stated contract
- [x] Deviations recorded

## Open Questions

1. Which browser harness should the shell use? — **Resolved with approval:** Playwright with the already-installed Microsoft Edge channel, offline mode enabled, and no browser download. This directly tests `file://` and keeps the runtime vanilla.
2. Should the selector be functional in this item? — **Resolved with approval:** No. Render all five accessible choices as the shell surface; implement round navigation under SHELL-03 so this item stays limited to launch scaffolding and its smoke test.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| `/3-implement` | Updated the project brief repository map and current-state paragraph. | The implementation created files previously labeled planned; leaving those labels would make the project map inaccurate. |
