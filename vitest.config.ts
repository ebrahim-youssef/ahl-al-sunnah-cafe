import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    cloudflareTest(async () => ({
      // Configured directly instead of from wrangler.jsonc: the pool cannot resolve its `main`
      // (@tanstack/react-start/server-entry), and the tests only exercise the Café module.
      miniflare: {
        compatibilityDate: '2026-11-01',
        compatibilityFlags: ['nodejs_compat'],
        d1Databases: ['DB'],
        bindings: {
          TEST_MIGRATIONS: await readD1Migrations('./migrations'),
          IP_HASH_SECRET: 'test-ip-hash-secret',
          SETUP_CODE: 'test-setup-code',
        },
      },
    })),
  ],
  test: {
    include: ['test/**/*.test.ts'],
    setupFiles: ['./test/apply-migrations.ts'],
  },
})
