# Agent instructions

Clout Protector reads an Instagram data export in the browser and lists who the user follows that doesn't follow them back. These instructions apply to any coding agent working in this repository.

## Rules that never bend

- **Nothing leaves the device.** No network requests with user data, no analytics, no trackers, no CDNs. Fonts and icons are bundled.
- **Never touch Instagram.** No logins, scraping, private APIs, or automatic follows or unfollows. The app only reads the export the user gives it.
- **No Instagram branding.** No Instagram logo or colours. Mention Instagram in plain text only. Keep the "not affiliated with Instagram or Meta" line.
- **No real Instagram data in the repository.** Tests use made-up exports. A real export belongs in `private/`, which Git ignores.
- **English only.**

## Commands

Node version is in `.nvmrc`. Install with `npm ci`.

| Task             | Command                                                                           |
| ---------------- | --------------------------------------------------------------------------------- |
| Dev server       | `npm run dev` (landing at `/`, app at `/app/`)                                    |
| All checks       | `npm run check` (type check, lint, format check, unit tests, build)               |
| Unit tests       | `npm test`                                                                        |
| End-to-end tests | `npm run test:e2e` (first time: `npx playwright install chromium`)                |
| Format           | `npm run format`                                                                  |
| App icons        | `npm run icons` (re-renders PNGs from `public/logo.svg` and `public/favicon.svg`) |
| README images    | `npm run screenshots` (rebuilds, then retakes the screenshots and GIF in `docs/`) |

## Layout

- `src/core/`: plain TypeScript, no React. Export parsing, analysis, snapshot comparison, saved-data import and export, demo data.
- `src/app/`: the React app. `components/ui/` holds shadcn/ui components; edit them only when needed.
- `src/landing/` and `index.html`: the Scroll Craft landing page. Never edit the Scroll Craft engine files (`scrollcraft.js`, `scrollcraft.css`); put page-specific behaviour in separate files.
- `tests/e2e/`: Playwright tests, run on desktop and phone sizes against the production build.
- `scripts/`: the icon and README screenshot generators.
- `THIRD-PARTY-NOTICES.md`: licences for the Scroll Craft engine and the fonts. Keep it current when bundling someone else's code or assets.

## How to work

- Work test-first in `src/core/`. Unit tests sit at four agreed seams: `readExport`, `analyze`, snapshot comparison (`compareSnapshots`, `compareWithPrevious`) and saved data (`recordExport`, `removeExport`, `importState`). Test behaviour through those functions, not internals. Add a new seam only after agreeing it with the maintainer.
- Check `git status` before editing and leave unrelated changes alone.
- Make small, coherent changes. Run `npm run check` and `npm run test:e2e` before saying a change is done, and report what ran, what passed, and anything unverified.
- Add a regression test for meaningful bug fixes where practical.
- Update `README.md` when commands, dependencies or setup change.
- Keep credentials, `.env` files and build output out of commits.
- Commit messages are short and plain, describing what changed. No AI attribution: no co-author trailers, no "generated with" footers, no mention of the agent.
- Ask before pushing, publishing, or changing GitHub settings.

## Interface

- Dark theme only: charcoal backgrounds, off-white text, restrained green for primary actions, selection and focus.
- Visible keyboard focus, labelled controls, text alongside any status colour, and layouts that work on phones and desktops.
- Playful headings and empty states. Plain, clear button labels.
