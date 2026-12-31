// Configuración de Playwright para los tests E2E.

import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: 'http://127.0.0.1:8123', headless: true },
  webServer: {
    command: 'npx --yes serve@14 src -l 8123 --no-clipboard',
    url: 'http://127.0.0.1:8123',
    reuseExistingServer: !process.env.CI,
    timeout: 20_000,
  },
});