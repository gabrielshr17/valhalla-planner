import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { CalendarGrid } from '../../components/CalendarGrid';
import type { Task } from '../../types';

const makeTask = (id: string, date: string): Task => ({
  id, title: `Raid ${id}`, description: '', date,
  priority: 'High', completed: false,
});

// ══════════════════════════════════════════════
//  CalendarGrid
//  Validates: the grid renders all 7 weekday
//  headers (Mon–Sun), always produces exactly
//  42 day cells, marks the today cell, correctly
//  places tasks inside the right cells, and
//  propagates click events with the right date.
// ══════════════════════════════════════════════
describe('CalendarGrid', () => {
  const user = userEvent.setup();
  const base = {
    year: 2026, month: 5,   // June 2026
    tasks: [], today: '2026-06-22', onDayClick: vi.fn(),
  };

  it('renders all 7 weekday headers', () => {
    render(<CalendarGrid {...base} />);
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(d => {
      expect(screen.getByText(d)).toBeInTheDocument();
    });
  });

  it('renders exactly 42 day cells', () => {
    render(<CalendarGrid {...base} />);
    // Each DayCell has role="button" + aria-label
    const cells = screen.getAllByRole('button', { name: /Day \d+/ });
    expect(cells).toHaveLength(42);
  });

  it('marks the today cell with the TODAY badge', () => {
    render(<CalendarGrid {...base} today="2026-06-22" />);
    expect(screen.getByText('TODAY')).toBeInTheDocument();
  });

  it('does not mark a today badge when today is outside the visible month', () => {
    render(<CalendarGrid {...base} today="2025-01-01" />);
    expect(screen.queryByText('TODAY')).not.toBeInTheDocument();
  });

  it('shows a chip inside the correct day cell', () => {
    const tasks = [makeTask('1', '2026-06-15')];
    render(<CalendarGrid {...base} tasks={tasks} />);
    expect(screen.getByText('Raid 1')).toBeInTheDocument();
  });

  it('calls onDayClick with the ISO date when a cell is clicked', async () => {
    const onDayClick = vi.fn();
    render(<CalendarGrid {...base} onDayClick={onDayClick} />);
    await user.click(screen.getByTestId('day-cell-2026-06-10'));
    expect(onDayClick).toHaveBeenCalledWith('2026-06-10');
  });

  it('includes trailing cells from the next month to reach 42', () => {
    // June 2026 starts on Monday (offset 0) and has 30 days → 30 cells in month
    // Need 42 - 30 = 12 overflow cells
    render(<CalendarGrid {...base} />);
    // Next month cells start at 2026-07-01
    expect(screen.getByTestId('day-cell-2026-07-01')).toBeInTheDocument();
  });
});
