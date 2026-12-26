# Audit — <YYYY-MM-DD>

## Backlog Drift

Ticked items without code, code without items, stale in-progress items.

## Documentation Drift

Spec vs code; project brief repository map vs folders.

## Working-Folder Hygiene

Stray files in `active/`, STATUS matching reality, unarchived closed items.

## Decision Coverage

Lasting decisions without an ADR.

## Offline Playability Coverage

Paths named in `tests.instructions.md` without the mandatory category; broken
hard rules from the Domain Risk section of `workflow.instructions.md`.

## Convention Compliance

Layering, forbidden patterns, contour files consistent with each other, step
skills that keep `disable-model-invocation: true` and have no legacy
`.github/prompts/` duplicates.

## Findings

| # | Severity | Finding | Location | Backlog item |
| --- | --- | --- | --- | --- |

Severity: **HIGH** — offline playability violated or untested, or data can be lost.
**MEDIUM** — docs contradict code, or a broken convention that will spread.
**LOW** — cosmetic.

## Actions Taken

-
