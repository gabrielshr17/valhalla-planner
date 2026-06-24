import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SagaPanel } from '../../components/SagaPanel';
import type { Task } from '../../types';

const TODAY = '2026-06-22';

const makeTask = (id: string, overrides: Partial<Task> = {}): Task => ({
  id, title: `Task ${id}`, description: '', date: TODAY,
  priority: 'Medium', completed: false, ...overrides,
});

// ══════════════════════════════════════════════
//  SagaPanel
//  Validates: the left sidebar displays today's
//  tasks grouped by priority, shows an empty
//  message when there are none, counts pending
//  raids, shows "all complete" when done, and
//  fires the notification-request handler when
//  the bell button is clicked.
// ══════════════════════════════════════════════
describe('SagaPanel', () => {
  const user = userEvent.setup();
  const base = {
    today: TODAY, notifGranted: false, collapsed: false,
    onRequestNotif: vi.fn(), onToggle: vi.fn(),
  };

  beforeEach(() => vi.clearAllMocks());

  it('renders The Saga heading', () => {
    render(<SagaPanel {...base} tasks={[]} />);
    expect(screen.getByText(/The Saga/i)).toBeInTheDocument();
  });

  it('shows the empty message when there are no tasks today', () => {
    render(<SagaPanel {...base} tasks={[]} />);
    expect(screen.getByTestId('saga-empty')).toBeInTheDocument();
  });

  it('does not show the empty message when tasks exist today', () => {
    render(<SagaPanel {...base} tasks={[makeTask('1')]} />);
    expect(screen.queryByTestId('saga-empty')).not.toBeInTheDocument();
  });

  it('renders task titles for today', () => {
    render(<SagaPanel {...base} tasks={[makeTask('A'), makeTask('B')]} />);
    expect(screen.getByText('Task A')).toBeInTheDocument();
    expect(screen.getByText('Task B')).toBeInTheDocument();
  });

  it('ignores tasks that are not for today', () => {
    const other = makeTask('X', { date: '2000-01-01' });
    render(<SagaPanel {...base} tasks={[makeTask('A'), other]} />);
    expect(screen.queryByText('Task X')).not.toBeInTheDocument();
  });

  it('shows the pending raid count', () => {
    const tasks = [makeTask('1'), makeTask('2'), makeTask('3', { completed: true })];
    render(<SagaPanel {...base} tasks={tasks} />);
    expect(screen.getByTestId('saga-count')).toHaveTextContent('2');
  });

  it('shows "all raids complete" when all tasks are done', () => {
    const tasks = [makeTask('1', { completed: true }), makeTask('2', { completed: true })];
    render(<SagaPanel {...base} tasks={tasks} />);
    expect(screen.getByTestId('saga-count')).toHaveTextContent(/All raids complete/i);
  });

  it('calls onToggle when a task checkbox is clicked', async () => {
    const onToggle = vi.fn();
    render(<SagaPanel {...base} tasks={[makeTask('T')]} onToggle={onToggle} />);
    await user.click(screen.getByLabelText('Toggle "Task T"'));
    expect(onToggle).toHaveBeenCalledWith('T');
  });

  it('calls onRequestNotif when the notification button is clicked', async () => {
    const onRequestNotif = vi.fn();
    render(<SagaPanel {...base} tasks={[]} onRequestNotif={onRequestNotif} />);
    await user.click(screen.getByTestId('notif-btn'));
    expect(onRequestNotif).toHaveBeenCalledOnce();
  });

  it('shows "Battle alerts active" when notifications are granted', () => {
    render(<SagaPanel {...base} tasks={[]} notifGranted={true} />);
    expect(screen.getByTestId('notif-btn')).toHaveTextContent(/Battle alerts active/i);
  });

  it('shows "Enable battle alerts" when notifications are not granted', () => {
    render(<SagaPanel {...base} tasks={[]} notifGranted={false} />);
    expect(screen.getByTestId('notif-btn')).toHaveTextContent(/Enable battle alerts/i);
  });

  it('applies the collapsed class when collapsed prop is true', () => {
    render(<SagaPanel {...base} tasks={[]} collapsed={true} />);
    expect(screen.getByTestId('saga-panel')).toHaveClass('collapsed');
  });

  it('renders tasks grouped under the correct priority section', () => {
    const tasks = [
      makeTask('H', { priority: 'High' }),
      makeTask('L', { priority: 'Low' }),
    ];
    render(<SagaPanel {...base} tasks={tasks} />);
    expect(screen.getByText(/Berserker/i)).toBeInTheDocument();
    expect(screen.getByText(/Scout/i)).toBeInTheDocument();
    expect(screen.queryByText(/Shieldwall/i)).not.toBeInTheDocument();
  });
});
