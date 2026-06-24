import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { App } from '../App';

// ══════════════════════════════════════════════
//  App — Integration Tests
//
//  These tests run the full application tree
//  (no mocked child components) and simulate
//  real user interactions end-to-end:
//  create → view → edit → delete → persist.
// ══════════════════════════════════════════════

// Stub the Notification API (unavailable in jsdom)
const notifMock = { permission: 'denied' as NotificationPermission, requestPermission: vi.fn() };
Object.defineProperty(window, 'Notification', { value: notifMock, writable: true });

describe('App — integration', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  // ── Rendering ──────────────────────────────
  it('renders the app header with the title', () => {
    render(<App />);
    expect(screen.getByText(/Valhalla Planner/i)).toBeInTheDocument();
  });

  it('renders the calendar grid on load', () => {
    render(<App />);
    expect(screen.getByTestId('calendar-grid')).toBeInTheDocument();
  });

  it('renders The Saga panel on load', () => {
    render(<App />);
    expect(screen.getByTestId('saga-panel')).toBeInTheDocument();
  });

  // ── CREATE a task via "New Raid" button ────
  it('opens the TaskModal when "New Raid" is clicked', async () => {
    render(<App />);
    await user.click(screen.getByTestId('new-raid-btn'));
    expect(screen.getByTestId('task-modal')).toBeInTheDocument();
  });

  it('creates a task and shows its chip in the calendar cell', async () => {
    render(<App />);
    await user.click(screen.getByTestId('new-raid-btn'));

    await user.type(screen.getByLabelText(/Raid Name/i), 'Pillage the village');
    // Clear date field and set a specific date in the current month
    const dateInput = screen.getByLabelText(/Date of Battle/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2026-06-10');

    await user.click(screen.getByTestId('submit-btn'));

    await waitFor(() => expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument());
    expect(screen.getByText('Pillage the village')).toBeInTheDocument();
  });

  // ── VIEW: clicking a day opens the day modal ─
  it('opens the DaySummaryModal when a day cell is clicked', async () => {
    render(<App />);
    await user.click(screen.getByTestId('day-cell-2026-06-15'));
    expect(screen.getByTestId('day-summary-modal')).toBeInTheDocument();
  });

  it('shows empty state in day modal when no tasks are on that day', async () => {
    render(<App />);
    await user.click(screen.getByTestId('day-cell-2026-06-15'));
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
  });

  // ── CREATE from day modal ──────────────────
  it('opens the TaskModal from the day modal with the correct date', async () => {
    render(<App />);
    await user.click(screen.getByTestId('day-cell-2026-06-18'));
    await user.click(screen.getByTestId('add-raid-btn'));
    expect(screen.getByTestId('task-modal')).toBeInTheDocument();
    expect(screen.getByLabelText(/Date of Battle/i)).toHaveValue('2026-06-18');
  });

  // ── EDIT a task ────────────────────────────
  it('edits a task and updates it in the calendar', async () => {
    render(<App />);

    // Create the task first
    await user.click(screen.getByTestId('new-raid-btn'));
    await user.type(screen.getByLabelText(/Raid Name/i), 'Original title');
    const dateInput = screen.getByLabelText(/Date of Battle/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2026-06-12');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument());

    // Open day summary, click edit
    await user.click(screen.getByTestId('day-cell-2026-06-12'));
    await user.click(screen.getByLabelText('Edit "Original title"'));

    // Update the title
    const titleInput = screen.getByLabelText(/Raid Name/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated title');
    await user.click(screen.getByTestId('submit-btn'));

    await waitFor(() => expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument());
    expect(screen.getByText('Updated title')).toBeInTheDocument();
    expect(screen.queryByText('Original title')).not.toBeInTheDocument();
  });

  // ── DELETE a task ──────────────────────────
  it('deletes a task after confirming the browser dialog', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<App />);

    // Create task
    await user.click(screen.getByTestId('new-raid-btn'));
    await user.type(screen.getByLabelText(/Raid Name/i), 'Doomed raid');
    const dateInput = screen.getByLabelText(/Date of Battle/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2026-06-20');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument());

    // Delete via day modal
    await user.click(screen.getByTestId('day-cell-2026-06-20'));
    await user.click(screen.getByLabelText('Delete "Doomed raid"'));

    await waitFor(() => expect(screen.queryByText('Doomed raid')).not.toBeInTheDocument());
    vi.restoreAllMocks();
  });

  // ── TOGGLE completion ──────────────────────
  it('toggles task completion in the day modal', async () => {
    render(<App />);

    await user.click(screen.getByTestId('new-raid-btn'));
    await user.type(screen.getByLabelText(/Raid Name/i), 'Toggle me');
    const dateInput = screen.getByLabelText(/Date of Battle/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2026-06-05');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument());

    await user.click(screen.getByTestId('day-cell-2026-06-05'));
    const checkbox = screen.getByLabelText('Toggle "Toggle me"');
    expect(checkbox).not.toBeChecked();
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  // ── MONTH NAVIGATION ───────────────────────
  it('navigates to the next month', async () => {
    render(<App />);
    const display = screen.getByTestId('month-display');
    const current = display.textContent;
    await user.click(screen.getByTestId('next-month'));
    expect(display.textContent).not.toBe(current);
  });

  it('navigates to the previous month', async () => {
    render(<App />);
    const display = screen.getByTestId('month-display');
    const current = display.textContent;
    await user.click(screen.getByTestId('prev-month'));
    expect(display.textContent).not.toBe(current);
  });

  it('returns to today\'s month when "Midgard" is clicked', async () => {
    render(<App />);
    const display = screen.getByTestId('month-display');
    await user.click(screen.getByTestId('next-month'));
    await user.click(screen.getByTestId('next-month'));
    await user.click(screen.getByTestId('today-btn'));
    const today = new Date();
    const expected = today.toLocaleString('default', { month: 'long', year: 'numeric' });
    expect(display.textContent).toBe(expected);
  });

  // ── PERSISTENCE ────────────────────────────
  it('persists tasks to localStorage on creation', async () => {
    render(<App />);
    await user.click(screen.getByTestId('new-raid-btn'));
    await user.type(screen.getByLabelText(/Raid Name/i), 'Persistent raid');
    await user.click(screen.getByTestId('submit-btn'));
    await waitFor(() => expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument());

    const stored = JSON.parse(localStorage.getItem('valhalla-v1') ?? '[]');
    expect(stored.some((t: { title: string }) => t.title === 'Persistent raid')).toBe(true);
  });

  // ── SAGA PANEL ─────────────────────────────
  it('toggles saga panel visibility when Saga button is clicked', async () => {
    render(<App />);
    const panel = screen.getByTestId('saga-panel');
    expect(panel).not.toHaveClass('collapsed');
    await user.click(screen.getByTestId('saga-toggle-btn'));
    expect(panel).toHaveClass('collapsed');
    await user.click(screen.getByTestId('saga-toggle-btn'));
    expect(panel).not.toHaveClass('collapsed');
  });
});
