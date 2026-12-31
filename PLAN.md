# MealPlanner - Implementation Plan

This plan breaks the roadmap from [README.md](README.md) into small, self-contained steps.
Work can be stopped after any step and resumed at any time.

## How to continue

When asked "Lies den Plan und mach weiter" (read the plan and continue):

1. Read this file and [README.md](README.md) (features, technology, Clean Code rules).
2. Run `git --no-pager log --oneline -5` and `git --no-pager status` to verify the last finished step.
   - If git reports "dubious ownership", run every git command with `-c safe.directory="$PWD"`.
   - If there are uncommitted changes, they belong to the first open step: review, finish and commit them.
3. Pick the **first unchecked step** (`- [ ]`) below. Do exactly one step at a time.
4. Implement the step, including tests where the step mentions them.
5. Run the quality gate (from step 1.3 on): `npm run lint`, `npm run test -- --run`, `npm run build`.
   All must pass before committing.
6. Tick the checkbox of the step (`- [x]`) in this file.
7. Stage all changes (code + this file) and commit according to the commit rules below.
8. Continue with the next step, or stop if asked to.

## Commit rules

- One commit per step; the ticked checkbox in `PLAN.md` is part of that commit.
- Generate the message exclusively from the staged changes (`git --no-pager diff --staged`).
- Conventional Commits format: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `test:`, `style:`.
- First line: imperative mood, lowercase type, max 50-72 characters, no trailing period.
- Always add a body after a blank line with a `Reason:` explaining why the commit was made.

Example:

```
feat: add dish validation to catalogue

Reason: Dishes without a title must be rejected before they reach
storage, as the title is the only required field.
```

## General conventions

- Source code lives in `src/`, grouped by feature: `src/domain`, `src/storage`, `src/features/<feature>`, `src/shared`.
- Domain logic is pure TypeScript (no React) and unit-tested with Vitest.
- Components are tested with Testing Library (user-visible behaviour, not implementation details).
- Always use braces for control statements; ASCII only outside string literals.
- UI texts are available in German and English and can be switched in the settings. All texts
  live in `src/i18n/locales/<code>.json` (`en.json` is the reference) and are read through the
  `messages.ts` of each feature; new texts must always be added in both languages.

---

## Phase 1 - Foundation

### 1.1 Project scaffold
- [x] Initialise a Vite + React + TypeScript project in the repository root
  (`package.json`, `tsconfig*.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`).
  Add `.gitignore` (node_modules, dist, coverage, caches) and `.editorconfig`.
  Remove stale, untracked `node_modules` before `npm install`.
  Done when `npm run dev` and `npm run build` work.

### 1.2 Linting and formatting
- [x] Add ESLint (TypeScript + React hooks rules) and Prettier with npm scripts `lint` and `format`.
  Format the existing code. Done when `npm run lint` passes.

### 1.3 Test setup
- [x] Add Vitest, jsdom, Testing Library (`@testing-library/react`, `user-event`, `jest-dom`),
  a setup file and the scripts `test` and `test:coverage`. Add a smoke test rendering `App`.
  From now on the quality gate applies.

### 1.4 PWA basics
- [x] Add `vite-plugin-pwa` with manifest (name, short name, theme colour, display `standalone`),
  auto-updating service worker and app icons (192, 512, maskable, Apple touch icon).
  Done when the build output contains `manifest.webmanifest` and a service worker.

### 1.5 Domain types
- [x] Define domain types in `src/domain`: `DishId`, `Dish` (title, categoryIds, ingredients,
  source, variant), `Category` (id, name), `Catalogue` (categories, dishes), and an id generator.
  Default categories: Potatoes, Pasta, Rice.

### 1.6 Dish operations
- [x] Implement pure functions `addDish`, `updateDish`, `removeDish` with validation
  (title required and trimmed; ingredients normalised; empty optional fields become `null`).
  Return explicit results/errors instead of throwing for user errors. Unit tests.

### 1.7 Category operations
- [x] Implement pure functions `createCategory`, `renameCategory`, `deleteCategory`
  (names unique case-insensitively, not empty; deleting removes the category from all dishes
  but keeps the dishes). Unit tests.

