const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/e2e',
  reporter: 'list',
  use: {
    browserName: 'chromium',
    channel: 'msedge',
    headless: true,
    offline: true,
  },
});
