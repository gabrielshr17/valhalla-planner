import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { DayCell } from '../../components/DayCell';
import type { Task } from '../../types';

const makeTask = (id: string, title = 'Raid'): Task => ({
  id, title, description: '', date: '2026-06-22', priority: 'Medium', completed: false,
});

// ══════════════════════════════════════════════
//  DayCell
//  Validates: each square in the calendar grid
//  shows its day number, marks today visually,
//  renders up to 3 task chips, shows an overflow
//  count for extra tasks, and fires the click
//  handler with the correct date string.
// ══════════════════════════════════════════════
describe('DayCell', () => {
  const defaultProps = {
    dateStr: '2026-06-22', dayNum: 22, isCurrent: true,
    isToday: false, tasks: [], onClick: vi.fn(),
  };

  it('renders the day number', () => {
    render(<DayCell {...defaultProps} />);
    expect(screen.getByText('22')).toBeInTheDocument();
  });

  it('shows the TODAY badge when isToday is true', () => {
    render(<DayCell {...defaultProps} isToday />);
    expect(screen.getByText('TODAY')).toBeInTheDocument();
  });

  it('does not show TODAY badge when isToday is false', () => {
    render(<DayCell {...defaultProps} />);
    expect(screen.queryByText('TODAY')).not.toBeInTheDocument();
  });

  it('adds is-today class when isToday is true', () => {
    render(<DayCell {...defaultProps} isToday />);
    expect(screen.getByTestId('day-cell-2026-06-22')).toHaveClass('is-today');
  });

  it('adds outside-month class when isCurrent is false', () => {
    render(<DayCell {...defaultProps} isCurrent={false} />);
    expect(screen.getByTestId('day-cell-2026-06-22')).toHaveClass('outside-month');
  });

  it('calls onClick with the dateStr when clicked', async () => {
    const onClick = vi.fn();
    render(<DayCell {...defaultProps} onClick={onClick} />);
    await userEvent.click(screen.getByTestId('day-cell-2026-06-22'));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledWith('2026-06-22');
  });

  it('renders up to 3 task chips', () => {
    const tasks = [makeTask('1'), makeTask('2'), makeTask('3')];
    render(<DayCell {...defaultProps} tasks={tasks} />);
    expect(screen.getAllByTestId('task-chip')).toHaveLength(3);
    expect(screen.queryByTestId('chip-overflow')).not.toBeInTheDocument();
  });

  it('shows overflow count when there are more than 3 tasks', () => {
    const tasks = [makeTask('1'), makeTask('2'), makeTask('3'), makeTask('4'), makeTask('5')];
    render(<DayCell {...defaultProps} tasks={tasks} />);
    expect(screen.getAllByTestId('task-chip')).toHaveLength(3);
    expect(screen.getByTestId('chip-overflow')).toHaveTextContent('+2 more');
  });

  it('renders no chips when tasks array is empty', () => {
    render(<DayCell {...defaultProps} tasks={[]} />);
    expect(screen.queryAllByTestId('task-chip')).toHaveLength(0);
  });
});
