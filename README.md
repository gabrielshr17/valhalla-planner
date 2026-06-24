# ⚔ Valhalla Planner

A Viking-themed single-page task-calendar built with React 18 + TypeScript. Manage your raids (tasks) on a month grid, review today's saga, and conquer your schedule.

## Features

- **Month calendar grid** — 6×7 slot grid, Monday-first, shows task chips per day
- **Full CRUD** — create, view, edit, and delete tasks from any day cell
- **Priority system** — Berserker (High / red), Shieldwall (Medium / amber), Scout (Low / green)
- **The Saga panel** — today's tasks grouped by priority, live pending count
- **Month navigation** — prev / next / jump to today (⚓ Midgard)
- **localStorage persistence** — tasks survive page refreshes
- **Notifications API** — optional browser alert on load if today has pending tasks

---

## Quick start — standalone (no install needed)

Open `index.html` directly in any modern browser. No server required; React and Babel are loaded via CDN.

---

## Development setup

```bash
npm install
npm run dev       # Vite dev server at http://localhost:5173
npm run build     # Production build → dist/
```

---

## Unit tests

The test suite uses **Vitest** + **React Testing Library** and covers 119 cases across 10 files.

### Run tests

| Command | Description |
|---|---|
| `npm test` | Single run — use in CI |
| `npm run test:watch` | Watch mode — reruns on file save |
| `npm run test:ui` | Vitest browser UI with interactive results |
| `npm run coverage` | Coverage report in terminal |

### HTML report

After `npm test` or `npm run test:ui`, an HTML report is generated at:

```
test-reports/index.html
```

To view it in a browser:

```bash
npx vite preview --outDir test-reports
```

---

## What each test validates

### `src/test/utils.test.ts` — Pure utility functions

| Test | Validates |
|---|---|
| `genId` — returns non-empty string | ID generator always produces a truthy string |
| `genId` — unique on successive calls | 50 consecutive IDs are all different |
| `genId` — fallback without randomUUID | When `crypto.randomUUID` is unavailable, falls back to `Date.now` |
| `todayISO` — YYYY-MM-DD format | Output matches the ISO-8601 date format regex |
| `todayISO` — matches current date parts | Year, month, and day match `new Date()` |
| `todayISO` — leading zeros | Single-digit months/days are padded (e.g. `2026-01-05`) |
| `daysInMonth` — January | 31 days |
| `daysInMonth` — February non-leap | 28 days |
| `daysInMonth` — February leap year | 29 days (2024) |
| `daysInMonth` — April | 30 days |
| `daysInMonth` — December | 31 days |
| `firstWeekday` — Monday = 0 | June 2026 starts on Monday → index 0 |
| `firstWeekday` — Sunday = 6 | March 2026 starts on Sunday → index 6 |
| `firstWeekday` — always 0–6 | All 12 months of 2026 produce values in range |
| `fmtMonthYear` — non-empty | Always returns a string |
| `fmtMonthYear` — contains year | String includes "2026" |
| `fmtMonthYear` — differs per month | January and June produce different strings |
| `fmtFull` — non-empty | Always returns a string |
| `fmtFull` — contains year | Full date string includes the year |
| `fmtFull` — differs per date | Different dates produce different strings |
| `tasksOn` — filters by date | Returns only tasks matching the given date |
| `tasksOn` — empty when no match | Returns `[]` for a date with no tasks |
| `tasksOn` — no mutation | Original array is not modified |
| `tasksOn` — single result | Returns the one matching task |

### `src/test/storage.test.ts` — localStorage helpers

| Test | Validates |
|---|---|
| `loadTasks` — empty storage | Returns `[]` when nothing is stored |
| `loadTasks` — reads stored tasks | Returns the correct array from localStorage |
| `loadTasks` — invalid JSON | Returns `[]` instead of throwing on corrupted data |
| `loadTasks` — read error | Returns `[]` when `getItem` throws (e.g. quota) |
| `saveTasks` — round-trip | Saved tasks can be read back with `loadTasks` |
| `saveTasks` — overwrites | Second save replaces the first list entirely |
| `saveTasks` — empty array | Storing `[]` works without error |
| `saveTasks` — write error | Does not throw when `setItem` fails |

### `src/test/components/TaskChip.test.tsx`

| Test | Validates |
|---|---|
| renders the task title | Task name appears inside the chip |
| renders the priority dot | The colored dot element is present |
| High priority color | Dot background is `#c0392b` (blood red) |
| Medium priority color | Dot background is `#d68910` (amber) |
| Low priority color | Dot background is `#1e8449` (forest green) |
| completed → done-chip class | Chip fades when task is done |
| pending → no done-chip | No fade class on an active task |
| completed → done-text class | Title gets strikethrough class |

### `src/test/components/DayCell.test.tsx`

| Test | Validates |
|---|---|
| renders day number | The numeral appears in the cell |
| TODAY badge on isToday | "TODAY" badge is visible for current day |
| no badge when not today | Badge absent for other days |
| is-today CSS class | Current day cell has the gold-border class |
| outside-month class | Cells outside the current month are styled differently |
| onClick fires with dateStr | Clicking the cell calls the handler with the ISO date |
| up to 3 chips | Shows at most 3 chips; no overflow element |
| overflow count | "+N more" label appears when there are more than 3 tasks |
| no chips when empty | Nothing rendered when no tasks |

### `src/test/components/CalendarGrid.test.tsx`

