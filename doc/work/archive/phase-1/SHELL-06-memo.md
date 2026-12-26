# Memo — SHELL-06 Round 1 tile reveal and adjustable timer

| Field | Value |
| --- | --- |
| item | SHELL-06 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | approved |
| created | 2026-12-17 |
| closed | 2026-12-17 |

## Problem

In Round 1 «Узнай персонажа» the whole picture is visible as soon as the question opens, so there is no gradual guessing. The host wants the image hidden under ten horizontal tiles that dissolve in random order while the timer runs. The fixed 30-second timer is also too short: the host wants 40 seconds by default in image rounds, adjustable up to 60 seconds, with the chosen length kept for all following image-round questions. Later host decisions exclude timers from the music and video rounds.

## Scope

**In scope**

- Image-round timer: 40 seconds by default in Rounds 1, 3 and 5, adjustable from 10–60 seconds in steps of 5. The chosen length applies immediately to an idle or expired timer and to later image-round questions until page reload; it cannot be changed while the timer runs. Later host decision: no timer or timer controls in Rounds 2 and 4.
- Round 1 and, by later host extension, Round 3: the question image opens covered by ten opaque tiles. Round 1 uses horizontal strips; Round 3 uses jagged mosaic figures. Starting the timer begins the reveal. With duration T and tenth S = T / 10, a random tile disappears quickly (0.6 s, or S if shorter) at the start; each later tile fades over its tenth so the last is gone exactly at T. The order is a fresh random permutation on every start.
- Reset covers the image again while the answer is hidden; once the answer is revealed the image stays uncovered until the host leaves the question. Entering or leaving a question covers it again. Timer expiry leaves the image fully uncovered. Revealing the answer uncovers the whole image at once; the hint does not affect tiles.
- Round 3 question 4 keeps the plain calendar until the answer is revealed, then loads `media/r3/04-answer.jpeg`. On navigation the question image is restored. A missing answer image uses the standard path-and-description fallback without hiding the text answer.

**Out of scope**

- Tiles in Round 5.
- Persisting the chosen duration across page reloads, a pause button, sound, or automatic timer start.
- Scoring or any per-player competition (LATER-01).

## Approach

Keep timing in `script.js`: the existing deadline-based timer gains a configurable duration, and the same elapsed time drives tile opacity through `requestAnimationFrame`, so tiles and the countdown cannot drift apart. The tiles live in a wrapper around the existing question image in `index.html`, so they cover exactly the image box; `style.css` only lays them out. The wrapper is hidden whenever the image is hidden, so the missing-image fallback with its exact path and description is never covered.

**Rejected alternative:** CSS transitions with per-tile delays — they cannot be restarted reliably on reset and cannot be checked deterministically with the test clock.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Quiz data | None | None |
| Session state | Timer duration held in memory, default 40 s | Lost on reload by design |

## Interface Delta

Russian select «Время» (10–60 s) beside the timer buttons in image rounds only. Round 1 images appear as ten covered strips and Round 3 images as ten covered mosaic pieces until the timer runs or the answer is revealed.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | None; plain DOM elements and `requestAnimationFrame`. |
| What does the host see when a required asset is absent or unplayable? | The existing fallback with exact path and description, never covered by tiles. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes; the timer and tiles never gate navigation, hints or answers, and the answer reveal always uncovers the image. |
| Could playback, hints or answers leak across slides? | Tiles reset to covered on every question entry and exit; hint and answer state is unchanged. |
| What needs rehearsal on the intended TV or HDMI setup? | Readability of the tile animation and timer select on the event display (MEDIA-03). |
| How it is proven by tests | Playwright with the installed clock: default 40 s, duration select bounds and persistence, tile counts at defined instants, random order, answer uncover, reset and navigation re-cover, fallback not covered, layout at 1280 × 720. |

## Files

