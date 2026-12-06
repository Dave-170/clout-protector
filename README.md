<p align="center">
  <img src="public/logo.svg" width="96" height="96" alt="Clout Protector logo: a ghost behind a green velvet rope">
</p>

<h1 align="center">Clout Protector</h1>

<p align="center">
  See who you follow on Instagram that doesn't follow you back. Your data never leaves your device.
  <br>
  <a href="https://dave-170.github.io/clout-protector/"><strong>Open Clout Protector</strong></a>
</p>

![Clout Protector demo: loading demo data, reviewing accounts one by one](docs/demo.gif)

## What it does

Request your data export from Instagram ([Accounts Center → Export your information](https://accountscenter.instagram.com/info_and_permissions/dyi/): **Followers and following**, **All time**, **JSON**), drop the zip (or the folder, if your computer unzipped it) into Clout Protector, and it shows you:

- **Who doesn't follow you back**, sorted by who you've followed longest. Each row says when you followed them.
- **Review one by one**: open a profile, unfollow in Instagram, come back, tap **Done**. Keyboard shortcuts on desktop.
- **A keep list** for celebrities and brands you're happy to follow anyway.
- **Fans**: people who follow you that you don't follow back.
- **Changes**: who unfollowed you and who followed you since your previous export. Have an old export lying around? Add it and Clout Protector slots it into your history by the date Instagram made it. Remove any export from the history in **Settings**.
- **Stats**: followers, following, mutuals, don't follow back, fans.

It checks the export first. An export missing either list, or files from two exports mixed together, is refused with the reason. If every follow in an export is from the last year, which usually means it was made with a short date range, you get a warning.

No export yet? Try it with **demo data** on the app's first screen.

| Phone                                                  | Desktop                                                    |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| ![The list on a phone](docs/screenshots/app-phone.png) | ![The list on a desktop](docs/screenshots/app-desktop.png) |

## Privacy

- The export is read inside your browser tab. Nothing is uploaded.
- No login, no password, no analytics and no trackers. Fonts and icons are bundled.
- Your latest lists, keep list, ticks and up to 50 past exports are saved in this browser only, so they're still there next time. **Settings → Delete all my data** wipes them, and **Export my data** moves them to another device.
- Profile links tell Instagram nothing about where you came from, and demo accounts never link to Instagram, since a made-up name could belong to a real stranger.
- Clout Protector never follows or unfollows anyone. You do that yourself in Instagram, so there's no risk to your account from automation.

Clout Protector is an independent open-source project. It is not affiliated with, endorsed by or connected to Instagram or Meta.

## How it's built

| Part                | Tools                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| App                 | React 19, TypeScript 7 (strict), Vite 8, Tailwind CSS 4, shadcn/ui, Motion, TanStack Virtual               |
| Landing page        | Hand-written HTML with the Scroll Craft scroll engine and SVG illustration                                 |
| Export reading      | zip.js (reads only the files it needs, so multi-gigabyte exports are fine), DOMParser for HTML             |
| Storage             | IndexedDB on the device (idb-keyval)                                                                       |
| Offline and install | PWA via vite-plugin-pwa                                                                                    |
| Tests               | Vitest unit tests; Playwright end-to-end, accessibility (axe) and offline tests on desktop and phone sizes |
| Quality             | oxlint, Prettier, GitHub Actions CI, Dependabot                                                            |
| Hosting             | GitHub Pages, deployed by GitHub Actions only when every check passes                                      |

```
src/core/      Plain TypeScript, no React: reading exports, the analysis, comparisons, saved data, demo data
src/app/       The React app at /app/
src/landing/   The landing page's styles and scripts (index.html is its markup)
tests/e2e/     Playwright tests
scripts/       Icon and screenshot generators
```

The core logic has no UI code in it, so it's easy to test and to reuse. Its unit tests go through four entry points: `readExport` (zip, JSON or HTML in; followers, following and the export's date out), `analyze` (lists, sort order and stats), `compareSnapshots` and `compareWithPrevious` (who unfollowed you), and the saved-data functions `recordExport`, `removeExport` and `importState` (keeping the export history in date order, removing one export, and validating a data file).

`readExport` handles both the current and older Instagram export layouts: usernames in `title` or in `value`, profile links with or without `/_u/`, followers split across `followers_1.json`, `followers_2.json` and so on, and HTML exports with dates in any of Instagram's languages. It refuses an export missing either list and files from more than one export, and flags one where every follow is from the last year.

## Run it yourself

You need Node 26 (see [.nvmrc](.nvmrc)) and npm.

```sh
npm ci
npm run dev
```

Then open http://localhost:5173 for the landing page and http://localhost:5173/app/ for the app.

| Task                                  | Command                                                         |
| ------------------------------------- | --------------------------------------------------------------- |
| All checks                            | `npm run check`                                                 |
| Unit tests                            | `npm test`                                                      |
| End-to-end tests                      | `npx playwright install chromium` once, then `npm run test:e2e` |
| Production build                      | `npm run build` (output in `dist/`)                             |
| Format code                           | `npm run format`                                                |
| Regenerate app icons                  | `npm run icons`                                                 |
| Regenerate README screenshots and GIF | `npm run screenshots`                                           |

To build for a sub-path, as GitHub Pages does, set `BASE_PATH`, for example `BASE_PATH=/clout-protector/ npm run build`.

## Contributing

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). The landing page uses the MIT-licensed [Scroll Craft](https://github.com/nateherkai/scroll-craft) engine, and the site bundles the Inter and Bricolage Grotesque fonts (SIL Open Font License); see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
