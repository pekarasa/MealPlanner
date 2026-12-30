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
- UI texts in English (as the README); keep them in one place per feature so they are easy to translate later.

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
- [ ] Decide: final icon artwork from the user, or design icons here. Replace the placeholder icons
  (192, 512, maskable, Apple touch icon) and check the manifest again.

### 7.3 Dependency audit warnings
- [ ] Decide: fix the 4 moderate `npm audit` findings in the build tooling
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
- [ ] Decide: allow deleting a dish directly from the dish list (in addition to the edit form).
  Implement with confirmation and component tests if wanted.

### 7.7 Import rules
- [ ] Decide: which import fields are required (currently title, categories, ingredients; source
  and variant optional), and whether duplicates are skipped (current) or updated. Adjust parser
  and merge with tests if the answer differs.

### 7.8 Tab layout
- [ ] Decide: keep categories in the Dishes tab and the planning wizard in the Plan tab, or
  change the layout (e.g. own Categories tab). Implement the chosen layout with tests.

### 7.9 Real device checks
- [ ] Test drag and drop, touch sensors and the share/download fallback on a real Android and
  iPhone device (installed PWA). Record findings and fix them in follow-up steps.

### 7.10 Image content
- [ ] Decide: add the date or date range to the shared image (currently only the title
  "Meal plan" and the day lines). Implement the chosen content with tests.

### 7.11 Coverage threshold in CI
- [ ] Decide: let CI fail when coverage drops below a threshold (e.g. 90 %). If yes, configure
  `test:coverage` thresholds in `vite.config.ts` and check the workflow.

### 7.12 Formatting of devcontainer.json
- [ ] Decide: keep Prettier's 2-space indentation in `.devcontainer/devcontainer.json` (current)
  or restore the original 4-space indentation and exclude that file from Prettier.

### 7.13 Line endings
- [ ] Decide: one line-ending convention for the project. `README.md` uses CRLF, while
  `.editorconfig` requires LF. Align the files and `.editorconfig` accordingly.

### 7.14 Undo for the plan
- [ ] Decide: is an undo for destructive plan actions wanted (remove day, unassign, discard
  suggestions, start new plan)? If yes, design a small history for the planning state and
  implement it with tests.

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
- [ ] Meal cards with title and variant in the category colour, scrollable list and empty state.
  Component tests.

### 8.4 Swipe to pick
- [ ] Swipe a meal card to the right to pick it as a suggestion of the planning wizard (pointer
  events, threshold, snap back below it) with an accessible button as alternative. Tests.

### 8.5 Start screen navigation
- [ ] Replace the tabs by screens: start screen with calendar icon and picked counter (opens the
  planning wizard) and red + button (opens the dish form). Tapping a meal opens it for editing.
  Categories, import/export and theme move to an interim settings screen until it is designed.
  Remove the unused tab and dish list code. Update the App and accessibility tests.
