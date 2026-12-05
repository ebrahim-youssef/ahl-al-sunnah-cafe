# TanStack Start on Cloudflare as the single platform

The site started as a static Vite PWA deployed to GitHub Pages and Vercel, with no backend. Adding stored Feedback, Featured Reviews and an editable Menu needs a server and a database, so we are rebuilding it on TanStack Start and running everything (pages, server functions, database) on Cloudflare from this one repository, to avoid spreading the app across several services.

## Considered Options

- **Keep the static SPA and add a separate backend (e.g. Supabase):** rejected because it splits the app across two providers.
- **Keep GitHub Pages / Vercel alongside Cloudflare:** rejected; Cloudflare is the only deployment target, and the old workflows and `vercel.json` are removed.

## Consequences

- `HashRouter` (a GitHub Pages workaround) goes away in favour of TanStack Start's file-based routes.
- Menu Item images are image links (URLs) for now, not uploads, so no file storage is needed yet.
