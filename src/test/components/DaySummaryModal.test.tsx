import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DaySummaryModal } from '../../components/DaySummaryModal';
import type { Task } from '../../types';

const makeTask = (id: string, overrides: Partial<Task> = {}): Task => ({
  id, title: `Raid ${id}`, description: 'desc', date: '2026-06-22',
  priority: 'Medium', completed: false, ...overrides,
});

// ══════════════════════════════════════════════
//  DaySummaryModal
//  Validates: the day detail panel shows all tasks
//  for the selected date, displays an empty state
//  when there are none, lets the user toggle
//  completion, invoke edit/delete, and open the
//  create form for that specific day.
// ══════════════════════════════════════════════
describe('DaySummaryModal', () => {
  const user = userEvent.setup();
  const baseProps = {
    date: '2026-06-22', tasks: [],
    onClose: vi.fn(), onAdd: vi.fn(), onEdit: vi.fn(),
    onDelete: vi.fn(), onToggle: vi.fn(),
  };

  beforeEach(() => { vi.clearAllMocks(); });

  it('shows the "Day\'s Raids" heading', () => {
    render(<DaySummaryModal {...baseProps} />);
    expect(screen.getByText(/Day's Raids/i)).toBeInTheDocument();
  });

  it('shows the empty state when there are no tasks', () => {
    render(<DaySummaryModal {...baseProps} />);
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
  });

  it('renders all tasks when the list is non-empty', () => {
    const tasks = [makeTask('1'), makeTask('2')];
    render(<DaySummaryModal {...baseProps} tasks={tasks} />);
    expect(screen.getByText('Raid 1')).toBeInTheDocument();
    expect(screen.getByText('Raid 2')).toBeInTheDocument();
  });

  it('calls onToggle with the correct id when a checkbox is clicked', async () => {
    const onToggle = vi.fn();
    render(<DaySummaryModal {...baseProps} tasks={[makeTask('T1')]} onToggle={onToggle} />);
    await user.click(screen.getByLabelText('Toggle "Raid T1"'));
    expect(onToggle).toHaveBeenCalledWith('T1');
  });

  it('calls onEdit with the task when the edit button is clicked', async () => {
    const onEdit = vi.fn();
    const task   = makeTask('E1');
    render(<DaySummaryModal {...baseProps} tasks={[task]} onEdit={onEdit} />);
    await user.click(screen.getByLabelText('Edit "Raid E1"'));
    expect(onEdit).toHaveBeenCalledWith(task);
  });

  it('calls onDelete after user confirms the browser dialog', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onDelete = vi.fn();
    render(<DaySummaryModal {...baseProps} tasks={[makeTask('D1')]} onDelete={onDelete} />);
    await user.click(screen.getByLabelText('Delete "Raid D1"'));
    expect(onDelete).toHaveBeenCalledWith('D1');
    vi.restoreAllMocks();
  });

  it('does NOT call onDelete when the user cancels the dialog', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const onDelete = vi.fn();
    render(<DaySummaryModal {...baseProps} tasks={[makeTask('D2')]} onDelete={onDelete} />);
    await user.click(screen.getByLabelText('Delete "Raid D2"'));
    expect(onDelete).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('calls onAdd with the date when "New Raid on This Day" is clicked', async () => {
    const onAdd = vi.fn();
    render(<DaySummaryModal {...baseProps} onAdd={onAdd} />);
    await user.click(screen.getByTestId('add-raid-btn'));
    expect(onAdd).toHaveBeenCalledWith('2026-06-22');
  });

  it('calls onClose when the close button is clicked', async () => {
    const onClose = vi.fn();
    render(<DaySummaryModal {...baseProps} onClose={onClose} />);
    await user.click(screen.getByLabelText('Close'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('displays the correct pending / done summary', () => {
    const tasks = [
      makeTask('p1', { completed: false }),
      makeTask('p2', { completed: false }),
      makeTask('c1', { completed: true }),
    ];
    render(<DaySummaryModal {...baseProps} tasks={tasks} />);
    // The summary line "2 unfinished · 1 Battles Won" lives in one div
    const modal = screen.getByTestId('day-summary-modal');
    expect(modal).toHaveTextContent('2');
    expect(modal).toHaveTextContent('Battles Won');
  });
});
