const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const entryPoint = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;
const toleranceSeconds = 0.15;

const recuts = [
  { mediaPath: 'media/r2/10.mp3', kind: 'audio', seconds: 9.561 },
  { mediaPath: 'media/r2/14.mp3', kind: 'audio', seconds: 11.071 },
  { mediaPath: 'media/r4/04.mp4', kind: 'video', seconds: 21 },
  { mediaPath: 'media/r4/04-answer.mp4', kind: 'video', seconds: 10 },
];

// Reads metadata only; the event media is never played in tests.
for (const recut of recuts) {
  test(`${recut.mediaPath} matches the host-approved ${recut.seconds} s cue`, async ({ page }) => {
    await page.goto(entryPoint);
    const metadata = await page.evaluate(({ mediaPath, kind }) => new Promise((resolve) => {
      const media = document.createElement(kind);
      media.preload = 'metadata';
      media.muted = true;
      media.onloadedmetadata = () => resolve({
        duration: media.duration,
        width: kind === 'video' ? media.videoWidth : null,
        height: kind === 'video' ? media.videoHeight : null,
      });
      media.onerror = () => resolve({ error: media.error ? media.error.code : 'unknown' });
      media.src = mediaPath;
    }), recut);

    expect(metadata.error, `${recut.mediaPath} must load`).toBeUndefined();
    expect(Math.abs(metadata.duration - recut.seconds)).toBeLessThanOrEqual(toleranceSeconds);
    if (recut.kind === 'video') {
      expect(metadata.width).toBeGreaterThan(0);
      expect(metadata.height).toBeGreaterThan(0);
    }
  });
}