| Test | Validates |
|---|---|
| 7 weekday headers | Mon through Sun headers all present |
| exactly 42 day cells | Grid always has 6 complete rows |
| TODAY badge in grid | Correct cell is marked when today is in the month |
| no badge for out-of-month today | Badge absent when today is in a different month |
| chip in correct cell | Task chip appears inside the matching date cell |
| onClick propagates date | Click on a specific cell fires handler with correct ISO date |
| trailing cells from next month | Overflow cells reference the next month's dates |

### `src/test/components/TaskModal.test.tsx`

| Test | Validates |
|---|---|
| heading in create mode | "Chronicle a Raid" heading present |
| submit label create | Button says "Forge the Chronicle" |
| defaultDate pre-filled | Date field initializes to the passed date |
| empty title → error | Validation message appears; `onSave` not called |
| valid form → onSave | `onSave` is called once with correct data object |
| priority included in save | Selected priority (e.g. Low) is passed to `onSave` |
| Retreat cancels | `onCancel` fires; `onSave` is not called |
| ✕ button cancels | Closing via ✕ calls `onCancel` |
| heading in edit mode | "Edit Chronicle" heading present |
| pre-fills title | Existing task title is in the input |
| pre-fills description | Existing task description in textarea |
| pre-fills date | Existing task date in date input |
| submit label edit | Button says "Update Chronicle" |
| saves updated title | Edited title is passed to `onSave` |

### `src/test/components/DaySummaryModal.test.tsx`

| Test | Validates |
|---|---|
| "Day's Raids" heading | Modal header is always present |
| empty state | Empty-state element appears when no tasks on that day |
| task list | All tasks for the day are rendered |
| toggle checkbox | Checking a task calls `onToggle` with its id |
| edit button | Clicking ✏ calls `onEdit` with the full task object |
| delete + confirm | After `window.confirm` returns true, `onDelete` is called |
| delete + cancel | If the user cancels, `onDelete` is NOT called |
| "New Raid on This Day" | Button calls `onAdd` with the day's date |
| close button | Clicking Close calls `onClose` |
| pending/done count | Modal shows correct unfinished and Battles Won counts |

### `src/test/components/SagaPanel.test.tsx`

| Test | Validates |
|---|---|
| "The Saga" heading | Panel title is always present |
| empty message | Ravens message shown when no tasks today |
| no empty message with tasks | Empty message absent when tasks exist |
| today's task titles | Task names visible in the panel |
| ignores other-day tasks | Tasks from different dates do not appear |
| pending count | Correct number of incomplete tasks shown |
| all-done message | "All raids complete! Skál!" when everything is checked |
| toggle fires with id | Checking a saga task calls `onToggle` |
| notification button fires | Clicking the bell calls `onRequestNotif` |
| "Battle alerts active" | When `notifGranted=true` the label updates |
| "Enable battle alerts" | When `notifGranted=false` default label |
| collapsed class | Panel gets `collapsed` CSS class when prop is true |
| priority grouping | High/Medium/Low sections appear only for present priorities |

### `src/test/components/Header.test.tsx`

| Test | Validates |
|---|---|
| app title | "Valhalla Planner" visible |
| month/year display | Matches `fmtMonthYear(year, month)` output |
| prev-month button | Calls `onPrev` |
| next-month button | Calls `onNext` |
| Midgard button | Calls `onToday` |
| New Raid button | Calls `onNewRaid` |
| Saga toggle button | Calls `onToggleSaga` |
| saga open icon (📕) | When not collapsed, shows close-book icon |
| saga closed icon (📖) | When collapsed, shows open-book icon |
| year boundary (Dec 2025) | Correct label at December/year edge |

### `src/test/App.integration.test.tsx` — Full CRUD flows

| Test | Validates |
|---|---|
| app renders header | Root component mounts and shows title |
| calendar grid renders | Grid is present on load |
| Saga panel renders | Panel is visible on load |
| New Raid opens modal | TaskModal appears after clicking the button |
| create task → chip in grid | After form submission, chip appears on the correct day cell |
| click day → day modal | Clicking a day cell opens DaySummaryModal |
| empty state in day modal | Correct empty state when no tasks on that day |
| create from day modal with date | "New Raid on This Day" pre-fills the correct date |
| edit task end-to-end | Edit form updates title; updated text visible; old text gone |
| delete task end-to-end | After confirm+delete, task disappears from the grid |
| toggle completion | Checkbox state reflects after clicking |
| navigate next month | Month display changes on "›" click |
| navigate prev month | Month display changes on "‹" click |
| return to today | ⚓ Midgard resets month to the current calendar month |
| localStorage persistence | Created task is present in `localStorage['valhalla-v1']` |
| Saga panel toggle | Panel gets/loses `collapsed` class on button click |

---

## Tech stack

| Tool | Version | Purpose |
|---|---|---|
| React | 18 | UI |
| TypeScript | 5 | Type safety |
| Vite | 8 | Build + dev server |
| Vitest | 4 | Test runner + assertions |
| @testing-library/react | 16 | Component rendering in tests |
| @testing-library/user-event | 14 | Realistic user interaction simulation |
| @testing-library/jest-dom | 6 | DOM custom matchers (`.toBeInTheDocument`, etc.) |
| jsdom | 29 | Browser DOM environment for Node |

---

## Assumptions

1. CDN (unpkg.com) required for the standalone `index.html` demo.
2. Week starts on **Monday** — European/Norse convention.
3. One date per task; no multi-day spanning.
4. Notifications API is optional; the in-app Saga panel always works.
5. No recurring tasks, no drag-and-drop, no attachments.
