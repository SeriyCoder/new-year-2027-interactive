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