| Path | Change |
| --- | --- |
| `index.html` | Image wrapper with ten tiles; duration select; outbound YouTube link. |
| `script.js` | Configurable image-round duration, tile scheduling, reset and reveal hooks; answer-image replacement; YouTube link setup; no timers for music/video rounds. |
| `style.css` | Tile overlay, select styling and YouTube link layout. |
| `data.js` | Round 3 question 4 answer illustration mapping; host-approved Round 2 text and original URL updates. |
| `media/r3/04-answer.jpeg` | Separate checked calendar image, shown only with the answer. |
| `tests/e2e/question-timer.spec.js` | Update 30 s expectations to 40 s; duration select and persistence; assert no timer in Rounds 2 and 4. |
| `tests/e2e/tile-reveal.spec.js` | Tile behavior and fallback tests. |
| `tests/e2e/quiz-data.spec.js`, `tests/e2e/quiz-navigation.spec.js`, `tests/e2e/media-playback.spec.js` | Record content, answer-image reveal/fallback, outbound music-link behavior, and updated question traversal coverage. |
| `doc/spec/new-year-2027-interactive.md`, `doc/backlog.md`, `doc/work/STATUS.md`, `doc/work/archive/phase-1/SHELL-06-*`, `doc/work/active/MEDIA-02-memo.md` | Contract, media records, tracking and workflow state. |

## Definition of Done

- [x] Default 40 s in image rounds; select 10–60 s persists across image rounds. Rounds 2 and 4 have no timer.
- [x] Round 1 strips and Round 3 mosaic follow the schedule, random order, re-cover on reset and navigation, uncover on answer and expiry.
- [x] Fallback never covered; full offline suite green; layout at 1280 × 720 intact.
- [x] Round 3 question 4 shows the checked calendar only after answer reveal; its text answer remains usable if the answer image is missing.
- [x] Round 2 links to the supplied YouTube originals on request; optional links open separately and never load until clicked.
- [x] Deviations recorded.

## Open Questions

1. Lower bound and step of the duration select? — **Decided (autonomous, host asked for the work to be finished without waiting):** 10–60 s in 5 s steps.
2. Should the reveal answer uncover the image? — **Decided:** yes, at once; otherwise the answer card would show beside a hidden picture.
3. Remember the duration after reload? — **Decided:** no; reload returns to 40 s, which is a safe event default.
4. Tiles in Rounds 3 and 5? — **Updated by host:** Round 3 uses mosaic tiles; Round 5 has no tiles.

