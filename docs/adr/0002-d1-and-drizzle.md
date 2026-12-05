# Cloudflare D1 with Drizzle for all stored data

Feedback, Featured Review selection, the Menu and the Owner all live in one Cloudflare D1 (SQLite) database, accessed through Drizzle ORM with its SQL migrations committed to the repo. D1 keeps storage on the same platform as the app (see 0001), and Drizzle gives typed queries without a heavyweight ORM; the trade-off is SQLite's limits, which are far beyond a single café's traffic.
