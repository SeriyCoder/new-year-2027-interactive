---
applyTo: 'tests/**'
description: 'Test rules: red first, mandatory domain-risk category and approved routes.'
---

# Tests

Keep tests in `tests/`; name behavior checks `*.test.*` and browser smoke checks `*.spec.*`. `SHELL-01` selects the development-only runner and documents its commands. Browser smoke must open the real entry point over `file://`; use synthetic fixtures for media failure and playback, not event media.

- Tests are written in `/2-tests`, before implementation, and must fail first
  for the intended reason.
- Never weaken, skip or delete a test to make it pass. A wrong test is fixed in
  the open, with the reason recorded in the memo's Deviations.
- No network in any test.
- Test names state behaviour, not the function under test.

## Mandatory Category — Offline Playability

Changes to entry-point dependencies, quiz data and mappings, navigation or media and host controls trigger this category. Retain the shared baseline and add focused tests for the changed behavior:

- Direct-file launch: title and round selector work, with no network requests.
- No-media progression: all 51 questions are reachable, and hints and answers still work.
- Asset failure: unavailable image, audio, or video shows the exact relative path and source description without uncaught errors or unhandled rejections.
- Playback isolation: leaving a question stops its clip; no question clip overlaps background audio.
- Hidden answer state: no hint or answer is carried to the next question or revealed by timer expiry.

## Degenerate Cases

Always consider: empty input; single element; all values equal; maximum
realistic size; no feasible solution.

The maximum authored fixture is five rounds and 51 questions, with 21 in the largest round. Exercise boundaries with an empty fixture and a single-question fixture when the changed logic accepts them; the no-playable-media case is the full quiz with no usable assets.