Approval: the host's message of 2026-12-17 states the behaviour and asks for it to be finished while media is being prepared; the four decisions above are the recommendations applied.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| Memo | MEDIA-02 remained parked while SHELL-06 ran; its approved memo and integrated assets are ready for a separate closeout. | Host requested SHELL-06 first. |
| Memo → implement | Memo, red tests and implementation run in one session without separate approvals between steps. | Host asked for the feature to be finished while preparing media; the RED run was still recorded before any production change. |
| Implement | Changing the duration after the answer is revealed keeps the image uncovered (tiles follow the answer state, not only the timer). | Prevents re-hiding a picture whose answer is already on screen. |
| Implement | Host extension 2026-12-17: Round 3 images are covered by ten jagged mosaic figures (`clip-path` polygons, `data-shape="mosaic"`) on the same schedule; Round 1 keeps horizontal strips, other rounds have no tiles. Tests in `tile-reveal.spec.js` written red first. | Host request for «Логика и эрудиция». |
| Implement | Host request 2026-12-17: two Round 3 prompts in `data.js` shortened to the bare question ("28 дней", "козёл отпущения"); `idea.md` keeps the original source wording. `quiz-data.spec.js` expectation updated. | Host asked to remove the extra framing text. |
| Implement | Host request 2026-12-17: Round 4 question 3 («Бриллиантовая рука») prompt, hint and answer replaced with the host's harder wording about the password «Чьёрт побьери!»; `idea.md` unchanged. Test expectation changed first and seen red. | Host asked for a harder question since the film is recognised instantly. |
| Implement | Host request 2026-12-17: Round 4 question 4 («Холодное сердце», `media/r4/04.mp4`) prompt, hint and answer replaced with the host's harder wording about Elsa, Anna and Olaf's companions; prompt and hint wrapped in «» like every other record; video path and description unchanged; `idea.md` unchanged. Test expectation added first and seen red. | Host asked for a harder question since Olaf is recognised instantly. |
| Implement | Host request 2026-12-17: Round 4 question 5 (Harry Potter, `media/r4/05.mp4`) prompt, hint and answer replaced with the host's harder wording (Hermione, the feather); Markdown emphasis dropped; test expectation added first and seen red. The requested +3 s at the end of the clip is not done: no source file exists (the project copy is an already-cut 15 s clip), filed as MEDIA-04. | Host request; extension blocked on a source. |
| Implement | Host request 2026-12-17: Round 4 question 6 (Grinch, `media/r4/06.mp4`) prompt, hint and answer replaced with the host's wording about how the fittings end (kilt, «Всё, я не пойду!»); prompt and hint wrapped in «»; test expectation added first and seen red. | Host request. |
| Implement | Host request 2026-12-17: Round 4 question 7 (Back to the Future, `media/r4/07.mp4`) prompt, hint and answer replaced with the host's year-and-zodiac wording. One phrase changed: "в какой именно год улетает машина в этой сцене" became "в какой именно год вскоре улетит на этой машине Марти", because the clip shows the first test with Einstein the dog (one minute into the future), not the 1955 trip. Test expectation added first and seen red. | Keeps the answer 1955 true for the clip on screen. |
| Implement | Host request 2026-12-17: Round 4 question 8 (Titanic, `media/r4/08.mp4`) prompt, hint and answer replaced verbatim with the host's temperature-and-outfits wording; prompt and hint wrapped in «»; test expectation added first and seen red. | Host request. |
| Implement | Host request 2026-12-17: Round 4 question 9 (Madagascar, `media/r4/09.mp4`) simplified to "who is the lead dancer" (King Julien); prompt and hint wrapped in «»; test expectation added first and seen red. | Host request. |
| Implement | Host request 2026-12-17: Round 4 question 10 (The Matrix, `media/r4/10.mp4`) replaced verbatim with the host's "how the scene ends" wording (two wounds, Trinity's «Увернись от этого»); prompt and hint wrapped in «»; test expectation added first and seen red. | Host request. |
| Implement | `#question-video` gets a fixed 16:9 box (`aspect-ratio`, `object-fit: contain`) in `style.css`. | Metadata loading resized the video and shifted the control buttons under a click; the 57-question traversal test was flaky (2 of 3 failed), now 6 of 6 plus the full suite pass. |
| Implement | Host request 2026-12-17: Round 4 slides 2 («Иван Васильевич меняет профессию») and 11 («Операция "Ы"») removed. Round 4 now has 10 questions, the quiz 55. Positions and files renumbered: old 01 → 01, 03–10 → 02–09, 12 → 10; the removed clips moved to `media-sources/unused/` (`r4_02 removed Ivan Vasilyevich.mp4`, `r4_11 removed Operation Y.mp4`). Rows above name the old numbers. Count and sample expectations in `quiz-data.spec.js`, `quiz-navigation.spec.js` and `media-playback.spec.js` changed first and seen red (4 failures), then 27/27. Spec, backlog (MEDIA-04 path) and `tests.instructions.md` counts synced; `idea.md` unchanged. | Host asked to drop the two slides. |
| Implement | Host request 2026-12-17: Round 4 question 1 (Home Alone, `media/r4/01.mp4`) prompt, hint and answer replaced with the host's iron-versus-Tyson wording; the leading "???" after "с первой секунды" normalised to a full stop; prompt and hint wrapped in «»; test expectation added first and seen red. | Host request. |
| Implement | Host request 2026-12-17: Round 4 «Видеофрагменты» has no question timer; later the host also removed it from Round 2. `roundUsesTimer()` only enables timers for image rounds, and the timer panel and controls are hidden for both Rounds 2 and 4. The timer regression verifies both rounds; image rounds retain existing timer coverage. Spec updated. | Host said timers are not needed in music or video rounds. |
| Implement | Host request 2026-12-17: Round 2 slides 3 («Песня, под которую хочется выбить дверь…», Smash Mouth — All Star) and 4 («Легендарная новогодняя тема… "КЕВИН!"», the «Один дома» theme) removed. Round 2 now has 23 questions, the quiz 53. Positions and files renumbered: 01–02 unchanged, old 05–25 → 03–23 with their extensions; the removed cuts moved to `media-sources/unused/` (`r2_03 removed All Star cut.mp4`, `r2_04 removed Home Alone theme cut.mp4`). Source files in `media-sources/r2` keep their old numbers. Count and sample expectations in `quiz-data.spec.js`, `quiz-navigation.spec.js` and `media-playback.spec.js` changed first and seen red (4 failures), then 28/28. Spec, `tests.instructions.md` and the MEDIA-02 memo synced; `idea.md` and the host cue sheet unchanged. | Host asked to drop the two slides. |
| Implement | Host request 2026-12-17: Round 2 question 6 (Netta — Toy, `media/r2/06.mp3`; the host cited the pre-renumbering path `08.mp3`, path kept) prompt, hint and answer replaced with the host's three-part wording, removing the «Израилю» and «2018 году» spoilers from the prompt; prompt and hint wrapped in «»; test expectation changed first and seen red. | Host request. |
| Implement | Host request 2026-12-17: Round 2 question 10 (Ghostbusters, `media/r2/10.mp3`; the host cited `12.mp3`, path kept) prompt, hint and answer replaced so the prompt and hint no longer say «привидение» / «призрак»; test expectation added first and seen red. The requested +4 s clip extension is blocked on a source (MEDIA-06). | Host request. |
| Implement | Host changed the Round 2 «Оригинал» action to an outbound YouTube link (`originalUrl`) that opens a separate tab or window on click. The link does not preload or embed YouTube; activating it pauses the local excerpt. The original full-track files remain unused. Tests verify all 21 URL mappings, no pre-click external request, popup isolation, and clip pause; first failed against the previous player, then passed. SHELL-07 timer-driven listening sequence is superseded and not implemented. | Host clarified that originals should link to the corresponding songs, not play locally. |
| Implement | Host request 2026-12-17: Round 2 slides 17 («Современный суперхит…», Dabro — «Юность») and 18 («Если звучит эта песня… караоке!», Валерий Меладзе — «Салют, Вера») removed. Round 2 now has 21 questions, the quiz 51. Old 19–23 → 17–21 (clips and the one original, `orig/22` → `orig/20`); removed cuts in `media-sources/unused/`. Count expectations and a new position-17 sample (ABBA) changed first and seen red, then 31/31. Spec, `tests.instructions.md`, test plan and MEDIA-02 memo synced; `idea.md` and the host cue sheet unchanged. | Host asked to drop the two slides. |
| Implement | Host request 2026-12-17: Round 2 question 18 (Pirates, `media/r2/18.mp3`) prompt, hint and answer updated to remove the ship-name spoiler and ask for the ship and melody age. The new exact-text sample in `quiz-data.spec.js` failed first against the old record, then passed; the full offline suite passes 31/31. The host cited question 22 / `media/r2/22.mp3` in the first message; the follow-up named question 18, and the current data maps the Pirates question to 18 / `media/r2/18.mp3`, so its existing media mapping was preserved. | Host request. |
| Implement | Round 2 question 20 (Bremen Town Musicians) now asks whether the troupe included a goat and asks players to name the four animals. The current clip `media/r2/20.mp3` and original mapping are unchanged; `24.mp3` was the pre-renumbering path. The exact-text sample in `quiz-data.spec.js` failed against the old wording before implementation. | Host request. |
| Implement | Round 2 replaces the original audio player with an explicit YouTube link on each of the 21 retained slides. Titles, not pre-removal positions, determine URL mapping. It pauses the quiz clip on activation and opens a separate tab or window; local excerpts and previously prepared files remain unchanged. The entire timer panel and its start action are now disabled in the music round, as in the video round. The timer-driven listening sequence is superseded. | Host requests; link and timer tests failed against the previous behavior before each change. |
| Implement | Round 3 question 4 keeps `media/r3/04.jpeg` until the host reveals the answer. It then loads the already prepared `media/r3/04-answer.jpeg` in the same frame. The hint and timer do not load it, and revisiting restores the plain calendar. If the answer image cannot load, the existing media notice reports its path and description while the text answer stays available. | Host approved integrating the checked calendar on this slide; the separate reveal avoids giving the answer away. |
| Close | The memo's original file list did not include `data.js`, `media/r3/04-answer.jpeg`, the three additional E2E specs, or `doc/work/active/MEDIA-02-memo.md`. These are now listed above; all additions are recorded in the deviations and tracked by tests. MEDIA-02 remains a separate active backlog item for its formal closeout. | Host content changes and the checked answer image expanded SHELL-06 during implementation; the host confirms MEDIA-02 asset integration is complete. |
