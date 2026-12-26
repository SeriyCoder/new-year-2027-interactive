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

test('starts and traverses all 51 questions in all five rounds from file with no media or network', async ({ page }) => {
  const remoteRequests = [];
  const pageErrors = [];
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) remoteRequests.push(request.url());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto(entryPoint);
  const rounds = await page.evaluate(() => window.QUIZ_DATA.rounds);
  const next = page.getByRole('button', { name: 'Следующий вопрос' });
  let visited = 0;

  for (const [roundIndex, round] of rounds.entries()) {
    await page.getByRole('button', { name: round.title, exact: true }).click({ timeout: 5_000 });
    for (const [questionIndex, question] of round.questions.entries()) {
      await expect(page.getByText(question.prompt, { exact: true })).toBeVisible();
      await expect(page.getByText(`Вопрос ${questionIndex + 1} из ${round.questions.length}`, { exact: true })).toBeVisible();
      visited += 1;
      if (questionIndex < round.questions.length - 1) {
        await next.click();
      }
    }
    if (roundIndex < rounds.length - 1) {
      await page.getByRole('button', { name: 'Назад к раундам' }).click();
    }
  }

  expect(visited).toBe(51);
  expect(remoteRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('keeps hints and answers hidden initially and resets them when changing or revisiting questions', async ({ page }) => {
  await openRound(page, roundTitles[0]);
  const { rounds } = await page.evaluate(() => ({ rounds: window.QUIZ_DATA.rounds }));
  const firstQuestion = rounds[0].questions[0];
  const secondQuestion = rounds[0].questions[1];
  const hint = page.getByText(firstQuestion.hint, { exact: true });
  const answer = page.getByText(firstQuestion.answer, { exact: true });

  await expect(page.getByText(firstQuestion.prompt, { exact: true })).toBeVisible();
  await expect(hint).toBeHidden();
  await expect(answer).toBeHidden();

  await page.getByRole('button', { name: 'Подсказка' }).click();
  await expect(hint).toBeVisible();
  await expect(answer).toBeHidden();

  await page.getByRole('button', { name: 'Ответ' }).click();
  await expect(answer).toBeVisible();

  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  await expect(page.getByText(secondQuestion.prompt, { exact: true })).toBeVisible();
  await expect(page.getByText(secondQuestion.hint, { exact: true })).toBeHidden();
  await expect(page.getByText(secondQuestion.answer, { exact: true })).toBeHidden();

  await page.getByRole('button', { name: 'Предыдущий вопрос' }).click();
  await expect(page.getByText(firstQuestion.prompt, { exact: true })).toBeVisible();
  await expect(hint).toBeHidden();
  await expect(answer).toBeHidden();

  await page.getByRole('button', { name: 'Назад к раундам' }).click();
  await page.getByRole('button', { name: roundTitles[0], exact: true }).click();
  await expect(page.getByText(firstQuestion.hint, { exact: true })).toBeHidden();
  await expect(page.getByText(firstQuestion.answer, { exact: true })).toBeHidden();
});

test('shows the revised parking question and reveals its exact hint and answer without video or network', async ({ page }) => {
  const prompt = 'Самое эффектное появление капитана за всю историю кинематографа! Вопрос проще некуда: сколько стоила парковка этой тонущей лодки на пирсе?';
  const hint = 'Смотритель порта назвал минимальную цену в шиллингах, но Джек заплатил в три раза больше, лишь бы не записывать название лодки.';
  const answer = '1 шиллинг (но Джек заплатил 3 шиллинга, чтобы в портовую книгу не записывали имя).';
  const remoteRequests = [];
  const pageErrors = [];
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) remoteRequests.push(request.url());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.addInitScript(() => {
    const source = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
    Object.defineProperty(HTMLMediaElement.prototype, 'src', {
      configurable: true,
      enumerable: source.enumerable,
      get() {
        return source.get.call(this);
      },
      set(value) {
        const requested = String(value);
        source.set.call(this, requested.startsWith('media/') ? 'data:video/mp4;base64,AAAA' : value);
      },
    });
  });

  await openRound(page, roundTitles[3]);
  for (let index = 0; index < 9; index += 1) {
    await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  }

  await expect(page.getByRole('alert')).toContainText('media/r4/10.mp4');
  await expect(page.getByRole('alert')).toContainText('~0:06:00 (первый выход Джека Воробья на пристань)');
  await expect.soft(page.locator('#question-prompt')).toHaveText(prompt);
  await expect(page.locator('#hint-panel')).toBeHidden();
  await expect(page.locator('#answer-panel')).toBeHidden();
  await page.getByRole('button', { name: 'Подсказка', exact: true }).click();
  await expect(page.locator('#hint-panel')).toBeVisible();
  await expect.soft(page.locator('#hint-text')).toHaveText(hint);
  await expect(page.locator('#answer-panel')).toBeHidden();
  await page.getByRole('button', { name: 'Ответ', exact: true }).click();
  await expect(page.locator('#answer-panel')).toBeVisible();
  await expect.soft(page.locator('#answer-text')).toHaveText(answer);
  await page.getByRole('button', { name: 'Предыдущий вопрос' }).click();
  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  await expect(page.locator('#hint-panel')).toBeHidden();
  await expect(page.locator('#answer-panel')).toBeHidden();
  expect(remoteRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('shows the checked calendar only after revealing the calendar answer', async ({ page }) => {
  const prompt = '«Сколько месяцев в 2027 году имеют 28 дней?»';
  const questionPath = 'media/r3/04.jpeg';
  const answerPath = 'media/r3/04-answer.jpeg';
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.clock.install();
  await openRound(page, roundTitles[2]);
  for (let index = 0; index < 3; index += 1) {
    await page.keyboard.press('ArrowRight');
  }
  await expect(page.getByText(prompt, { exact: true })).toBeVisible();

  const image = page.locator('#question-image');
  const answer = page.getByText('Все 12 месяцев (в каждом месяце есть 28-е число)', { exact: true });
  await expect(image).toHaveAttribute('src', questionPath);
  await page.keyboard.press('h');
  await page.getByRole('button', { name: 'Старт таймера' }).click();
  await page.clock.runFor(41_000);
  await expect(page.getByText('Время вышло!', { exact: true })).toBeVisible();
  await expect(answer).toBeHidden();
  await expect(image).toHaveAttribute('src', questionPath);
  expect(requests.some((url) => url.endsWith(`/${answerPath}`))).toBe(false);

  await page.getByRole('button', { name: 'Ответ', exact: true }).click();
  await expect(answer).toBeVisible();
  await expect(image).toHaveAttribute('src', answerPath);
  await expect.poll(() => image.evaluate((img) => (
    img.complete && img.naturalWidth > 0 ? img.currentSrc : ''
  ))).toBe(new URL(answerPath, entryPoint).href);
  await expect(image).toBeVisible();

  await page.keyboard.press('ArrowRight');
  await page.getByRole('button', { name: 'Ответ', exact: true }).click();
  await expect(image).toHaveAttribute('src', 'media/r3/05.jpeg');
  await page.keyboard.press('ArrowLeft');
  await expect(answer).toBeHidden();
  await expect(image).toHaveAttribute('src', questionPath);
  await page.keyboard.press('Space');
  await expect(image).toHaveAttribute('src', answerPath);
  expect(requests.filter((url) => /^https?:/i.test(url))).toEqual([]);
});

test('enters and leaves real fullscreen from the button and the F key', async ({ page }) => {
  await openRound(page, roundTitles[0]);
  const isFullscreen = () => page.evaluate(() => document.fullscreenElement !== null);

  await page.getByRole('button', { name: 'Полноэкранный режим' }).click();
  await expect.poll(isFullscreen).toBe(true);
  const exitButton = page.getByRole('button', { name: 'Выйти из полноэкранного режима' });
  await expect(exitButton).toBeVisible();
  await exitButton.click();
  await expect.poll(isFullscreen).toBe(false);
  await expect(page.getByRole('button', { name: 'Полноэкранный режим' })).toBeVisible();

  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('f');
  await expect.poll(isFullscreen).toBe(true);
  await page.keyboard.press('f');
  await expect.poll(isFullscreen).toBe(false);
  await expect(page.locator('#fullscreen-guidance')).toBeHidden();
});

test('falls back to F11 guidance when the browser refuses fullscreen', async ({ page }) => {
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () => Promise.reject(new TypeError('Synthetic fullscreen refusal'));
  });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await openRound(page, roundTitles[0]);

  await page.getByRole('button', { name: 'Полноэкранный режим' }).click();
  await expect(page.locator('#fullscreen-guidance')).toContainText('F11');
  await expect(page.getByText('Вопрос 1 из', { exact: false })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('supports hint, answer and question navigation from the keyboard', async ({ page }) => {
  await openRound(page, roundTitles[1]);
  const { questions } = await page.evaluate(() => window.QUIZ_DATA.rounds[1]);
  const hint = page.getByText(questions[0].hint, { exact: true });
  const answer = page.getByText(questions[0].answer, { exact: true });

  await page.keyboard.press('h');
  await expect(hint).toBeVisible();
  await expect(answer).toBeHidden();

  await page.keyboard.press('Space');
  await expect(answer).toBeVisible();

  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(questions[1].prompt, { exact: true })).toBeVisible();
  await expect(page.getByText(questions[1].hint, { exact: true })).toBeHidden();
  await expect(page.getByText(questions[1].answer, { exact: true })).toBeHidden();

  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText(questions[0].prompt, { exact: true })).toBeVisible();
  await expect(hint).toBeHidden();
  await expect(answer).toBeHidden();

  await page.evaluate(() => {
    const input = document.createElement('input');
    input.setAttribute('aria-label', 'Тестовое текстовое поле');
    document.querySelector('main').append(input);
    input.focus();
  });
  await page.keyboard.press('h');
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('f');
  await expect(page.getByText(questions[0].prompt, { exact: true })).toBeVisible();
  await expect(hint).toBeHidden();
  await expect(answer).toBeHidden();
});

test('preserves native Space activation on focused buttons and does not wrap at round boundaries', async ({ page }) => {
  await openRound(page, roundTitles[0]);
  const firstPrompt = await page.evaluate(() => window.QUIZ_DATA.rounds[0].questions[0].prompt);
  const lastQuestion = await page.evaluate(() => {
    const questions = window.QUIZ_DATA.rounds[0].questions;
    return questions[questions.length - 1];
  });
  const hintButton = page.getByRole('button', { name: 'Подсказка' });

  await page.keyboard.press('Tab');
  const focused = page.locator(':focus-visible');
  await expect(focused).toHaveCount(1);
  const focusStyle = await focused.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });
  expect(focusStyle.outlineStyle).not.toBe('none');
  expect(parseFloat(focusStyle.outlineWidth)).toBeGreaterThan(0);

  await hintButton.focus();
  await hintButton.press('Space');
  const firstQuestion = await page.evaluate(() => window.QUIZ_DATA.rounds[0].questions[0]);
  await expect(page.getByText(firstQuestion.hint, { exact: true })).toBeVisible();
  await expect(page.getByText(firstQuestion.answer, { exact: true })).toBeHidden();

  await expect(page.getByRole('button', { name: 'Предыдущий вопрос' })).toBeDisabled();
  await expect(page.getByText(firstPrompt, { exact: true })).toBeVisible();
  for (let index = 1; index < 10; index += 1) {
    await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  }
  const next = page.getByRole('button', { name: 'Следующий вопрос' });
  await expect(page.getByText(lastQuestion.prompt, { exact: true })).toBeVisible();
  await expect(next).toBeDisabled();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(lastQuestion.prompt, { exact: true })).toBeVisible();
});

