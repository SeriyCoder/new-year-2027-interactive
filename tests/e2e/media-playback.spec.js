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

test.beforeEach(async ({ page }) => {
  page.setDefaultTimeout(5_000);
});

function createSilentWavDataUri() {
  const sampleRate = 8_000;
  const sampleCount = sampleRate * 4;
  const wav = Buffer.alloc(44 + sampleCount, 128);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + sampleCount, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(sampleCount, 40);
  return `data:audio/wav;base64,${wav.toString('base64')}`;
}

async function observeMediaFailures(page) {
  await page.addInitScript(() => {
    window.__mediaUnhandledRejections = [];
    window.addEventListener('unhandledrejection', (event) => {
      window.__mediaUnhandledRejections.push(String(event.reason));
    });
  });
}

async function installCorruptMediaFixtures(page) {
  await page.addInitScript(() => {
    const replaceSource = (prototype, replacements) => {
      const source = Object.getOwnPropertyDescriptor(prototype, 'src');
      Object.defineProperty(prototype, 'src', {
        configurable: true,
        enumerable: source.enumerable,
        get() {
          return source.get.call(this);
        },
        set(value) {
          const requested = String(value);
          const fixture = Object.entries(replacements).find(([suffix]) => requested.endsWith(suffix));
          source.set.call(this, fixture ? fixture[1] : value);
        },
      });
    };

    replaceSource(HTMLImageElement.prototype, {
      'media/r1/01.jpeg': 'data:image/png;base64,AAAA',
    });
    replaceSource(HTMLMediaElement.prototype, {
      'media/r2/01.mp3': 'data:audio/wav;base64,AAAA',
      'media/r4/01.mp4': 'data:video/mp4;base64,AAAA',
    });
    window.__mediaUnhandledRejections = [];
    window.addEventListener('unhandledrejection', (event) => {
      window.__mediaUnhandledRejections.push(String(event.reason));
    });
  });
}

async function installMissingMediaFixtures(page) {
  await page.addInitScript(() => {
    const replaceLocalSource = (prototype, fixtureFor) => {
      const source = Object.getOwnPropertyDescriptor(prototype, 'src');
      Object.defineProperty(prototype, 'src', {
        configurable: true,
        enumerable: source.enumerable,
        get() {
          return source.get.call(this);
        },
        set(value) {
          const requested = String(value);
          source.set.call(this, requested.startsWith('media/') ? fixtureFor(this) : value);
        },
      });
    };

    replaceLocalSource(HTMLImageElement.prototype, () => 'data:image/png;base64,AAAA');
    replaceLocalSource(HTMLMediaElement.prototype, (media) => (
      media.localName === 'audio'
        ? 'data:audio/wav;base64,AAAA'
        : 'data:video/mp4;base64,AAAA'
    ));
    window.__mediaUnhandledRejections = [];
    window.addEventListener('unhandledrejection', (event) => {
      window.__mediaUnhandledRejections.push(String(event.reason));
    });
  });
}

async function installAudioFixtures(page, rejectQuestionPlayback) {
  const wavDataUri = createSilentWavDataUri();
  await page.addInitScript(({ wavSource, rejectQuestionPlay }) => {
    const mediaSource = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
    Object.defineProperty(HTMLMediaElement.prototype, 'src', {
      configurable: true,
      enumerable: mediaSource.enumerable,
      get() {
        return mediaSource.get.call(this);
      },
      set(value) {
        const requested = String(value);
        const isFixtureTrack = requested.endsWith('media/r2/01.mp3') || requested.endsWith('media/r2/bg.mp3');
        mediaSource.set.call(this, isFixtureTrack ? wavSource : value);
      },
    });

    const originalPlay = HTMLMediaElement.prototype.play;
    const originalPause = HTMLMediaElement.prototype.pause;
    window.__mediaPlayCalls = [];
    window.__mediaPauseCalls = [];
    window.__mediaUnhandledRejections = [];
    window.__rejectQuestionPlayback = rejectQuestionPlay;
    window.addEventListener('unhandledrejection', (event) => {
      window.__mediaUnhandledRejections.push(String(event.reason));
    });
    HTMLMediaElement.prototype.play = function (...args) {
      window.__mediaPlayCalls.push(this.id);
      if (this.id === 'question-audio' && window.__rejectQuestionPlayback) {
        return Promise.reject(new DOMException('Synthetic playback rejection', 'NotAllowedError'));
      }
      return originalPlay.apply(this, args);
    };
    HTMLMediaElement.prototype.pause = function (...args) {
      window.__mediaPauseCalls.push(this.id);
      return originalPause.apply(this, args);
    };
  }, { wavSource: wavDataUri, rejectQuestionPlay: rejectQuestionPlayback });
}

