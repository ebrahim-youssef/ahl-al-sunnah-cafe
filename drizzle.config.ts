import { defineConfig } from 'drizzle-kit'

// Generate-only: drizzle-kit writes SQL into migrations/, and Wrangler applies it.
export default defineConfig({ dialect: 'sqlite', schema: './src/server/schema.ts', out: './migrations' })