### 1.8 Local storage repository
- [x] Implement a versioned `localStorage` repository (`loadCatalogue`, `saveCatalogue`)
  with a schema version, defaults on first start and explicit handling of corrupt or
  unavailable storage (reported to the caller, never silently ignored). Unit tests.

### 1.9 Catalogue state hook
- [x] Implement `useCatalogue` (reducer around the domain functions + persistence via the
  repository). Hook tests.

### 1.10 App shell and navigation
- [x] Create the app layout with a simple tab navigation (Dishes, Plan, Data) without a router
  library, mobile-first base styles (CSS modules or plain CSS) and an error banner component.

### 1.11 Dish list
- [x] Show all dishes grouped by category (dishes without category in "Uncategorised"),
  with an empty state. Component tests.

### 1.12 Dish form
- [x] Add a form to create and edit dishes (title, category multi-select, ingredients,
  source, variant) with validation messages. Component tests.

### 1.13 Delete dish
- [x] Delete a dish after a confirmation dialog. Component tests.

### 1.14 Category management
- [x] UI to create, rename and delete categories (delete with confirmation, hint that dishes
  are kept). Component tests.

## Phase 2 - Import / export

### 2.1 Export serializer
- [x] Pure function converting the catalogue into the JSON export format (version 1,
  category names instead of ids) as described in the README. Unit tests.

### 2.2 Import parser
- [x] Pure function validating and parsing export JSON (version check, required fields,
  type checks) with clear error messages. Unit tests incl. invalid input.

### 2.3 Import merge
- [x] Merge imported data into the existing catalogue (create missing categories, skip
  duplicates by title case-insensitively) and return a summary (added / skipped). Unit tests.

### 2.4 Import / export UI
- [x] "Data" tab: export as downloadable `.json` file, import via file picker, show the
  summary or errors. Optional button to load the README example data. Component tests.

## Phase 3 - Planning workflow

> Superseded by Phase 9 (week calendar). The wizard UI, leftovers and day reordering are replaced
> and removed in step 9.9. The steps stay here as history.

### 3.1 Plan domain model
- [x] Types for `PlanningSession` (selected suggestions, phase), `Plan` (start date, days),
  `PlanDay` (date, up to two entries) and `PlanEntry` (dish or leftover referencing a dish).
  Unit tests for invariants (max two entries per day).

### 3.2 Plan storage
- [x] Persist the current planning session/plan in `localStorage` (versioned, like 1.8)
  and a `usePlanning` hook. Tests.

### 3.3 Phase 1 logic - pick suggestions
- [x] Pure functions to select/deselect dishes as suggestions, grouped per category. Unit tests.

### 3.4 Phase 1 UI
- [x] Per category a list of dishes to pick suggestions from; counter of picked dishes.
  Component tests.

### 3.5 Phase 2 logic - assign to days
- [x] Choose start date, add/remove days (flexible period), assign suggestions to a day
  (one or two dishes), unassign. Weekday names derived from dates. Unit tests.

### 3.6 Phase 2 UI
- [x] Day list with assignment via tap (select suggestion, then day) as accessible baseline.
  Component tests.

### 3.7 Drag and drop assignment
- [x] Add `@dnd-kit/core` drag and drop from suggestions to days (touch + pointer sensors),
  keeping the tap-based assignment. Tests for the drop handler logic.

### 3.8 Leftovers
- [x] Add "Rest" entries on later days referencing a dish of an earlier day; logic + UI.
  Unit and component tests.

### 3.9 Phase 3 - discard remaining suggestions
- [x] Show unassigned suggestions and discard them (all or individually). Tests.

### 3.10 Phase 4 logic - swap and reorder days
- [x] Pure functions to swap two days' entries and move a day's entries to another position
  while dates stay in order. Unit tests.

### 3.11 Phase 4 UI
- [x] Reorder days via drag and drop (`@dnd-kit/sortable`) and swap via buttons. Tests.

### 3.12 Wizard navigation
- [x] Step indicator and back/next navigation across the four phases, start new plan
  (with confirmation if a plan exists). Component tests.

### 3.13 Compact overview
- [x] Read-only compact overview of the finished plan (weekday, date, dishes, leftovers).
  Component tests.