async function installPerQuestionAudioReplacement(page) {
  const wavDataUri = createSilentWavDataUri();
  await page.addInitScript(({ wavSource }) => {
    let quizData;
    Object.defineProperty(window, 'QUIZ_DATA', {
      configurable: true,
      get() {
        return quizData;
      },
      set(value) {
        const question = value.rounds[3].questions[0];
        question.mediaType = 'audio';
        question.mediaPath = 'media/r4/01.mp3';
        quizData = value;
      },
    });

    const mediaSource = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
    Object.defineProperty(HTMLMediaElement.prototype, 'src', {
      configurable: true,
      enumerable: mediaSource.enumerable,
      get() {
        return mediaSource.get.call(this);
      },
      set(value) {
        const requested = String(value);
        mediaSource.set.call(
          this,
          requested.endsWith('media/r4/01.mp3') ? wavSource : value,
        );
      },
    });
  }, { wavSource: wavDataUri });
}

test('plays all 51 Hebrew questions offline without media, using the original paths', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = [];
  const remoteRequests = [];
  await installMissingMediaFixtures(page);
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) remoteRequests.push(request.url());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(entryPoint);
  await page.getByRole('button', { name: 'עברית', exact: true }).click({ timeout: 1_000 });

  const { rounds } = await page.evaluate(() => window.QUIZ_DATA);
  const hebrew = /[א-ת]/;
  const cyrillic = /[А-Яа-яЁё]/;
  const titles = ['זהו את הדמות', 'סבב מוזיקלי', 'היגיון וידע כללי', 'קטעי וידאו', 'סבב הגמר'];
  let visited = 0;
  for (const [index, round] of rounds.entries()) {
    await page.getByRole('button', { name: titles[index], exact: true }).click();
    for (const [position, question] of round.questions.entries()) {
      await expect(page.locator('#question-counter')).toHaveText(`שאלה ${position + 1} מתוך ${round.questions.length}`);
      await expect(page.locator('#question-prompt')).toHaveText(hebrew);
      await expect(page.locator('#hint-panel')).toBeHidden();
      await expect(page.locator('#answer-panel')).toBeHidden();
      await expect(page.locator('#media-fallback-path')).toHaveText(question.mediaPath);
      await expect(page.locator('#media-fallback-description')).toHaveText(hebrew);
      await page.getByRole('button', { name: 'רמז', exact: true }).click();
      await page.getByRole('button', { name: 'תשובה', exact: true }).click();
      await expect(page.locator('#hint-text')).toBeVisible();
      await expect(page.locator('#hint-text')).toHaveText(hebrew);
      await expect(page.locator('#answer-text')).toBeVisible();
      await expect(page.locator('#answer-text')).toHaveText(hebrew);
      await expect(page.locator('#question-screen')).not.toHaveText(cyrillic, { useInnerText: true });

      const answerMedia = question.answerImage || question.answerVideo;
      if (answerMedia) {
        await expect(page.getByRole('alert')).toBeVisible();
        await expect(page.locator('#media-fallback-path')).toHaveText(answerMedia.mediaPath);
        const description = question.answerImage
          ? 'לוח השנה של 2027: בכל 12 החודשים קיים היום ה-28'
          : 'המשך הסצנה: הנוצה של הרמיוני מתרוממת באוויר';
        await expect(page.locator('#media-fallback-description')).toHaveText(description);
        if (question.answerImage) {
          await expect(page.locator('#question-image')).toHaveAttribute('alt', description);
        }
      }
      if (round.id === 5 && question.position === 2) {
        await expect(page.locator('#question-prompt')).toContainText('🦁 + 👑 + 🐗 + 🦡');
        await expect(page.locator('#answer-text')).toHaveText('״מלך האריות״');
      }

      visited += 1;
      if (position < round.questions.length - 1) {
        await page.getByRole('button', { name: 'לשאלה הבאה' }).click();
      }
    }
    await page.getByRole('button', { name: 'חזרה לסבבים' }).click();
  }
  expect(visited).toBe(51);
  expect(errors).toEqual([]);
  expect(remoteRequests).toEqual([]);
});

