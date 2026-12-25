import { defineConfig } from '@playwright/test';
const python = process.platform === 'win32' ? '.venv\\Scripts\\python.exe' : 'python';
export default defineConfig({
  testDir: './tests', testMatch: '**/*.spec.js', workers: 1, timeout: 60000,
  use: { baseURL: 'http://127.0.0.1:18931', reducedMotion: 'reduce',
    channel: process.platform === 'win32' ? 'chrome' : undefined },
  projects: [{ name: 'desktop' }, { name: 'phone', use: { viewport: { width: 390, height: 844 } } }],
  webServer: [
    { command: python + ' -B browser_fixture.py', cwd: '../backend', url: 'http://127.0.0.1:18932/health' },
    { command: 'node tests/serve.mjs', url: 'http://127.0.0.1:18931' },
  ],
});
