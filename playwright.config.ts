import { defineConfig, devices } from '@playwright/test'

const URL = 'http://localhost:4173/minhas-contas/'

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    // Tela e toque de um iPhone, no motor do Chrome.
    ...devices['iPhone 13'],
    browserName: 'chromium',
    // Fora do CI usa o Edge já instalado, sem baixar navegador.
    channel: process.env.CI ? undefined : 'msedge',
    baseURL: URL,
    locale: 'pt-BR',
    permissions: ['clipboard-read', 'clipboard-write'],
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: URL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
})