test('keeps question controls visible and usable with reduced motion at a TV-sized viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openRound(page, roundTitles[0]);

  const question = await page.evaluate(() => window.QUIZ_DATA.rounds[0].questions[0]);
  const prompt = page.getByText(question.prompt, { exact: true });
  const hintButton = page.getByRole('button', { name: 'Подсказка' });
  const controls = page.locator('#question-screen').getByRole('button');
  await expect(prompt).toBeVisible();
  await expect(controls).toHaveCount(9);
  const geometry = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bounds: [...document.querySelectorAll('main button')].map((button) => {
      const { top, right, bottom, left } = button.getBoundingClientRect();
      return { top, right, bottom, left };
    }),
    viewportHeight: window.innerHeight,
  }));
  expect(geometry.documentWidth).toBeLessThanOrEqual(geometry.viewportWidth);
  for (const bound of geometry.bounds) {
    expect(bound.left).toBeGreaterThanOrEqual(0);
    expect(bound.right).toBeLessThanOrEqual(geometry.viewportWidth);
    expect(bound.top).toBeGreaterThanOrEqual(0);
    expect(bound.bottom).toBeLessThanOrEqual(geometry.viewportHeight);
  }

  const presentation = await page.evaluate((promptText) => {
    const prompt = [...document.querySelectorAll('*')].find((element) => element.textContent === promptText);
    const button = document.querySelector('.question-controls button');
    const color = (element, property) => getComputedStyle(element)[property];
    const luminance = (channels) => channels.map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
    const contrast = (foreground, background) => {
      const parse = (value) => value.match(/[\d.]+/g).slice(0, 3).map(Number);
      const [first, second] = [luminance(parse(foreground)), luminance(parse(background))].sort((a, b) => b - a);
      return (first + 0.05) / (second + 0.05);
    };
    const opaqueBackground = (element) => {
      for (let current = element; current; current = current.parentElement) {
        const background = color(current, 'backgroundColor');
        if (!background.includes(', 0)')) return background;
      }
      return 'rgb(255, 255, 255)';
    };
    return {
      promptFontSize: parseFloat(color(prompt, 'fontSize')),
      buttonFontSize: parseFloat(color(button, 'fontSize')),
      promptContrast: contrast(color(prompt, 'color'), opaqueBackground(prompt)),
      buttonContrast: contrast(color(button, 'color'), opaqueBackground(button)),
    };
  }, question.prompt);
  expect(presentation.promptFontSize).toBeGreaterThanOrEqual(32);
  expect(presentation.buttonFontSize).toBeGreaterThanOrEqual(20);
  expect(presentation.promptContrast).toBeGreaterThanOrEqual(7);
  expect(presentation.buttonContrast).toBeGreaterThanOrEqual(7);

  await hintButton.click();
  const motionDuration = await page.getByText(question.hint, { exact: true }).evaluate((element) => {
    const toSeconds = (value) => Math.max(...value.split(',').map((duration) => {
      const amount = parseFloat(duration);
      return duration.trim().endsWith('ms') ? amount / 1000 : amount;
    }));
    const style = getComputedStyle(element);
    return Math.max(toSeconds(style.transitionDuration), toSeconds(style.animationDuration));
  });
  expect(motionDuration).toBeLessThanOrEqual(0.01);
});
