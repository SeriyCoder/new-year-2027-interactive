const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const entryPoint = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;
const roundTitles = [
  'Узнай персонажа',
  'Музыкальный',
  'Логика и эрудиция',
  'Видеофрагменты',
  'Финальный',
];

async function openRound(page, title) {
  await page.goto(entryPoint);
  await page.getByRole('button', { name: title, exact: true }).click({ timeout: 5_000 });
}

test('question timer stays idle until started and reset restores 40 seconds', async ({ page }) => {
  await page.clock.install();
  await openRound(page, roundTitles[0]);

  const timer = page.getByRole('timer');
  await expect(timer).toHaveText('0:40', { timeout: 1_000 });
  await expect(page.getByText('Время вышло!', { exact: true })).toBeHidden();

  await page.getByRole('button', { name: 'Старт таймера' }).click({ timeout: 1_000 });
  await expect(page.getByText('Таймер запущен', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Подсказка' }).click();
  await page.getByRole('button', { name: 'Ответ' }).click();
  await expect(timer).toHaveText('0:40');
  await page.clock.runFor(5_000);
  await expect(timer).toHaveText('0:35');
  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.clock.runFor(5_000);
  await expect(timer).toHaveText('0:30');
  await expect(page.getByText('Таймер запущен', { exact: true })).toBeVisible();
  await expect(page.getByText('Время вышло!', { exact: true })).toBeHidden();

  await page.getByRole('button', { name: 'Сброс таймера' }).click();
  await expect(timer).toHaveText('0:40');
  await expect(page.getByText('Таймер сброшен', { exact: true })).toBeVisible();
});

test('question timer expiry neither reveals nor advances and leaves host controls usable', async ({ page }) => {
  await page.clock.install();
  await openRound(page, roundTitles[0]);

  const { questions } = await page.evaluate(() => window.QUIZ_DATA.rounds[0]);
  const timer = page.getByRole('timer');
  await page.getByRole('button', { name: 'Старт таймера' }).click({ timeout: 1_000 });
  await page.clock.runFor(40_000);

  await expect(timer).toHaveText('0:00');
  await expect(page.getByText('Время вышло!', { exact: true })).toBeVisible();
  await expect(page.getByText(questions[0].prompt, { exact: true })).toBeVisible();
  await expect(page.getByText(questions[0].hint, { exact: true })).toBeHidden();
  await expect(page.getByText(questions[0].answer, { exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Следующий вопрос' })).toBeEnabled();

  await page.getByRole('button', { name: 'Подсказка' }).click();
  await page.getByRole('button', { name: 'Ответ' }).click();
  await expect(page.getByText(questions[0].hint, { exact: true })).toBeVisible();
  await expect(page.getByText(questions[0].answer, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  await expect(page.getByText(questions[1].prompt, { exact: true })).toBeVisible();
  await expect(timer).toHaveText('0:40');
  await expect(page.getByText('Время вышло!', { exact: true })).toBeHidden();
  await expect(page.getByText(questions[1].hint, { exact: true })).toBeHidden();
  await expect(page.getByText(questions[1].answer, { exact: true })).toBeHidden();
});

test('question timer resets on next, previous, revisit, and round selection', async ({ page }) => {
  await page.clock.install();
  await openRound(page, roundTitles[0]);

  const timer = page.getByRole('timer');
  const start = page.getByRole('button', { name: 'Старт таймера' });
  const next = page.getByRole('button', { name: 'Следующий вопрос' });
  const previous = page.getByRole('button', { name: 'Предыдущий вопрос' });

  await start.click({ timeout: 1_000 });
  await page.clock.runFor(2_000);
  await next.click();
  await expect(timer).toHaveText('0:40');

  await start.click();
  await page.clock.runFor(2_000);
  await previous.click();
  await expect(timer).toHaveText('0:40');

  await next.click();
  await previous.click();
  await expect(timer).toHaveText('0:40');

  await start.click();
  await page.clock.runFor(2_000);
  await page.getByRole('button', { name: 'Назад к раундам' }).click();
  await page.getByRole('button', { name: roundTitles[2], exact: true }).click();
  await expect(timer).toHaveText('0:40');
  await expect(page.getByText('Время вышло!', { exact: true })).toBeHidden();
});

test('host-selected timer length from 10 to 60 seconds carries over to later questions and rounds', async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 1280, height: 720 });
  await openRound(page, roundTitles[0]);

  const timer = page.getByRole('timer');
  const duration = page.getByLabel('Время');
  await expect(duration).toHaveValue('40', { timeout: 1_000 });
  const values = await duration.locator('option').evaluateAll((options) => options.map((option) => option.value));
  expect(values).toEqual(['10', '15', '20', '25', '30', '35', '40', '45', '50', '55', '60']);
  const box = await duration.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(720);
  expect(box.x + box.width).toBeLessThanOrEqual(1280);

  await duration.selectOption('60');
  await expect(timer).toHaveText('1:00');
  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await expect(duration).toBeDisabled();
  await page.clock.runFor(5_000);
  await expect(timer).toHaveText('0:55');
  await page.getByRole('button', { name: 'Сброс таймера' }).click();
  await expect(duration).toBeEnabled();
  await expect(timer).toHaveText('1:00');

  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  await expect(timer).toHaveText('1:00');
  await page.getByRole('button', { name: 'Назад к раундам' }).click();
  await page.getByRole('button', { name: roundTitles[4], exact: true }).click();
  await expect(timer).toHaveText('1:00');
  await expect(duration).toHaveValue('60');

  await duration.selectOption('15');
  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.clock.runFor(15_000);
  await expect(page.getByText('Время вышло!', { exact: true })).toBeVisible();
  await duration.selectOption('20');
  await expect(timer).toHaveText('0:20');
  await expect(page.getByText('Время вышло!', { exact: true })).toBeHidden();
});

test('music and video rounds have no question timer while image rounds keep it', async ({ page }) => {
  await page.clock.install();
  await page.goto(entryPoint);
  for (const index of [1, 3]) {
    await page.getByRole('button', { name: roundTitles[index], exact: true }).click();
    const { questions } = await page.evaluate((roundIndex) => window.QUIZ_DATA.rounds[roundIndex], index);
    await expect(page.getByText(questions[0].prompt, { exact: true })).toBeVisible();
    await expect(page.getByRole('timer')).toBeHidden({ timeout: 1_000 });
    await expect(page.getByRole('button', { name: 'Старт таймера' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Сброс таймера' })).toBeHidden();
    await expect(page.getByLabel('Время')).toBeHidden();

    await page.getByRole('button', { name: 'Следующий вопрос' }).click();
    await expect(page.getByText(questions[1].prompt, { exact: true })).toBeVisible();
    await expect(page.getByRole('timer')).toBeHidden();
    await page.clock.runFor(70_000);
    await expect(page.getByText('Время вышло!', { exact: true })).toBeHidden();
    await page.getByRole('button', { name: 'Назад к раундам' }).click();
  }

  await page.getByRole('button', { name: roundTitles[4], exact: true }).click();
  await expect(page.getByRole('timer')).toHaveText('0:40');
  await expect(page.getByRole('button', { name: 'Старт таймера' })).toBeVisible();
});
