---
applyTo: '**'
description: 'New Year 2027 Interactive working contour: STATUS first, step loop, domain risk, handoff format.'
---


# Workflow

## Start

Read [STATUS.md](<../../doc/work/STATUS.md>) before answering anything about
project state or next steps, then the active memo if one exists.

## The Loop

| Step | Command | Requires stage | Sets stage | Never |
| --- | --- | --- | --- | --- |
| 1 | `/1-memo <ID>` | `idle` | `memo` | Writes code or tests |
| 2 | `/2-tests` | `memo`, memo approved | `tests` | Writes production code |
| 3 | `/3-implement` | `tests` | `implement` / `blocked` | Exceeds the memo, weakens a test |
| 4 | `/4-close` | `implement`, suite green | `idle` | Runs git |
| 5 | `/5-audit` | any | unchanged | Changes source code |

One item at a time. Scope creep becomes a backlog item, never a silent addition.


Use the loop for launch, media and fallback behavior, navigation, hint or answer visibility, host controls, and changes to question order, answers, or asset mappings. A one-file correction to a typo or purely cosmetic styling can be direct if it does not change meaning, TV readability, focus, or control visibility.

## Domain Risk — Hard Rule

**Offline Playability.**

- Launch `index.html` over `file://` with no network, server, build, or runtime package. All runtime resources are relative and local.
- Keep media mappings in `data.js` and recovery/playback state in `script.js`; styles and media assets must not control quiz progression.
- Missing, corrupt, and unsupported media must expose the exact path and description without blocking navigation, hints, or answers.
- Entering or leaving a slide must never start media automatically or leave the previous question clip playing. Question clips and background music cannot overlap.
- Release acceptance includes an offline rehearsal on the intended display setup (this computer's browser, on its screen or HDMI to a TV), not just an automated test.

A change that weakens any of these is rejected regardless of approval.

## Handoff Block

Every step ends its reply with these five parts, written for someone who has
not read the step definition:

1. **Status** — `was → now`, and what that means.
2. **What happened** — one or two plain sentences.
3. **Where it lives** — links to every artifact touched.
4. **What I need from you** — numbered decisions, each with a recommendation.
5. **Next** — the exact next command and what it does.

If a bare "approved" is not a complete answer, the recommendations are missing.

## Approval Rule

"approved" means: apply every recommendation, record it in the artifact (not
only in chat), advance the stage, and run **exactly one** next step, then hand
off again. A partial approval is not an approval. No approval overrides a gate:
a red suite, missing offline playability tests, or an unapproved memo.

## Contour Files

These files are the process itself:

- `.github/skills/<N>-<step>/SKILL.md` — the step logic, defined once; each
  keeps `disable-model-invocation: true` so it runs only as an explicit `/`
  command. No `.github/prompts/` step files: they are the legacy format
- `.github/instructions/*.instructions.md`
- `.github/copilot-instructions.md`
- `doc/work/README.md`, `doc/work/STATUS.md` field names
- `doc/work/templates/*.md`

Edit them **directly** — no memo, no tests, no close step. Record each edit as a
`CONTOUR-*` backlog item; the next review verifies the contour still holds
together. A process cannot validate a change to itself.

## Conventions

- Never run git. Suggest commands as text.
- Shell: PowerShell 5.1 — chain with `;`, never `&&`.
- Working documents, memos, backlog and specs: English. Chat replies
  follow the user's language.
- Working documents live in `doc/work/`; the specification in `doc/spec/new-year-2027-interactive.md`.
