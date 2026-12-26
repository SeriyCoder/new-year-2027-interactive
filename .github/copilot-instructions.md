# New Year 2027 Interactive — Project Brief

## Start Here

1. Read [STATUS.md](../doc/work/STATUS.md).
2. If `active_memo` is set, read that memo.

## What This Is

An offline Russian-language New Year 2027 interactive quiz run by a host from a browser on this computer; everyone can watch that browser on its screen, on a TV over HDMI, or open the quiz in a TV browser over private home Wi-Fi using the optional local server. The specification, workflow, direct-file page shell, quiz data, round navigation, hint/answer reveals, local media controls with recoverable fallbacks, background-music seeking, fullscreen controls, and adjustable 40-second image-round timer are ready. The quiz itself has no runtime dependency; `tv-server.bat` is an optional Node.js helper. There is no in-app scoring (points and prizes are handled offline), hosted service, or account system.

## Repository Map

| Path | Read this when… |
| --- | --- |
| `doc/spec/new-year-2027-interactive.md` | You need required behaviour or acceptance checks |
| `doc/backlog.md` | You need the next item or want to file a new one |
| `doc/work/STATUS.md` | You need the current item and stage |
| `doc/work/README.md` | You need the loop, file naming or lifecycle |
| `doc/work/templates/` | You are writing a memo, test plan or audit |
| `doc/work/active/` | You are continuing the item in flight |
| `doc/work/archive/` | You need the reasoning behind a closed item |
| `doc/work/audits/` | You need past drift findings |
| `.github/skills/` | You are running a loop step — the step definitions |
| `.github/instructions/` | You need path-scoped rules |
| `idea.md` | You need the Russian source script or asset descriptions |
| `docs/Idea/media list.md` | You need the host-provided audio and video source links and cue notes; verify before use |
| `index.html`, `style.css` | You need the entry point or current presentation |
| `data.js` | You need the quiz records and media paths |
| `script.js` | You need round navigation, reveal state, keyboard controls, the question timer, background-music seek, fullscreen controls, media playback, and recovery |
| `tv-server.bat`, `tools/tv-server.js` | You need to launch and inspect the optional private-Wi-Fi server for a TV browser |
| `media/r1/` through `media/r5/` | You need integrated local media or to check the still-missing slots listed in `data.js` |
| `tests/` | You need browser and data regression checks |

## The Loop

| Step | Command |
| --- | --- |
| Memo | `/1-memo <ID>` |
| Tests (red) | `/2-tests` |
| Implement (green) | `/3-implement` |
| Close | `/4-close` |
| Audit | `/5-audit` |

## Non-Negotiable

1. **Offline Playability** — launch directly from disk and finish all five rounds without network or media.
2. Keep the guest UI in Russian and preserve the source prompts, hints, answers and media descriptions.
3. Keep the runtime vanilla; any test tooling is development-only.
4. Do not source or add real media during the shell phase. Get separate approval before public release; do not publish event media or drafts by default.

## Environment

PowerShell 5.1: chain with `;`, never `&&`. Git belongs to the user — never run
it; suggest commands as text.
