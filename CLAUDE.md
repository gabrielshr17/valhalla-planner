# Valhalla Planner — CLAUDE.md

## Project overview

Single-page task-calendar app with a Norse/Viking theme. Ships as two artifacts:
- **`index.html`** — fully self-contained standalone demo (CDN React + Babel, no build step)
- **`src/`** — TypeScript source tree for testing and Vite-powered development

## Structure

```
src/
  types.ts          Task interface, Priority type
  constants.ts      PRIORITY_COLOR / PRIORITY_LABEL / PRIORITY_CSS / WEEKDAYS
  utils.ts          Pure date/filter helpers (genId, todayISO, daysInMonth …)
  storage.ts        localStorage read/write with fallback
  App.tsx           Root component — all state and handlers live here
  main.tsx          Vite entry point
  components/
    Header.tsx        Month nav + action buttons
    CalendarGrid.tsx  42-slot grid (6×7) with Monday-first week
    DayCell.tsx       Single day square with chips + overflow count
    TaskChip.tsx      Priority-colored pill inside a day cell
    TaskModal.tsx     Create/edit form (title, desc, date, priority)
    DaySummaryModal.tsx  Day detail overlay with CRUD actions
    SagaPanel.tsx     Today's task summary sidebar
  test/
    setup.ts          Imports @testing-library/jest-dom
    utils.test.ts     Unit tests for all helper functions
    storage.test.ts   localStorage read/write + error paths
    App.integration.test.tsx  End-to-end CRUD and navigation flows
    components/
      TaskChip.test.tsx
      DayCell.test.tsx
      CalendarGrid.test.tsx
      TaskModal.test.tsx
      DaySummaryModal.test.tsx
      SagaPanel.test.tsx
      Header.test.tsx
```

## Running tests

```bash
npm test            # single run (CI)
npm run test:watch  # watch mode (development)
npm run test:ui     # Vitest browser UI
npm run coverage    # coverage report
```

HTML report is written to `test-reports/index.html` after `npm test` or `npm run test:ui`.
Preview with: `npx vite preview --outDir test-reports`

## Key conventions

- Week starts on **Monday** (European/Norse convention). `firstWeekday()` maps Sunday (0) to index 6.
- Tasks are stored under localStorage key `valhalla-v1` as a JSON array.
- Priority labels in UI: High → **Berserker**, Medium → **Shieldwall**, Low → **Scout**.
- All component test ids use `data-testid`; integration tests rely on these exclusively.
- Date inputs in tests: use `user.clear()` + `user.type()` — jsdom treats date inputs as text.
- Never mock `globalThis.Date` with `vi.spyOn`; use `vi.useFakeTimers()` + `vi.setSystemTime()` instead.
