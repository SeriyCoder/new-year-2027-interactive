const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const entryPoint = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;

async function openRound(page, title) {
  await page.goto(entryPoint);
  await page.getByRole('button', { name: title, exact: true }).click({ timeout: 5_000 });
}

async function tileOpacities(page) {
  return page.evaluate(() => [...document.querySelectorAll('.reveal-tile')]
    .filter((tile) => tile.getClientRects().length > 0)
    .map((tile) => Number(getComputedStyle(tile).opacity)));
}

function summarize(opacities) {
  return {
    total: opacities.length,
    gone: opacities.filter((value) => value === 0).length,
    fading: opacities.filter((value) => value > 0 && value < 1).length,
    covered: opacities.filter((value) => value === 1).length,
  };
}

test('round 1 image opens under ten tiles that dissolve one per tenth of the timer', async ({ page }) => {
  await page.clock.install();
  await openRound(page, 'Узнай персонажа');

  await expect.poll(async () => summarize(await tileOpacities(page)))
    .toEqual({ total: 10, gone: 0, fading: 0, covered: 10 });
  const tileBox = await page.locator('.reveal-tiles').boundingBox();
  const imageBox = await page.locator('#question-image').boundingBox();
  expect(Math.abs(tileBox.width - imageBox.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(tileBox.height - imageBox.height)).toBeLessThanOrEqual(2);

  await page.clock.runFor(3_000);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 0, fading: 0, covered: 10 });

  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.clock.runFor(700);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 1, fading: 0, covered: 9 });

  await page.clock.runFor(5_300);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 1, fading: 1, covered: 8 });

  await page.clock.runFor(15_000);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 5, fading: 1, covered: 4 });

  await page.clock.runFor(19_000);
  await expect(page.getByText('Время вышло!', { exact: true })).toBeVisible();
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 10, fading: 0, covered: 0 });
});

test('tiles re-cover on reset and navigation, ignore the hint and uncover on the answer', async ({ page }) => {
  await page.clock.install();
  await openRound(page, 'Узнай персонажа');

  await page.getByRole('button', { name: 'Старт таймера' }).click({ timeout: 1_000 });
  await page.clock.runFor(10_000);
  expect(summarize(await tileOpacities(page)).gone).toBeGreaterThan(1);

  await page.getByRole('button', { name: 'Сброс таймера' }).click();
  await page.clock.runFor(1_000);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 0, fading: 0, covered: 10 });

  await page.getByRole('button', { name: 'Подсказка' }).click();
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 0, fading: 0, covered: 10 });

  await page.getByRole('button', { name: 'Ответ' }).click();
  await page.clock.runFor(100);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 10, fading: 0, covered: 0 });

  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  await page.clock.runFor(100);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 0, fading: 0, covered: 10 });

  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.clock.runFor(10_000);
  await page.getByRole('button', { name: 'Предыдущий вопрос' }).click();
  await page.clock.runFor(100);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 0, fading: 0, covered: 10 });
});

test('tile order is random on each start', async ({ page }) => {
  await page.clock.install();
  await openRound(page, 'Узнай персонажа');

  const firstTiles = new Set();
  for (let attempt = 0; attempt < 15; attempt += 1) {
    await page.getByRole('button', { name: 'Сброс таймера' }).click({ timeout: 1_000 });
    await page.getByRole('button', { name: 'Старт таймера' }).click();
    await page.clock.runFor(700);
    const opacities = await tileOpacities(page);
    expect(opacities.filter((value) => value === 0)).toHaveLength(1);
    firstTiles.add(opacities.indexOf(0));
  }
  expect(firstTiles.size).toBeGreaterThan(1);
});

test('tiles follow a longer selected duration', async ({ page }) => {
  await page.clock.install();
  await openRound(page, 'Узнай персонажа');

  await page.getByLabel('Время').selectOption('60', { timeout: 1_000 });
  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.clock.runFor(9_000);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 1, fading: 1, covered: 8 });
  await page.clock.runFor(51_000);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 10, fading: 0, covered: 0 });
});

test('round 3 image opens under ten distinct figures that dissolve one per tenth of the timer', async ({ page }) => {
  await page.clock.install();
  await openRound(page, 'Логика и эрудиция');

  await expect.poll(async () => summarize(await tileOpacities(page)))
    .toEqual({ total: 10, gone: 0, fading: 0, covered: 10 });
  const tileBox = await page.locator('.reveal-tiles').boundingBox();
  const imageBox = await page.locator('#question-image').boundingBox();
  expect(Math.abs(tileBox.width - imageBox.width)).toBeLessThanOrEqual(2);
  expect(Math.abs(tileBox.height - imageBox.height)).toBeLessThanOrEqual(2);

  const shapes = await page.evaluate(() => [...document.querySelectorAll('.reveal-tile')]
    .map((tile) => getComputedStyle(tile).clipPath));
  expect(shapes.every((shape) => shape.startsWith('polygon('))).toBe(true);
  expect(new Set(shapes).size).toBe(10);

  const uncoveredPoints = await page.evaluate(() => {
    const polygons = [...document.querySelectorAll('.reveal-tile')].map((tile) => getComputedStyle(tile).clipPath
      .replace(/^polygon\(|\)$/g, '')
      .split(',')
      .map((pair) => pair.trim().split(/\s+/).map(parseFloat)));
    const inside = ([x, y], polygon) => {
      let hit = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    const misses = [];
    for (let x = 1.5; x < 100; x += 3) {
      for (let y = 1.5; y < 100; y += 3) {
        if (!polygons.some((polygon) => inside([x, y], polygon))) misses.push([x, y]);
      }
    }
    return misses;
  });
  expect(uncoveredPoints).toEqual([]);

  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.clock.runFor(700);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 1, fading: 0, covered: 9 });
  await page.clock.runFor(20_300);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 5, fading: 1, covered: 4 });
  await page.getByRole('button', { name: 'Ответ' }).click();
  await page.clock.runFor(100);
  expect(summarize(await tileOpacities(page))).toEqual({ total: 10, gone: 10, fading: 0, covered: 0 });
});

test('tiles appear in rounds 1 and 3 only and never cover the missing-image fallback', async ({ page }) => {
  await openRound(page, 'Финальный');
  await expect(page.locator('#question-image')).toBeVisible({ timeout: 2_000 });
  expect(await tileOpacities(page)).toEqual([]);

  await page.addInitScript(() => {
    const source = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      configurable: true,
      enumerable: source.enumerable,
      get() {
        return source.get.call(this);
      },
      set(value) {
        const requested = String(value);
        source.set.call(this, requested.startsWith('media/') ? 'data:image/png;base64,AAAA' : value);
      },
    });
  });
  await openRound(page, 'Узнай персонажа');
  const question = await page.evaluate(() => window.QUIZ_DATA.rounds[0].questions[0]);
  await expect(page.getByText(question.mediaPath, { exact: true })).toBeVisible();
  expect(await tileOpacities(page)).toEqual([]);
  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.getByRole('button', { name: 'Ответ' }).click();
  await expect(page.getByText(question.answer, { exact: true })).toBeVisible();
});
