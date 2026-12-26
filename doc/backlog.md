# Backlog

IDs are `<EPIC>-<NN>`. Status: `[ ]` open, `[x]` done.
Only `/4-close` ticks a box.
Specification: [doc/spec/new-year-2027-interactive.md](spec/new-year-2027-interactive.md).

## CONTOUR — Process

The host waived the pre-release contour audit on 2026-12-18. The following
checks were retired without being performed and do not block RELEASE-01.

- CONTOUR-01 Verify at the next `/5-audit` the contour installed directly on
  2026-12-17
- CONTOUR-02 Verify the project brief's SHELL-02 data-status update at the
  next `/5-audit`.
- CONTOUR-03 Verify at the next `/5-audit` the 2026-12-17 direct edits of
  the brief and workflow rehearsal rule: primary delivery is this computer's
  browser; a TV's own browser over private Wi-Fi is optional via the local
  server. The brief's repo map includes the launcher and server helper.
- CONTOUR-04 Verify at the next `/5-audit` the 2026-12-17 direct edit of
  `tests.instructions.md`: question count 57 → 55 after two Round 4 slides
  were removed, then → 51 after the host removed four Round 2 slides
  (counts 10 / 21 / 7 / 10 / 3). The test-plan template row now says
  "all questions" instead of a fixed count.

- CONTOUR-05 Verify at the next `/5-audit` that
  [`/git-checkpoint`](../.github/skills/git-checkpoint/SKILL.md) still matches
  the VS Code checkpoint workflow and separates development from site releases.

## DOC — Documentation

- [ ] DOC-01 Reconcile the specification's repository-status statement with
  the local Git repository created after kickoff; do not imply publication.

## SHELL — Offline quiz

- [x] SHELL-01 Create the direct-file entry point, root file and media layout,
  round selector shell, and development-only browser test harness.
- [x] SHELL-02 Transcribe and verify the 57 Russian question records and
  their expected relative media paths.
- [x] SHELL-03 Implement round navigation, hint and answer reveals, shortcuts,
  and TV styling with usable focus and reduced motion.
- [x] SHELL-04 Implement media controls, playback isolation, and placeholders;
  verify the complete no-media run before adding real assets.
- [x] SHELL-05 Add the optional manual 30-second question timer (start, reset,
  expiry without reveal or advance). Scoreboard and wagers moved to LATER-01.
- [x] SHELL-06 Round 1 tile reveal and adjustable timer. Image rounds 1, 3 and
  5 have a 40 s default timer (10–60 s); music and video rounds have none.
  Rounds 1 and 3 use ten dissolving tiles, and Round 3 question 4 reveals its
  checked calendar only with the answer.
- [x] SHELL-07 Round 2 listening sequence: superseded by the host's decision
  to remove the timer and replace in-quiz original playback with optional
  YouTube links. Do not implement the timer-driven sequence. The links and
  timer removal are recorded in the SHELL-06 Deviations.
- [x] SHELL-08 Background music seek and real fullscreen (host requests
  2026-12-17): the 61 min 49 s `media/r2/bg.mp3` has no embedded chapters, so
  image rounds get a free seek slider with elapsed / total time beside the
  mute button. The fullscreen button and `F` now toggle browser fullscreen,
  with F11 guidance only if the browser refuses. Song-by-song skipping waits
  for a verified cue list; do not guess song boundaries. The answer calendar
  uses English month names, and a double-click helper serves the quiz to a TV
  browser on the same private Wi-Fi. All 36 offline tests pass; host confirmed
  the TV browser display and controls work as intended. On 2026-12-18 the
  host accepted the existing seek control and functionality as they are.
- [x] SHELL-09 Edit quiz prompts and update the Round 4 question 10 answer.
  Remove remarks that everyone already knows the film or character from
  question prompts across the quiz: Round 2 question 20 and Round 4
  questions 1–7, including question 4 by later host approval. Lightly edit the wording of Round 4
  questions 1, 5, 6 and 7 without changing what the player needs to answer.
  Keep all hints and answers unchanged except for Round 4 question 10,
  whose replacement text is below. Keep all media and reveal behavior
  unchanged. After local verification, update only `data.js` in the
  GitHub Pages release.
  - Prompt: «Самое эффектное появление капитана за всю историю кинематографа! Вопрос проще некуда: сколько стоила парковка этой тонущей лодки на пирсе?»
  - Hint: «Смотритель порта назвал минимальную цену в шиллингах, но Джек заплатил в три раза больше, лишь бы не записывать название лодки.»
  - Answer: «1 шиллинг (но Джек заплатил 3 шиллинга, чтобы в портовую книгу не записывали имя).»
  - Closed 2026-12-18: 42 offline tests passed; the host pushed the data-only
    change to the public game, whose complete data file matches the release copy.
    Revised text has not been rehearsed on the intended TV or HDMI display.

## MEDIA — Asset handoff

- [x] MEDIA-01 Integrate the supplied local media in correct browser-native
  formats, with cuts, actual extensions, per-question audio replacements and
  intact fallbacks. Cue sheet: `docs/Idea/media list.md`. Content quality and
  TV rehearsal moved to MEDIA-03 by host decision on 2026-12-17.
- [x] MEDIA-02 Close out the supplied media integration. Closed 2026-12-18:
  reconciled and archived its memo; the offline suite passed 41/41. Host
  confirmed the integration is complete and as designed. Background-track
  navigation is recorded under SHELL-08.