## Phase 4 - Plan image and sharing

> Steps 4.1 to 4.3 are reused in Phase 9 (share button on the week screen). The plan model they
> consume is adapted in step 9.8.

### 4.1 Image layout
- [x] Pure function computing the image layout (lines, text positions, sizes) from a plan,
  including text wrapping via an injected text-measure function. Unit tests.

### 4.2 Canvas rendering
- [x] Draw the layout onto a canvas and export it as PNG blob (`canvas.toBlob`) with
  high-DPI support; preview in the overview. Tests with a mocked canvas.

### 4.3 Sharing
- [x] Share the PNG via the Web Share API (`navigator.canShare({ files })`), fallback to
  download; handle user cancellation and errors explicitly. Tests with mocked `navigator`.

## Phase 5 - Deployment

### 5.1 GitHub Pages configuration
- [x] Set the Vite `base` path for GitHub Pages and verify PWA scope/start URL with it.

### 5.2 GitHub Actions workflow
- [x] Workflow running lint, tests and build on push/PR and deploying `dist` to GitHub Pages
  on `main`.

### 5.3 README update
- [x] Update "Getting started" (scripts, tests, deployment, installing the PWA on Android/iPhone).

## Phase 6 - Polish

### 6.1 Search
- [x] Search dishes by title and ingredients in the catalogue and in planning phase 1. Tests.

### 6.2 Dark mode
- [x] Dark mode following `prefers-color-scheme` with a manual toggle (persisted). Tests.

### 6.3 Accessibility review
- [x] Check labels, focus handling, keyboard use and contrast; fix findings.

### 6.4 Test coverage review
- [x] Run `npm run test:coverage`, close relevant gaps, remove dead code.

## Phase 7 - Open decisions and follow-ups

Each step is a question from the review. First decide the open point with the user, then implement
the chosen option as its own commit. Steps marked `[x]` are already resolved.

### 7.1 GitHub Pages source
- [x] Set the GitHub Pages source to "GitHub Actions" (done by the user; `scripts/enable-pages.sh`
  prepared). Also CI checkout works with the SHA-256 object format of the repository.

### 7.2 App icons
- [x] Decide: final icon artwork from the user, or design icons here. Replace the placeholder icons
  (192, 512, maskable, Apple touch icon) and check the manifest again.
  Decided: design icons here; the artwork is `public/favicon-week-plates.svg` (week plates on green).
  The PNG icons are generated from it, the maskable icon keeps the content inside the safe zone.

### 7.3 Dependency audit warnings
- [x] Superseded by 12.7. Originally: decide how to fix the 4 moderate `npm audit` findings in the build tooling
  (`vite-plugin-pwa` -> `workbox-build` -> `glob`/`minimatch`). `npm audit fix --force` would
  downgrade `vite-plugin-pwa` to 1.1.0. Then update or accept, and document the decision.

### 7.4 Reset for corrupt stored data
- [ ] Decide: add a "reset data" action for corrupt or unsupported stored data, optionally with
  a backup export first. Currently corrupt data blocks all changes and cannot be recovered in
  the app. Implement the chosen option with tests.

### 7.5 Deleting dishes referenced by the plan
- [x] Decide: when a dish is deleted from the catalogue, remove it from suggestions, the plan
  and leftovers automatically, or keep the "This dish no longer exists." message. Implement the
  chosen behaviour with tests.
  Decided: remove the dish automatically from suggestions, the plan and leftovers.

### 7.6 Deleting dishes from the list
- [ ] Decide: allow deleting a dish directly from the start screen (e.g. by swiping left), in
  addition to the dish form. Implement with confirmation and component tests if wanted.

### 7.7 Import rules
- [ ] Decide: which import fields are required (currently title, categories, ingredients; source
  and variant optional), and whether duplicates are skipped (current) or updated. Adjust parser
  and merge with tests if the answer differs.

### 7.8 Tab layout
- [x] Obsolete: the tabs were replaced by the start screen and the settings screen (8.5).
  Categories live in the settings screen.

### 7.9 Real device checks
- [ ] Test drag and drop, touch sensors and the share/download fallback on a real Android and
  iPhone device (installed PWA). Record findings and fix them in follow-up steps.

