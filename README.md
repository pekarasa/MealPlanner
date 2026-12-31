# MealPlanner

MealPlanner is a web app (PWA) for planning meals. Dishes are organised in categories (e.g. potatoes, pasta, rice, cakes, other). Picked dishes are spread over a week of seven days, and the week is rendered as a compact image that can be shared via e-mail, Signal and other apps. Dish suggestions can also be exported and imported.

## Features

- **Start screen**
  - All meals as coloured cards; the colour is the colour of the meal's category
  - Swipe a meal to the right to pick it for the week (an accessible button does the same)
  - Search meals by title and ingredients
  - The red + button adds a meal; tapping a meal opens it for editing
- **Dish catalogue**
  - **Capture**: add menu suggestions with title (required), category (one or more), ingredients (optional), source/recipe reference (optional), variant notes (optional)
  - **Categorise**: assign one or more categories to each dish; categories are user-defined (create, rename, delete)
  - **Delete**: remove dishes from the catalogue in the dish form (with confirmation); deleting a category removes it from the dishes but keeps the dishes themselves
  - Default categories: Pasta, Kartoffeln, Reis, Sonstige, Kuchen und Wähen, pre-filled with the starter dishes
- **Week calendar**
  - The calendar icon opens the week: seven days starting today, with a random distribution of the picked meals
  - The random distribution puts one category colour on each day; consecutive days use different colours. Manual moves do not follow this rule
  - Move meals by dragging them or by tapping them; meals that are not planned go to the discard area
  - "Done" ends the planning and clears the week and the picked meals
- **Share as image**: the week is rendered as PNG and shared via the Web Share API (Mail, Signal, …)
- **Settings**
  - Categories: create, rename and delete
  - Import / export of dish suggestions as JSON
  - Appearance: light or dark theme, following the device by default, switchable manually
  - Language: German or English
- **Installable**: can be added to the home screen on Android and iPhone

## Export format

```json
{
  "version": 1,
  "categories": ["Potatoes", "Pasta", "Rice"],
  "dishes": [
    {
      "title": "Fischstäbchen",
      "categories": ["Potatoes"],
      "ingredients": ["Spinach", "Fish sticks", "Boiled potatoes", "Tartar sauce"],
      "source": null,
      "variant": null
    }
  ]
}
```

## Platforms

- **Android:** Installable PWA via Chrome
- **iPhone:** Installable PWA via Safari ("Add to Home Screen")
- **Development:** Windows or any OS with Node.js

No app store, no native build and no developer account are required.

## Technology

| Area | Technology |
| --- | --- |
| Language | TypeScript |
| UI | React |
| Build | Vite |
| PWA | vite-plugin-pwa (manifest + service worker) |
| Data storage | `localStorage` (JSON) |
| Plan as image | Canvas API |
| Sharing | Web Share API (files) |
| Drag & drop | `@dnd-kit/core` |
| Tests | Vitest, Testing Library |
| Hosting | GitHub Pages, deployed via GitHub Actions |

No database and no backend are needed: with roughly 50–100 dishes, the data fits easily into `localStorage`. All data stays on the device.

## Code quality

All code in this project must follow **Clean Code** principles:

- Meaningful, intention-revealing names for variables, functions, components and types
- Small functions that do one thing, with a single level of abstraction
- No duplicated logic (DRY); shared behaviour is extracted into reusable functions or hooks
- Comments only where the code cannot explain itself; no commented-out code
- Consistent formatting and style across the codebase
- Errors are handled explicitly and meaningfully, not silently ignored
- Code is covered by tests (Vitest, Testing Library) and kept easy to read, change and extend

## Roadmap

All planned phases are implemented. The development steps, open decisions and follow-ups are
tracked in [PLAN.md](PLAN.md).

## Getting started

Requirements: Node.js 24 (the dev container uses the same version).

```bash
git clone https://github.com/pekarasa/MealPlanner.git
cd MealPlanner
npm install
npm run dev
```

The app runs at http://localhost:5173.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run lint` | Run ESLint on the whole project |
| `npm run format` | Format the project with Prettier |
| `npm run test -- --run` | Run the unit and component tests once (Vitest) |
| `npm run test:coverage` | Run the tests with a coverage report |

### Tests

Domain logic is unit tested with Vitest. Components are tested with Testing Library and
describe what the user sees and does. Most tests use an in-memory fake instead of the
browser's local storage. Run all checks before pushing:

```bash
npm run lint && npm run test -- --run && npm run build
```

### Dev container

`.devcontainer/devcontainer.json` describes a generic dev container with Node 24. Personal
settings such as proxy, CA bundle and API keys are not part of the repository. They belong into
the untracked file `.devcontainer/devcontainer.local.json`: merge its `mounts`, `containerEnv`
and `remoteEnv` into your local `devcontainer.json` before building the container, and do not
commit that change.

### Deployment

The app is published to GitHub Pages at `https://pekarasa.github.io/MealPlanner/`.
The workflow in `.github/workflows/ci.yml` runs on every push and pull request
(lint, tests, build). A push to `main` builds the app with the GitHub Pages base path
and deploys it. The repository must have Pages set to "GitHub Actions" as its source.

To set that source from the command line (GitHub CLI, logged in with admin rights):

```bash
scripts/enable-pages.sh
```

### Installing the app on a phone

The app works offline after the first visit and can be installed like a native app.
No app store is needed.

- **Android:** Open the page in Chrome, open the menu (three dots) and choose
  "Install app" or "Add to Home screen".
- **iPhone:** Open the page in Safari, tap the share button and choose
  "Add to Home Screen".

## Languages

The language can be chosen under Settings. By default the app follows the language of the
device and falls back to English.

All texts live in one JSON file per language in [`src/i18n/locales`](src/i18n/locales).
`en.json` is the reference. To add a language:

1. Copy `en.json` to `<code>.json`, using the language code as file name (e.g. `fr.json`).
2. Set `meta.name` to the name of the language in that language (e.g. `Français`).
3. Translate the texts. Keep the placeholders in braces such as `{count}` or `{name}` unchanged.

The new file is picked up automatically and appears in the language selection. Texts that are
missing in a file are shown in English; a test reports missing or extra texts and placeholders.

## License

MIT, see [LICENSE](LICENSE).
