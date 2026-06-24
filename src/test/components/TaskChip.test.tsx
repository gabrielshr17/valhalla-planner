import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { TaskChip } from '../../components/TaskChip';
import type { Task } from '../../types';

const base: Task = {
  id: '1', title: 'Pillage the village',
  description: '', date: '2026-06-22',
  priority: 'High', completed: false,
};

// ══════════════════════════════════════════════
//  TaskChip
//  Validates: the small pill that appears inside
//  each day cell shows the task title and a
//  priority-colored dot; applies strikethrough
//  styling when the task is completed.
// ══════════════════════════════════════════════
describe('TaskChip', () => {
  it('renders the task title', () => {
    render(<TaskChip task={base} />);
    expect(screen.getByText('Pillage the village')).toBeInTheDocument();
  });

  it('renders the priority dot element', () => {
    render(<TaskChip task={base} />);
    expect(screen.getByTestId('priority-dot')).toBeInTheDocument();
  });

  it('applies the correct background color for High priority', () => {
    render(<TaskChip task={{ ...base, priority: 'High' }} />);
    const dot = screen.getByTestId('priority-dot');
    expect(dot).toHaveStyle({ background: '#c0392b' });
  });

  it('applies the correct background color for Medium priority', () => {
    render(<TaskChip task={{ ...base, priority: 'Medium' }} />);
    expect(screen.getByTestId('priority-dot')).toHaveStyle({ background: '#d68910' });
  });

  it('applies the correct background color for Low priority', () => {
    render(<TaskChip task={{ ...base, priority: 'Low' }} />);
    expect(screen.getByTestId('priority-dot')).toHaveStyle({ background: '#1e8449' });
  });

  it('adds done-chip class when task is completed', () => {
    render(<TaskChip task={{ ...base, completed: true }} />);
    expect(screen.getByTestId('task-chip')).toHaveClass('done-chip');
  });

  it('does not add done-chip class when task is pending', () => {
    render(<TaskChip task={base} />);
    expect(screen.getByTestId('task-chip')).not.toHaveClass('done-chip');
  });

  it('adds done-text class to the label when completed', () => {
    render(<TaskChip task={{ ...base, completed: true }} />);
    expect(screen.getByText('Pillage the village')).toHaveClass('done-text');
  });
});