### 7.10 Image content
- [x] Decide: add the date or date range to the shared image (currently only the title
  "Meal plan" and the day lines). Implement the chosen content with tests.
  Decided: each day heading shows the full date; implemented in Phase 11.

### 7.11 Coverage threshold in CI
- [ ] Decide: let CI fail when coverage drops below a threshold (e.g. 90 %). If yes, configure
  `test:coverage` thresholds in `vite.config.ts` and check the workflow.

### 7.12 Formatting of devcontainer.json
- [x] Decide: keep Prettier's 2-space indentation in `.devcontainer/devcontainer.json` (current)
  or restore the original 4-space indentation and exclude that file from Prettier.
  Decided: keep 2 spaces, formatted by Prettier.

### 7.13 Line endings
- [ ] Decide: one line-ending convention for the project. `README.md` is LF now; only `LICENSE`
  still uses CRLF, while `.editorconfig` requires LF. Convert `LICENSE` to LF or keep CRLF as the
  documented exception.

### 7.14 Undo for the plan
- [ ] Decide: is an undo for destructive week actions wanted (moving a meal to the discard area,
  "Done")? If yes, design a small history for the week state and implement it with tests.

### 7.15 Outer repository
- [ ] Decide how `/workspaces/opencode` should treat the untracked `src/` folder that contains
  the MealPlanner repository: ignore it in the outer repo, add it as a submodule, or move it.
  Apply the chosen option and document it.

## Phase 8 - Start screen

The start screen replaces the tab navigation (decided with the user). It shows all meals as
coloured cards (colour = category, assigned automatically, iOS-like look), sorted by category and
then alphabetically. Swiping a meal to the right picks it as a suggestion for the planning wizard;
it disappears from the list and a counter appears on the calendar icon. The red + button opens the
dish form on its own screen. Further screens are designed later with the user.

### 8.1 Category colours
- [x] Pure function assigning each category an automatic colour from an iOS-like palette
  (by category position, cycling; neutral colour for uncategorised dishes; the first category of a
  dish in catalogue order decides). Unit tests.

### 8.2 Meal order
- [x] Pure function listing the meals for the start screen: picked dishes excluded, sorted first by
  category (catalogue order, uncategorised last), then alphabetically by title. Unit tests.

### 8.3 Meal list
- [x] Meal cards with title and variant in the category colour, scrollable list and empty state.
  Component tests.

### 8.4 Swipe to pick
- [x] Swipe a meal card to the right to pick it as a suggestion of the planning wizard (pointer
  events, threshold, snap back below it) with an accessible button as alternative. Tests.

### 8.5 Start screen navigation
- [x] Replace the tabs by screens: start screen with calendar icon and picked counter (opens the
  planning wizard) and red + button (opens the dish form). Tapping a meal opens it for editing.
  Categories, import/export and theme move to an interim settings screen until it is designed.
  Remove the unused tab and dish list code. Update the App and accessibility tests.

## Phase 9 - Week calendar

The planning wizard of Phase 3 is replaced by a week calendar. The calendar icon on the start screen
opens it. The week consists of seven days starting today (today is labelled "Today" / "Heute"
depending on the language setting, other days show a two-letter weekday abbreviation). All picked suggestions are distributed
randomly over the days when the week is created. Each menu is placed on exactly one day or in the
"Discard" area ("Verwerfen"). Menus in the discard area are not planned and can be dragged back onto
a day. Leftovers are no longer planned.

Rules:
- Random start distribution: all days of the week must be filled as evenly as possible; on each day
  all menus share one category colour; consecutive days use different colours. If this cannot be
  met (e.g. all menus of one category), the distribution with the fewest violations is used.
- The colour rule applies only to the start distribution, not to manual moves.
- A menu is never on two days at once.
- The share button creates a PNG of the week and shares it (Phase 4 logic).

Also decided: the week's menus are stored in the week plan. Discarded menus stay picked until the
user taps "Done" / "Fertig" to start a new planning.