test('changing language keeps an active clip playing and translates a visible playback error', async ({ page }) => {
  await installAudioFixtures(page, false);
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[1], exact: true }).click();
  await page.getByRole('button', { name: 'Повторить', exact: true }).click();
  const clip = page.locator('#question-audio');
  await expect.poll(() => clip.evaluate((audio) => audio.currentTime)).toBeGreaterThan(0);

  const hebrew = page.getByRole('button', { name: 'עברית', exact: true });
  const russian = page.getByRole('button', { name: 'Русский', exact: true });
  await hebrew.click({ timeout: 1_000 });
  await expect(page.getByRole('link', { name: 'המקור ב-YouTube' })).toHaveAttribute('href',
    'https://www.youtube.com/watch?v=yXQViqx6GMY');
  expect(await clip.evaluate((audio) => audio.paused)).toBe(false);
  expect(await clip.evaluate((audio) => audio.currentTime)).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.__mediaPlayCalls)).toEqual(['question-audio']);
  expect(await page.evaluate(() => window.__mediaPauseCalls)).toEqual([]);

  await page.evaluate(() => { window.__rejectQuestionPlayback = true; });
  await page.getByRole('button', { name: 'ניגון חוזר', exact: true }).click();
  const fallback = page.getByRole('alert');
  await expect(fallback).toContainText('הדפדפן לא הצליח לנגן את הקובץ.');
  await expect(fallback).toContainText('media/r2/01.mp3');
  await russian.click();
  await expect(fallback).toContainText('Браузер не смог воспроизвести этот файл.');
  await expect(fallback).toContainText('Первые 5 сек (колокольчики)');
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('keeps all 51 questions reachable offline when every mapped asset is missing', async ({ page }) => {
  const remoteRequests = [];
  const pageErrors = [];
  await installMissingMediaFixtures(page);
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) remoteRequests.push(request.url());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto(entryPoint);
  const { rounds } = await page.evaluate(() => window.QUIZ_DATA);
  let visited = 0;

  for (const [roundIndex, round] of rounds.entries()) {
    await page.getByRole('button', { name: round.title, exact: true }).click();
    for (const [questionIndex, question] of round.questions.entries()) {
      await expect(page.getByText(question.prompt, { exact: true })).toBeVisible();
      const fallback = page.getByRole('alert');
      await expect(fallback).toContainText(question.mediaPath);
      await expect(fallback).toContainText(question.mediaDescription);
      await expect(page.getByRole('button', { name: 'Подсказка' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Ответ' })).toBeVisible();
      visited += 1;
      if (questionIndex < round.questions.length - 1) {
        await page.getByRole('button', { name: 'Следующий вопрос' }).click();
      }
    }
    if (roundIndex < rounds.length - 1) {
      await page.getByRole('button', { name: 'Назад к раундам' }).click();
    }
  }

  expect(visited).toBe(51);
  expect(remoteRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('shows source-described fallbacks for corrupt image, audio, and video fixtures', async ({ page }) => {
  const pageErrors = [];
  await installCorruptMediaFixtures(page);
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(entryPoint);

  for (const [step, roundIndex] of [0, 1, 3].entries()) {
    await page.getByRole('button', { name: roundTitles[roundIndex], exact: true }).click();
    const question = await page.evaluate((index) => window.QUIZ_DATA.rounds[index].questions[0], roundIndex);
    const fallback = page.getByRole('alert');
    await expect(fallback).toContainText(question.mediaPath);
    await expect(fallback).toContainText(question.mediaDescription);
    if (question.mediaType === 'video') {
      await expect(page.locator('#question-video')).toHaveJSProperty('controls', true);
    }
    if (step < 2) {
      await page.getByRole('button', { name: 'Назад к раундам' }).click();
    }
  }

  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('shows the text answer and exact fallback when the checked calendar image is unavailable', async ({ page }) => {
  const pageErrors = [];
  await installMissingMediaFixtures(page);
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[2], exact: true }).click();
  const next = page.getByRole('button', { name: 'Следующий вопрос' });
  for (let index = 0; index < 3; index += 1) {
    await next.click();
  }

  const fallback = page.getByRole('alert');
  await expect(fallback).toContainText('media/r3/04.jpeg');
  await page.getByRole('button', { name: 'Ответ', exact: true }).click();
  await expect(page.getByText('Все 12 месяцев (в каждом месяце есть 28-е число)', { exact: true })).toBeVisible();
  await expect(fallback).toContainText('media/r3/04-answer.jpeg');
  await expect(fallback).toContainText('Календарь 2027 года: 28-е число есть во всех 12 месяцах');
  await expect(page.locator('#question-image')).toBeHidden();

  await next.click();
  await expect(fallback).toContainText('media/r3/05.jpeg');
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('swaps to the answer video on reveal without autoplay and resets it on return', async ({ page }) => {
  const pageErrors = [];
  await installMissingMediaFixtures(page);
  await page.addInitScript(() => {
    window.__requestedVideoSources = [];
    window.__mediaPlayCalls = [];
    const source = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src');
    Object.defineProperty(HTMLMediaElement.prototype, 'src', {
      configurable: true,
      enumerable: source.enumerable,
      get() {
        return source.get.call(this);
      },
      set(value) {
        if (this.localName === 'video') window.__requestedVideoSources.push(String(value));
        source.set.call(this, value);
      },
    });
    const originalPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.__mediaPlayCalls.push(this.id);
      return originalPlay.apply(this, args);
    };
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[3], exact: true }).click();

  const lastVideoSource = () => page.evaluate(() => window.__requestedVideoSources.at(-1));
  const fallback = page.getByRole('alert');
  const answerButton = page.getByRole('button', { name: 'Ответ', exact: true });
  const next = page.getByRole('button', { name: 'Следующий вопрос' });

  await answerButton.click();
  expect(await lastVideoSource()).toBe('media/r4/01.mp4');
  await expect(fallback).toContainText('media/r4/01.mp4');

  for (let index = 0; index < 3; index += 1) {
    await next.click();
  }
  await expect(fallback).toContainText('media/r4/04.mp4');
  expect(await lastVideoSource()).toBe('media/r4/04.mp4');

  await answerButton.click();
  await expect(page.locator('#answer-panel')).toBeVisible();
  expect(await lastVideoSource()).toBe('media/r4/04-answer.mp4');
  await expect(fallback).toContainText('media/r4/04-answer.mp4');
  await expect(fallback).toContainText('Продолжение сцены: перо поднимается в воздух у Гермионы');
  await expect(page.locator('#question-video')).toHaveJSProperty('paused', true);

  await next.click();
  await expect(fallback).toContainText('media/r4/05.mp4');
  await page.getByRole('button', { name: 'Предыдущий вопрос' }).click();
  await expect(fallback).toContainText('media/r4/04.mp4');
  await expect(fallback).not.toContainText('04-answer');
  await expect(page.locator('#answer-panel')).toBeHidden();
  expect(await lastVideoSource()).toBe('media/r4/04.mp4');

  expect(await page.evaluate(() => window.__mediaPlayCalls)).toEqual([]);
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('uses native audio controls and an explicit replay action without autoplay', async ({ page }) => {
  await installAudioFixtures(page, false);
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[1], exact: true }).click();

  const audio = page.locator('#question-audio');
  await expect(audio).toHaveJSProperty('controls', true);
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(page.locator('#background-music')).toHaveJSProperty('paused', true);
  expect(await page.evaluate(() => window.__mediaPlayCalls)).toEqual([]);
  await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible();

  await page.getByRole('button', { name: 'Повторить' }).click();
  expect(await page.evaluate(() => window.__mediaPlayCalls)).toContain('question-audio');
  await expect.poll(() => audio.evaluate((element) => element.paused)).toBe(false);
});

test('plays an approved audio replacement in a normally video round without autoplay', async ({ page }) => {
  await installPerQuestionAudioReplacement(page);
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[3], exact: true }).click();

  const audio = page.locator('#question-audio');
  await expect(audio).toBeVisible();
  await expect(audio).toHaveJSProperty('controls', true);
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(page.locator('#question-video')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Повторить' })).toBeVisible();
});

test('plays looping background music in image rounds with a top-right mute toggle', async ({ page }) => {
  await installAudioFixtures(page, false);
  await page.goto(entryPoint);
  const background = page.locator('#background-music');
  const isPaused = () => background.evaluate((element) => element.paused);

  await page.getByRole('button', { name: roundTitles[0], exact: true }).click();
  await expect.poll(isPaused).toBe(false);
  await expect(background).toHaveJSProperty('loop', true);
  const muteButton = page.getByRole('button', { name: 'Выключить фоновую музыку' });
  await expect(muteButton).toBeVisible();

  const screenBox = await page.locator('#question-screen').boundingBox();
  const buttonBox = await muteButton.boundingBox();
  expect(screenBox.x + screenBox.width - (buttonBox.x + buttonBox.width)).toBeLessThan(40);
  expect(buttonBox.y - screenBox.y).toBeLessThan(40);

  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  await page.getByRole('button', { name: 'Ответ' }).click();
  expect(await isPaused()).toBe(false);

  await muteButton.click();
  await expect.poll(isPaused).toBe(true);
  await page.getByRole('button', { name: 'Назад к раундам' }).click();
  await page.getByRole('button', { name: roundTitles[2], exact: true }).click();
  const unmuteButton = page.getByRole('button', { name: 'Включить фоновую музыку' });
  await expect(unmuteButton).toBeVisible();
  expect(await isPaused()).toBe(true);

  await unmuteButton.click();
  await expect.poll(isPaused).toBe(false);
  await page.getByRole('button', { name: 'Назад к раундам' }).click();
  await expect.poll(isPaused).toBe(true);
});

test('seeks the background mix with a slider without changing mute state', async ({ page }) => {
  await installAudioFixtures(page, false);
  await page.goto(entryPoint);
  const background = page.locator('#background-music');
  const isPaused = () => background.evaluate((element) => element.paused);

  await page.getByRole('button', { name: roundTitles[0], exact: true }).click();
  await expect.poll(isPaused).toBe(false);
  const seek = page.getByRole('slider', { name: 'Перемотка фоновой музыки' });
  await expect(seek).toBeVisible();
  await expect(seek).toBeEnabled();
  await expect(seek).toHaveAttribute('max', '4');
  await expect(page.locator('#background-music-time')).toContainText('/ 0:04');

  await seek.fill('3');
  await expect.poll(() => background.evaluate((element) => element.currentTime)).toBeGreaterThanOrEqual(2.9);
  await expect(page.locator('#background-music-time')).toContainText('0:03 / 0:04');

  await page.getByRole('button', { name: 'Выключить фоновую музыку' }).click();
  await expect.poll(isPaused).toBe(true);
  await seek.fill('1');
  await expect.poll(() => background.evaluate((element) => element.currentTime)).toBeLessThan(1.5);
  expect(await isPaused()).toBe(true);

  await page.getByRole('button', { name: 'Назад к раундам' }).click();
  await page.getByRole('button', { name: roundTitles[1], exact: true }).click();
  await expect(page.locator('#background-music-seek')).toBeHidden();
});

test('keeps the music and video rounds free of background music', async ({ page }) => {
  await installAudioFixtures(page, false);
  await page.goto(entryPoint);
  const background = page.locator('#background-music');
  const isPaused = () => background.evaluate((element) => element.paused);
  const backgroundButton = page.locator('#background-music-button');

  await page.getByRole('button', { name: roundTitles[4], exact: true }).click();
  await expect.poll(isPaused).toBe(false);
  await page.getByRole('button', { name: 'Назад к раундам' }).click();

  for (const roundIndex of [1, 3]) {
    await page.getByRole('button', { name: roundTitles[roundIndex], exact: true }).click();
    await expect.poll(isPaused).toBe(true);
    await expect(backgroundButton).toBeHidden();
    await page.getByRole('button', { name: 'Следующий вопрос' }).click();
    expect(await isPaused()).toBe(true);
    await page.getByRole('button', { name: 'Назад к раундам' }).click();
  }

  await page.getByRole('button', { name: roundTitles[1], exact: true }).click();
  await page.getByRole('button', { name: 'Повторить' }).click();
  await expect.poll(() => page.locator('#question-audio').evaluate((element) => element.paused)).toBe(false);
  expect(await isPaused()).toBe(true);
  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  expect(await page.evaluate(() => window.__mediaPauseCalls)).toContain('question-audio');
});

test('shows the background path without blocking an image round when the mix is missing', async ({ page }) => {
  const pageErrors = [];
  await installMissingMediaFixtures(page);
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[0], exact: true }).click();

  await expect(page.locator('#background-music-status')).toContainText('media/r2/bg.mp3');
  await expect(page.locator('#background-music-seek')).toBeHidden();
  await page.getByRole('button', { name: 'Следующий вопрос' }).click();
  await expect(page.getByText('Вопрос 2 из', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Ответ' }).click();
  await expect(page.locator('#answer-panel')).toBeVisible();
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('shows the exact fallback and avoids unhandled errors when replay is rejected', async ({ page }) => {
  const pageErrors = [];
  await installAudioFixtures(page, true);
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[1], exact: true }).click();
  const question = await page.evaluate(() => window.QUIZ_DATA.rounds[1].questions[0]);

  await page.getByRole('button', { name: 'Повторить' }).click();
  const fallback = page.getByRole('alert');
  await expect(fallback).toContainText(question.mediaPath);
  await expect(fallback).toContainText(question.mediaDescription);
  await expect(page.getByRole('button', { name: 'Следующий вопрос' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ответ' })).toBeVisible();
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('opens the YouTube original separately on request and pauses the local clip', async ({ page, context }) => {
  const firstUrl = 'https://www.youtube.com/watch?v=yXQViqx6GMY';
  const externalRequests = [];
  await context.route(/^https?:/, async (route) => {
    externalRequests.push(route.request().url());
    await route.fulfill({ contentType: 'text/html', body: '<title>Original link fixture</title>' });
  });
  await installAudioFixtures(page, false);
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[1], exact: true }).click();

  const clip = page.locator('#question-audio');
  const original = page.getByRole('link', { name: 'Оригинал на YouTube' });
  await expect(original).toHaveAttribute('href', firstUrl);
  await page.getByRole('button', { name: 'Повторить' }).click();
  await expect.poll(() => clip.evaluate((media) => media.paused)).toBe(false);
  expect(externalRequests).toEqual([]);

  const [popup] = await Promise.all([page.waitForEvent('popup'), original.press('Enter')]);
  await expect(popup).toHaveURL(firstUrl);
  await expect(popup).toHaveTitle('Original link fixture');
  expect(await popup.evaluate(() => window.opener)).toBeNull();
  expect(externalRequests).toEqual([firstUrl]);
  await expect(page).toHaveURL(entryPoint);
  expect(await clip.evaluate((media) => media.paused)).toBe(true);
  await popup.close();
  await page.getByRole('button', { name: 'Повторить' }).click();
  await expect.poll(() => clip.evaluate((media) => media.paused)).toBe(false);
});

test('updates each music slide link even when local clips are missing', async ({ page }) => {
  const pageErrors = [];
  await installMissingMediaFixtures(page);
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(entryPoint);
  await page.getByRole('button', { name: roundTitles[1], exact: true }).click();

  await page.getByRole('button', { name: 'Ответ' }).click();
  await expect(page.locator('#answer-panel')).toBeVisible();
  const questions = await page.evaluate(() => window.QUIZ_DATA.rounds[1].questions);
  for (const [index, question] of questions.entries()) {
    if (index > 0) await page.getByRole('button', { name: 'Следующий вопрос' }).click();
    await expect(page.getByRole('link', { name: 'Оригинал на YouTube' })).toHaveAttribute('href', question.originalUrl, { timeout: 1_000 });
  }
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(() => window.__mediaUnhandledRejections)).toEqual([]);
});

test('offers the original track only in the music round', async ({ page }) => {
  await page.goto(entryPoint);
  for (const index of [0, 2, 3, 4]) {
    await page.getByRole('button', { name: roundTitles[index], exact: true }).click();
    await expect(page.getByRole('link', { name: 'Оригинал на YouTube' })).toBeHidden();
    await page.getByRole('button', { name: 'Назад к раундам' }).click();
  }
});