- [x] MEDIA-03 Host content review after SHELL-05 and MEDIA-02: confirm cut
  timing, R2 song identity, image readability and visual fit; re-cut as
  directed; run the offline rehearsal on the event display setup (this
  computer's browser, own screen or HDMI to a TV, or the TV's own browser
  over home Wi-Fi via `tv-server.bat`, added directly on 2026-12-17 at the
  host's request; verified with curl and Edge over the LAN address; host
  confirmed on 2026-12-17 that everything is visible and works on the TV).
  Host confirmed content review and rehearsal complete on 2026-12-18.
- [x] MEDIA-04 Extend `media/r4/04.mp4` (Harry Potter, «Левиоса» lesson; was
  `r4/05.mp4` before the 2026-12-17 renumbering) by
  3 s at the end so the feather lift is fully visible (host request
  2026-12-17). Superseded and closed in MEDIA-07 on 2026-12-18: 21 s question
  clip plus a 10 s answer clip `media/r4/04-answer.mp4` with the feather lift,
  shown on answer reveal.
- [x] MEDIA-05 Replace `media/r2/01.mp3` (Round 2 question 1, Mariah Carey —
  All I Want for Christmas Is You). Recut 2026-12-17 from the host's official
  video (0.1–7.1 s, +10 dB; see the MEDIA-02 memo Preparation Record).
  Host confirmed by ear on 2026-12-18 that the clip is correct; no further
  replacement was needed.
- [x] MEDIA-06 Recut two Round 2 clips (host requests 2026-12-17). Closed in
  MEDIA-07 on 2026-12-18 with the host's final cues from the recovered
  sources: `media/r2/10.mp3` (Ghostbusters) 6.439–16 s, 9.56 s;
  `media/r2/14.mp3` (Кино — «Группа крови») 9.929–21 s, 11.07 s.
- [x] MEDIA-07 Perform the remaining requested recuts as one change, combining
  MEDIA-04 and MEDIA-06. Done 2026-12-18: three recuts plus the Harry Potter
  answer clip swapped in on reveal; sources archived in `media-sources/`,
  previous cuts in `media-sources/unused/`; 41 offline tests green; host
  approved the result. MEDIA-05 was closed separately after host review.

## RELEASE — Event delivery

- [ ] RELEASE-01 Make the accepted quiz version available at a verified
  GitHub URL. The host accepted local play and waived another gameplay review
  on 2026-12-18. Confirm the repository, intended audience and delivery format
  (GitHub Pages for browser play, or GitHub Releases for a downloadable
  version) before publishing. The host previously requested the actual media
  for browser play; include it only if redistribution is authorized. Review
  the publishable files, privacy, repository history and media sizes before
  uploading. Record the verified link and any differences from the local quiz.
  2026-12-18 decisions and progress:
  - The host chose GitHub Pages from a separate free **public** repository that
    contains only the game. Drafts, docs, tests and project history are not
    published. Source control for development, if needed later, will use a
    different repository.
  - The existing private `SeriyCoder/new-year-2027-interactive-` cannot serve
    free Pages and holds a Copilot draft PR. It is not used.
  - The release snapshot was prepared outside the project at
    `D:\new-year-2027-interactive-release`. It has 59 files, 187.7 MiB in total:
    - `index.html`, `style.css`, `data.js`, `script.js` and `.nojekyll`.
    - The 54 referenced media files.
    - Excluded: `media/r2/orig/` and the `.gitkeep` files.
  - The only difference from the local quiz: `media/r2/bg.mp3` was re-encoded to
    192 kbps MP3 without cover art (84.9 MiB) to stay below GitHub's 100 MiB
    file limit. Its duration is unchanged (3708.7 s); the project file is
    untouched.
  - Release checks passed:
    - Text scan: no local paths, emails or secrets.
    - Media metadata: public titles only.
    - Path case matches.
    - A full decode of `bg.mp3` succeeded.
    - The 41-test suite passes 41/41 against the snapshot.
    - HTTP smoke test: all media loaded.
  - The host published and updated the site at
    https://seriycoder.github.io/new-year-2027-interactive/; commit `22ea0ef`
    contains SHELL-09. The live data file matches the release copy. A focused
    browser check verified Round 4 questions 1 and 10, the question 10 reveals,
    and video metadata; actual playback and the other changed slides were not
    checked on the live site. RELEASE-01 remains open for its remaining handoff.
  2026-12-26 decision (supersedes the separate development repository above):
  - The host chose to keep development on branch `dev` of the same public
    repository. `dev` (commit `1f957bd`) was created on top of `main` with the
    committed local project, including docs, tests, `idea.md` and
    `media/r2/orig/`; it is publicly readable. `main` and the site are
    unchanged (`22ea0ef`). `dev` keeps the published `media/r2/bg.mp3` because
    the local file exceeds GitHub's 100 MiB limit.
  - The old local `main` (`af81ff5`) shares no history with GitHub `main` and
    has no upstream; new work continues on `dev`. Updating the site means a
    separately approved merge of `dev` into `main`.

## LATER — Deferred, not in this version

- [ ] LATER-01 In-app scoreboard, points, teams and final-round wager
  tracking. Deferred by host decision on 2026-12-17: points and prizes are
  handled offline at the table.