### 9.1 Week domain model
- [x] Types for `WeekPlan` (start date, seven `WeekDay` entries with the day's dish ids) and the
  discard area (`discarded` dish ids). Invariant: each dish appears at most once across days and
  discard area. Pure functions and unit tests. Leftovers and the old `PlanEntry` kind are removed
  from this model.

### 9.2 Random start distribution
- [x] Pure function creating a week from the picked dish ids and the category colour of each dish,
  with an injected random source for deterministic tests. Applies the colour rules above; falls back
  to the minimum-violation distribution when the rules cannot be met. Unit tests incl. the case of
  only one category.

### 9.3 Move operations
- [x] Pure functions `moveDish(week, dishId, target)` where target is a day index or the discard
  area. Moving within the week and back from the discard area works; no colour rules apply.
  Unit tests.

### 9.4 Week storage
- [x] Persist the `WeekPlan` in `localStorage` with a new schema version and a `useWeekPlan` hook.
  The old planning storage (Phase 3.2) is not migrated; old data is dropped and the user starts with
  a fresh week. Tests.

### 9.5 Week screen (display)
- [x] Week screen with seven day rows and the discard area: first row "Today" / "Heute", others as
  two-letter weekday abbreviation. Chips in the category colour, the day row shows its colour as
  background tint, the discard area lists its menus. Mobile-first, portrait layout. Component tests.
- [x] Action bar at the bottom of the week screen with "Back" / "Zurück", "Done" / "Fertig" and
  "Share" / "Teilen". (The "Share" button is added in 9.8.) "Back" returns to the start screen to pick more menus; the week stays stored.
  "Done" starts a new planning: after a confirmation dialog the week and the picked menus are
  cleared and the user returns to the start screen. Share is described in 9.8. Component tests.
- [x] Calendar icon on the start screen opens the week screen (replaces the wizard entry).

### 9.6 Drag and drop
- [x] Drag a chip from a day or the discard area onto another day or the discard area with
  `@dnd-kit/core` (touch and pointer sensors). Drop handler uses `moveDish`. Tests for the drop
  handler logic and the component.

### 9.7 Tap alternative
- [x] Accessible alternative to dragging: tapping a chip opens a small dialog to choose the target
  day or the discard area (labels in German and English). Component tests.

### 9.8 Share button
- [x] "Share" button in the action bar creates the PNG of the week and shares it through the Phase 4
  logic. The image text follows the current language setting. Adapt the image layout (4.1) and renderer (4.2) to `WeekPlan` (no leftovers, discard area
  not shown). Tests with mocked canvas and `navigator`.

### 9.9 Remove the old wizard
- [x] Remove the Phase 3 wizard UI, the leftover and day swap/reorder code, the old plan storage and
  the Plan tab remnants. Update the App and accessibility tests and the README.

## Phase 10 - Open questions from Phase 9

Questions that came up while implementing Phase 9 are collected here. Each step is decided with the
user first, then implemented as its own commit. Steps marked `[x]` are already resolved.

### 10.1 Week rollover
- [ ] Decide: the week keeps its start date until it is finished ("Done"), so "Today" stays on the
  day it was created. Should the week move to the current day automatically when the app is opened
  on a later day (e.g. drop past days and fill up from the discard area)?

### 10.2 Meals picked after the week was created
- [ ] Decide: meals picked on the start screen after the week was created are added to the discard
  area (current behaviour). Should they instead be distributed over the days, or stay in the discard
  area until dragged onto a day?

### 10.3 Search for meals
- [x] Decide: the search (6.1) was only part of the removed wizard. `searchDishes` stays in the
  domain without a user interface. Should search (title and ingredients) return to the start screen
  for picking meals, or should the function be removed?
  Decided: search returns to the start screen above the meal list (title and ingredients, live
  filter, empty result message).

## Phase 11 - Detailed share image

The shared week image (9.8) is redesigned (decided with the user, based on a sketch):

- Title at the top: "Menüplan" / "Meal plan" depending on the language setting.
- Days without menus are left out completely (no heading, no "empty day" line).
- Each remaining day has a heading with the full date in the current language, e.g.
  "Donnerstag, 31. Dezember" / "Thursday, 31 December". There is no "Today" / "Heute" label in the
  image.
- Below the heading each menu of the day is drawn as its own card (rounded rectangle, indented),
  in the order of the week.
- Card content, top to bottom:
  - Title in bold.
  - Source (if present) in italics in brackets, e.g. "(Das grosse Buch, Seite 122)".
  - All ingredients (if present), one per line with a dash "-" as bullet.
  - Variant (if present) as its own line with an arrow bullet, e.g. "> Variante: Pastinakenmarroni"
    / "> Variant: ...".
- Long texts wrap inside the card; wrapped lines of a bullet line keep the bullet indentation.
- The discard area is not shown (unchanged).

This also resolves 7.10 (date on the image).

### 11.1 Image content model
- [x] Replace the plain `PlanImageDay` items with a structured model: day heading plus menus
  (title, source, ingredients, variant; empty optional fields omitted). `weekImageDays` skips days
  without menus, keeps the menu order of the week and builds the heading as full date in the
  current language (new texts in both languages, incl. the "Variant" label). Remove the unused
  "empty day" image text if nothing else uses it. Unit tests.

### 11.2 Card layout
- [x] Adapt `layoutPlanImage` (4.1) to the new model: title, day headings and per menu a card box
  (position, size, corner radius) containing the text lines with font style (bold, regular,
  italic), bullets ("-" for ingredients, ">" for the variant) and hanging indentation for wrapped
  lines. Wrapping uses the injected text-measure function. Image height grows with the content.
  Unit tests (card sizes, wrapping, missing optional fields, no empty days).

### 11.3 Card rendering
- [x] Adapt the renderer (4.2) to draw the card boxes (rounded border), bullets and the italic font
  in addition to bold and regular text; keep high-DPI support and PNG export. The share logic (4.3)
  stays unchanged. Tests with a mocked canvas and an updated share button test.

## Phase 12 - Review of code, documents, security and dependencies

Findings of the review on 2026-12-30. Quality gate was green (lint, 380 tests, build; coverage
96 % statements, 89 % branches). Steps marked "Decide" are clarified with the user first, the
others can be implemented directly. Each step is its own commit.

### 12.1 Unused dependency
- [x] Remove `@dnd-kit/sortable` from `package.json` (no import left since the wizard was removed
  in 9.9). Run `npm install` and the quality gate.

### 12.2 Unused search code
- [x] Decide together with 10.3: `src/shared/components/SearchField.tsx` (+ CSS module) is not
  used anywhere (0 % coverage) and `searchDishes` is only used by its tests. Either bring search
  back to the start screen or remove both (incl. `search.test.ts`).
  Decided: bring search back to the start screen (see 10.3).

### 12.3 Example data vs. starter categories
- [x] Decide: the example document (`exampleDocument.ts`, README "Example data" and "Export
  format") uses the English categories Potatoes, Pasta, Rice, while the starter catalogue uses
  Pasta, Kartoffeln, Reis, Sonstige, Kuchen und Waehen. Loading the example creates a second
  potato category ("Potatoes" next to "Kartoffeln"). Align the example with the starter categories,
  or remove the "load example" button since starter dishes exist anyway.
  Decided: remove the "load example" button, `exampleDocument.ts` and the README "Example data"
  section.

### 12.4 README update
- [x] Bring `README.md` in line with the current app:
  - "Features (planned)": the features are implemented; drop "(planned)".
  - Describe the settings screen (categories, import/export, theme, language) and dark mode.
  - Week calendar: the colour rule applies only to the random start distribution.
  - Search is listed in the roadmap (step 6) but has no user interface (see 12.2).
  - Roadmap: mark phases as done or replace it by a link to `PLAN.md`.
  - Technology: drop "alternative: `html-to-image`" (Canvas API is used).
  - Export format: no longer a draft.
  - Also update the outdated `description` in `package.json` ("assigned to weekdays in several
    guided steps").

### 12.5 PLAN cleanup
- [x] Update outdated parts of this file:
  - General conventions: texts no longer live in per-feature message files with both languages,
    but in `src/i18n/locales/<code>.json` (`en.json` is the reference).
  - 7.6 refers to the removed dish list; rephrase for the start screen (e.g. delete by swipe left).
  - 7.8 (tab layout) is obsolete since 8.5 replaced the tabs; close it.
  - 7.13: `README.md` is LF now; only `LICENSE` still uses CRLF.
  - 7.14 lists removed wizard actions; rephrase for the week (moves, "Done").
  - 7.3 is replaced by 12.7.

### 12.6 Dependency updates
- [x] Minor update: `typescript-eslint` 8.77 -> 8.79 (`npm update`).
- [x] Decide which major updates to take (each as its own commit with the quality gate):
  - Test tooling: `vitest` and `@vitest/coverage-v8` 4 -> 5, `@testing-library/jest-dom` 6 -> 8
    (requires Vitest 5), `jsdom` 27 -> 31 (needs Node 24.15+). Done.
  - Lint tooling: `eslint` and `@eslint/js` 9 -> 10, `eslint-plugin-react-refresh` 0.4 -> 0.5,
    `globals` 16 -> 17. Done.
  - `typescript` 5.9 -> 6.0. Version 7 is not possible yet: `typescript-eslint` supports
    `<6.1.0` only. Done (6.0.3).
  - `@types/node` stays on 24 to match Node 24 (latest is 26).
  - `@dnd-kit/core` 6.3.1 is current but has had no release since 2024; keep it for now.

### 12.7 npm audit findings
- [x] Decide (replaces 7.3): the 4 moderate findings (`glob` / `minimatch` via `workbox-build` of
  `vite-plugin-pwa` 2.0.0) only affect the build, not the shipped app. Options: accept and document;
  or add an npm `overrides` entry forcing `glob` >= 13.0.8 for `workbox-build` and verify that the
  service worker is still generated. `npm audit fix --force` (downgrade to 1.1.0) is not
  recommended.
  Decided: accept and document. The findings are in the build tooling (`glob` and `minimatch` read
  file paths during the build; the app runs in the browser and does not use them). Re-check with
  `npm audit` after each update of `vite-plugin-pwa`; no `overrides` entry and no downgrade.

### 12.8 GitHub Actions versions
- [x] Update the actions in `.github/workflows/ci.yml`: `actions/setup-node` v4 -> v7,
  `actions/upload-pages-artifact` v3 -> v5, `actions/deploy-pages` v4 -> v5 (old versions run on
  the deprecated Node 20 runtime). Decide whether to pin the actions to commit SHAs.
  Optional simplification: the deploy job repeats checkout, install and build; it could reuse the
  build output of the quality job, and its `COMMIT` fallback to `pull_request.head.sha` is never
  used there.
  Decided: the actions stay on version tags (no SHA pinning). The quality job uploads the Pages
  artifact on `main`; the deploy job only deploys it.

### 12.9 Dev container in the public repository
- [x] Decide: `.devcontainer/devcontainer.json` contains personal settings (proxy at
  `host.docker.internal:9000`, CA bundle mount via `DEV_CA_BUNDLE`, `SYNAPSE_API_KEY` and
  `OPENCODE_SERVER_PASSWORD` passed through, `workspaceFolder` `/workspaces/MealPlanner`). No
  secret values are committed, but the setup leaks internal details and fails for other
  contributors without `DEV_CA_BUNDLE`. Options: keep; or keep a generic container in the repo and
  move the personal parts into an untracked local file. Combine with 7.12.
  Decided: the repository keeps a generic dev container (workspace folder from the local folder
  name); proxy, CA bundle and API key settings go into the untracked
  `.devcontainer/devcontainer.local.json`, documented in the README. Note: VS Code cannot merge
  the two files automatically, so they are merged by hand.

### 12.10 Content Security Policy
- [x] Decide: add a CSP `<meta>` tag in `index.html` as hardening (GitHub Pages cannot set
  headers), e.g. `default-src 'self'; img-src 'self' blob: data:; style-src 'self'`. Verify that
  the service worker, the share image (blob URLs) and the dev server still work.
  Decided and done: the tag is in `index.html`. Vite injects inline `<style>` elements during
  development, which this policy blocks, so `vite.config.ts` removes the tag in dev mode only.
  Checked in Chromium: service worker active, blob images load, inline styles from React work,
  injected scripts and foreign images are blocked. Note: the browser's `/favicon.ico` request
  returns 404 (no favicon in the project), unrelated to the policy.
