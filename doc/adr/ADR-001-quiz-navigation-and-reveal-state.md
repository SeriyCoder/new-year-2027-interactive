# ADR-001: Quiz navigation and reveal state

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-17 |

## Context

The quiz is hosted live on a shared screen. Navigation must not accidentally cross round boundaries, reveal state must not leak between questions, and keyboard shortcuts must remain usable without interfering with standard controls or requiring browser fullscreen support.

## Decision

- Each round is navigated independently. Previous and next controls are disabled at its boundaries; navigation never wraps or silently selects another round.
- Hints and answers are hidden on entry. Both reset on every question transition and on return to the round selector.
- Visible controls are the primary interaction. `H` toggles the hint, `Space` reveals the answer when no native control is being activated, and arrow keys navigate. Application shortcuts are ignored in text-entry controls.
- `F` and its visible control display Russian guidance for using the browser's fullscreen controls; the quiz does not depend on the Fullscreen API.

## Consequences

Hosts explicitly choose each round, and revisiting a question starts with a clean reveal state. The browser remains responsible for standard control activation and fullscreen behavior, while the quiz provides a manual fallback instruction.
