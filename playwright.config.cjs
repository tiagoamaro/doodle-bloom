const { defineConfig } = require('@playwright/test')
const baseURL = 'http://127.0.0.1:8127'
module.exports = defineConfig({
  testDir: 'browser',
  use: {
    baseURL,
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
    channel: process.env.BROWSER_CHANNEL,
  },
  projects: [
    { name: 'portrait', use: { viewport: { width: 390, height: 844 } } },
    { name: 'landscape', use: { viewport: { width: 844, height: 390 } } },
  ],
  webServer: {
    command: 'python3 -m http.server 8127 --bind 127.0.0.1 --directory dist',
    url: baseURL,
    stderr: 'ignore',
  },
})
