# Contributing

Thanks for wanting to help. Bug reports, ideas and pull requests are all welcome.

## Before you start

Clout Protector has a few promises that every change must keep:

- Nothing leaves the user's device: no uploads, analytics, trackers or CDNs.
- It never logs in to Instagram, scrapes it, or follows or unfollows anyone.
- It doesn't use Instagram's logo or colours.
- No real Instagram data goes into the repository. Usernames in an export belong to other people.

For anything bigger than a small fix, open an issue first so we can agree on the approach.

## Setup

You need Node (version in [.nvmrc](.nvmrc)) and npm.

```sh
npm ci
npx playwright install chromium   # once, for end-to-end tests
npm run dev                       # http://localhost:5173 (landing) and /app/ (the app)
```

Don't have an export? Use **Try it with demo data** in the app. To test with your own, put the zip in `private/`, which Git ignores.

## Making a change

1. Branch from `main`.
2. For logic in `src/core/`, write a failing test first, then the code that makes it pass.
3. Run the checks:

   ```sh
   npm run check      # type check, lint, format check, unit tests, build
   npm run test:e2e   # Playwright, desktop and phone sizes
   ```

4. Open a pull request and fill in the template. CI runs the same checks.

Keep pull requests small and focused, and write commit messages that say plainly what changed.

## Code layout

See [the code layout section of the README](README.md#how-its-built).
