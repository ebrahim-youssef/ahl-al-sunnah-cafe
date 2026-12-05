import { defineConfig } from '@playwright/test'

// Smoke test against the BUILT app on Wrangler (`npm run test:smoke` builds first).
// Each run starts Wrangler on a fresh local D1 in its own folder, with the migrations (and seed)
// applied, and with test secrets passed as --var so the developer's .dev.vars is not used.
// Playwright stops Wrangler when the run ends.
const port = 8799
const state = '.wrangler/smoke-state'
export const SMOKE_SETUP_CODE = 'smoke-setup-code'

export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  retries: 0,
  reporter: 'list',
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${port}`,
    browserName: 'chromium',
  },
  webServer: {
    command: [
      `node -e "require('node:fs').rmSync('${state}', { recursive: true, force: true })"`,
      `npx wrangler d1 migrations apply DB --local --persist-to ${state}`,
      `npx wrangler dev --port ${port} --persist-to ${state}` +
        ` --var SETUP_CODE:${SMOKE_SETUP_CODE} --var IP_HASH_SECRET:smoke-ip-hash-secret`,
    ].join(' && '),
    url: `http://localhost:${port}/`,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
