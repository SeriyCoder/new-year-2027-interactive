# Memo — SHELL-09 Quiz question wording

| Field | Value |
| --- | --- |
| item | SHELL-09 |
| epic | SHELL |
| phase | Phase 1 - offline shell |
| status | closed |
| created | 2026-12-18 |
| closed | 2026-12-18 |

## Problem

The host wants the Round 4 question about Jack Sparrow to ask about the parking
fee instead of the film title, and wants remarks that everyone already knows a
film or character removed from quiz prompts. The host also requested light
editing of Round 4 questions 1, 5, 6 and 7, without changing their intended
answers, followed by an update to the separately published game.

## Scope

**In scope**

- Replace the prompt, hint and answer for Round 4 question 10 with the host's
  exact text below.
- Remove the identified remarks from Round 2 question 20 and Round 4 questions
  1, 2, 3, 5, 6 and 7. Lightly edit questions 1, 5, 6 and 7.
- Remove the similar claim in Round 4 question 4, as approved by the host.
  Its question, hint, answer and answer-video behavior stay intact.
- Test the changed text and preservation of media and offline operation before
  updating the release copy. Follow the user's Git ownership rule for any push.

**Out of scope**

- Editing, recutting, replacing or remapping any audio, video or image.
- Changing hints or answers outside Round 4 question 10, or changing the
  navigation, reveal, timing and playback logic.
- Checking or correcting the underlying historical, scientific or film facts;
  the host-supplied answer and existing answers are not independently verified.
- Changing the original source script, other quiz records or the existing
  background-music encoding.

## Approach

The specification's content and media contract keeps host-approved edits in
`data.js` ahead of `idea.md`; its offline-playability and reveal rules remain
unchanged. Use the exact proposed text below, subject to approval. Outer Russian
quotation marks shown below are part of the displayed text for existing prompts;
the three new fields for question 10 are exactly as supplied by the host.

### Proposed prompts

**Round 2, question 20**

«Музыка из нашего детства, которая до сих пор отлично поднимает настроение! Вопрос в честь символа 2027 года: была ли среди этих знаменитых музыкантов коза? И назовите всех четверых зверей из команды.»

**Round 4, question 1**

«Вопрос на реальную физику: если бы этот утюг или банка с краской прилетели в голову по-настоящему, что ударило бы сильнее — этот «привет» от Кевина или коронный удар Майка Тайсона?»

**Round 4, question 2**

«Вопрос посложнее: как именно это случайное падение на арбузной корке связано с бриллиантами?»

**Round 4, question 3**

«А вот каверза: кто на самом деле слепил этого снеговика и зачем Анна вообще пошла в тот лес? И бонусом — назовите всех троих спутников Олафа.»

**Round 4, question 4 — approved addition**

«Урок по правильному произношению. Назовите фильм, а главное — у кого в классе получилось произнести заклинание правильно и что именно удалось сделать с его помощью?»

**Round 4, question 5**

«Самое честное видео о том, как мы собираемся на семейный ужин 31 декабря. Чем в итоге заканчиваются все его примерки и какой шотландский наряд он примерял?»

**Round 4, question 6**

«Лучший способ сэкономить на новогодних пробках — просто разогнаться до 88 миль в час! Вопрос со звёздочкой: в какой год вскоре отправится на этой машине Марти и годом какого животного по восточному календарю он был?»

**Round 4, question 7**

«Самый романтичный момент мирового кино. На дворе середина апреля в Северной Атлантике, ночь, на носу встречный ледяной ветер. Примерно какая там температура воздуха и воды — и почему герои одеты так, будто на прогулке весной?»

### Round 4, question 10 — host-supplied fields

- Prompt: Самое эффектное появление капитана за всю историю кинематографа! Вопрос проще некуда: сколько стоила парковка этой тонущей лодки на пирсе?
- Hint: Смотритель порта назвал минимальную цену в шиллингах, но Джек заплатил в три раза больше, лишь бы не записывать название лодки.
- Answer: 1 шиллинг (но Джек заплатил 3 шиллинга, чтобы в портовую книгу не записывали имя).

The existing media path and description for this question remain unchanged.

**Rejected alternative:** edit the published copy alone; doing so would leave
the local quiz and hosted version with different questions.

## Data / Schema Delta

| Entity / field | Change | Version or migration impact |
| --- | --- | --- |
| Existing question records | Replace only the listed prompts and question 10's hint and answer | No schema or migration; update the separate release copy after local verification |
| Media fields | None | Existing paths, descriptions and answer video remain unchanged |

## Interface Delta

Only the Russian text displayed on the listed slides changes; controls, reveal
states and paths remain unchanged.

## Offline Playability

| Question | Answer |
| --- | --- |
| Which local dependencies change, and do they work over `file://`? | None; text remains in the existing local `data.js`. |
| What does the host see when a required asset is absent or unplayable? | The existing exact path and description fallback, with navigation, hints and answers still usable. |
| Can the host still navigate and reveal without media, network or special hardware? | Yes; the text-only edit must not change this behavior. |
| Could playback, hints or answers leak across slides? | No change is intended to state or playback; existing isolation and reset checks remain required. |
| What needs rehearsal on the intended TV or HDMI setup? | Check readability of the revised prompts and reveals on the intended display as part of release acceptance. The host previously accepted the existing setup; this text has not yet been reviewed on it. |
| How it is proven by tests | Red-first exact-text and reveal checks, plus existing offline/no-media navigation and playback regression tests, then the suite on the local version. |

## Files

| Path | Change |
| --- | --- |
| `doc/work/active/SHELL-09-memo.md` | Approval, decisions and deviations; archive at close |
| `doc/work/active/SHELL-09-test-plan.md` | Red-first test plan and results; archive at close |
| `doc/work/STATUS.md` | Track stage and active artifacts |
| `tests/e2e/quiz-data.spec.js` | Update affected exact-text samples and cover the requested changes |
| `tests/e2e/quiz-navigation.spec.js` | If needed, focused visible question, hint and answer verification |
| `data.js` | Apply approved text only |
| `doc/spec/new-year-2027-interactive.md` | Record the host-approved content change if needed to keep the contract accurate |
| `doc/backlog.md` | Close SHELL-09 only at `/4-close`; record release verification under RELEASE-01 |
| `D:\new-year-2027-interactive-release\data.js` | Update the separate release copy after local verification, without replacing its media |

The user runs Git commands. The public site update and live verification are
separate from this memo; no deployment is performed at this step.

## Definition of Done

- [x] Tests written first and seen red
- [x] Mandatory offline playability tests present where applicable
- [x] Relevant suite and existing applicable checks green
- [x] Automated offline and media-fallback regression checks pass
- [x] Specification synced; project brief unchanged because no folders were added
- [x] Deviations recorded
- [x] Local text approved; public data matches the release copy and focused live checks passed

The revised text has not been rehearsed on the intended TV or HDMI display.
The host previously waived another gameplay review; automated tests do not
replace a display rehearsal.

## Decisions

The host approved all recommendations on 2026-12-18:

1. Include Round 4 question 4, preserving its hint, answer and video behavior.
2. Use the proposed prompts and exact question 10 fields above, including the
   revised question 5 wording.
3. After local tests pass, update only the data in the public game; preserve
   release media, have the user run Git commands, and verify the live result.

## Deviations

| Step | Deviation | Reason |
| --- | --- | --- |
| — | None | — |
