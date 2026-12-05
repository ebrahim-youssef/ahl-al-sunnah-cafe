# Owner created on first visit, guarded by a Setup Code

There is exactly one Owner and no email service, so instead of seeding credentials or building sign-up, the Owner is created once from a setup screen that only works while no Owner exists and only with a Setup Code held as a Cloudflare secret. The code closes the window where a stranger could reach the setup screen first after deploy.

## Considered Options

- **Credentials seeded by a script from secrets:** workable, but the Owner preferred choosing their own password in the app.
- **Setup screen without a code:** rejected; whoever loads it first after deploy would become the Owner.

## Consequences

- A forgotten password is recovered by running a documented command that removes the Owner row, which re-opens Owner Setup (still requiring the Setup Code). There is no "forgot password" email.
