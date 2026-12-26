const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

test('renders the Russian five-round shell directly from disk while offline', async ({ page }) => {
  const remoteRequests = [];
  const pageErrors = [];
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) {
      remoteRequests.push(request.url());
    }
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  const entryPoint = pathToFileURL(path.resolve(process.cwd(), 'index.html')).href;
  await page.goto(entryPoint);

  await expect(page.getByRole('heading', { level: 1 })).toContainText('2027');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');

  const roundNames = [
    'Узнай персонажа',
    'Музыкальный',
    'Логика и эрудиция',
    'Видеофрагменты',
    'Финальный',
  ];
  const roundChoices = page.getByRole('listitem');
  await expect(roundChoices).toHaveCount(roundNames.length);
  for (const [index, roundName] of roundNames.entries()) {
    await expect(roundChoices.nth(index)).toHaveText(roundName);
  }

  const stylesheet = page.locator('link[rel="stylesheet"]');
  await expect(stylesheet).toHaveCount(1);
  expect(await stylesheet.evaluate((link) => Boolean(link.sheet))).toBe(true);
  expect(remoteRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('shows the online QR link without loading the site and hides it during a round', async ({ page }) => {
  const remoteRequests = [];
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) remoteRequests.push(request.url());
  });
  await page.goto(pathToFileURL(path.resolve(process.cwd(), 'index.html')).href);
  const russianLink = page.getByRole('link', { name: 'Открыть опубликованную версию' });
  await expect(russianLink).toBeVisible({ timeout: 1_000 });
  await expect(russianLink).toHaveAttribute('href', 'https://seriycoder.github.io/new-year-2027-interactive/');
  await expect(russianLink.locator('svg')).toBeVisible();
  await expect(page.getByText('Отсканируйте код телефоном. Нужен интернет.')).toBeVisible();

  await page.getByRole('button', { name: 'עברית', exact: true }).click();
  const hebrewLink = page.getByRole('link', { name: 'פתיחת הגרסה המקוונת' });
  await expect(hebrewLink).toBeVisible();
  await page.getByRole('button', { name: 'זהו את הדמות' }).click();
  await expect(hebrewLink).toBeHidden();
  await page.getByRole('button', { name: 'חזרה לסבבים' }).click();
  await expect(hebrewLink).toBeVisible();
  expect(remoteRequests).toEqual([]);
});

test('keeps the online QR in the lower-right corner in both languages without covering the rounds', async ({ page }) => {
  for (const width of [1280, 900, 375]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto(pathToFileURL(path.resolve(process.cwd(), 'index.html')).href);
    for (const language of ['ru', 'he']) {
      await page.locator(`[data-language="${language}"]`).click();
      const layout = await page.evaluate(() => {
        const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
        const rounds = rect('#round-list');
        const qr = rect('.online-quiz-link svg');
        return {
          rightGap: rounds.right - qr.right,
          gapBelowRounds: qr.top - rounds.bottom,
          qrWidth: qr.width,
          pageWidth: document.documentElement.scrollWidth,
        };
      });
      console.log(`QR ${width}px ${language}: ${JSON.stringify(layout)}`);
      expect(layout.rightGap).toBeCloseTo(0, 0);
      expect(layout.gapBelowRounds).toBeGreaterThanOrEqual(12);
      expect(layout.qrWidth).toBeGreaterThanOrEqual(123);
      expect(layout.pageWidth).toBeLessThanOrEqual(width);
      await expect(page.locator('.online-quiz-link svg')).toBeInViewport({ ratio: 1 });
    }
  }
});

test('switches both ways without resetting the question, reveals or running timer', async ({ page }) => {
  await page.clock.install();
  await page.goto(pathToFileURL(path.resolve(process.cwd(), 'index.html')).href);
  const hebrew = page.getByRole('button', { name: 'עברית', exact: true });
  const russian = page.getByRole('button', { name: 'Русский', exact: true });
  await expect(russian).toHaveAttribute('aria-pressed', 'true', { timeout: 1_000 });
  await russian.focus();
  await page.keyboard.press('Tab');
  await expect(hebrew).toBeFocused();
  await page.keyboard.press('Space');
  await expect(hebrew).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page).toHaveTitle('שנה חדשה 2027 — חידון');
  await expect(page.getByRole('heading', { name: 'בחרו סבב' })).toBeVisible();

  await page.getByRole('button', { name: 'זהו את הדמות' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('timer', { name: 'הזמן שנותר' })).toBeVisible();
  await page.getByLabel('משך הזמן').selectOption('10');
  await page.getByRole('button', { name: 'הפעלת טיימר' }).click();
  await page.locator('#question-prompt').dispatchEvent('keydown', { key: 'י', code: 'KeyH' });
  await expect(page.locator('#hint-panel')).toBeVisible();
  await page.getByRole('button', { name: 'תשובה', exact: true }).click();
  await expect(page.locator('#answer-text')).toHaveText('פיקאצ׳ו');
  await page.clock.runFor(2_000);

  await russian.click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('#question-counter')).toHaveText('Вопрос 2 из 10');
  await expect(page.locator('#hint-panel')).toBeVisible();
  await expect(page.locator('#answer-text')).toHaveText('Пикачу');
  await expect(page.getByRole('timer')).toHaveText('0:08');
  await expect(page.locator('#question-timer-status')).toHaveText('Таймер запущен');

  await page.clock.runFor(8_000);
  await hebrew.click();
  await expect(page.getByRole('timer')).toHaveText('0:00');
  await expect(page.locator('#question-timer-status')).toHaveText('הזמן נגמר!');
  await page.getByRole('button', { name: 'לשאלה הבאה' }).click();
  await expect(page.locator('#question-counter')).toHaveText('שאלה 3 מתוך 10');
  await expect(page.getByRole('timer')).toHaveText('0:10');
  await expect(page.locator('#hint-panel')).toBeHidden();
  await expect(page.locator('#answer-panel')).toBeHidden();
});

test('fits the Hebrew language picker and question layout at TV, tablet and phone widths', async ({ page }) => {
  for (const width of [1280, 900, 375]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto(pathToFileURL(path.resolve(process.cwd(), 'index.html')).href);
    await page.getByRole('button', { name: 'עברית', exact: true }).click({ timeout: 1_000 });
    await expect(page.locator('.online-quiz-link svg')).toBeInViewport({ ratio: 1 });
    await page.getByRole('button', { name: 'זהו את הדמות' }).click();
    const layout = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect().toJSON();
      return {
        pageWidth: document.documentElement.scrollWidth,
        picker: rect('.language-switch'),
        title: rect('h1'),
        backgroundMusic: rect('#background-music-controls'),
        roundLabel: rect('#round-label'),
      };
    });
    const overlaps = (a, b) => a.left < b.right && b.left < a.right
      && a.top < b.bottom && b.top < a.bottom;
    const pickerSize = `${Math.round(layout.picker.width)}×${Math.round(layout.picker.height)}`;
    console.log(`Hebrew layout: viewport=${width}, page=${layout.pageWidth}, picker=${pickerSize}`);
    expect(layout.pageWidth).toBeLessThanOrEqual(width);
    expect(layout.picker.left).toBeGreaterThanOrEqual(0);
    expect(layout.picker.right).toBeLessThanOrEqual(width);
    expect(overlaps(layout.picker, layout.title)).toBe(false);
    // The label box can span the screen; compare the text itself if music is inline with it.
    if (overlaps(layout.backgroundMusic, layout.roundLabel)) {
      const labelText = await page.locator('#round-label').evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().toJSON();
      });
      expect(overlaps(layout.backgroundMusic, labelText)).toBe(false);
    }
  }
});
