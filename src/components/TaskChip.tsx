import type { Task } from '../types';
import { PRIORITY_COLOR } from '../constants';

export function TaskChip({ task }: { task: Task }) {
  return (
    <div className={`task-chip${task.completed ? ' done-chip' : ''}`} data-testid="task-chip">
      <span
        className="priority-dot"
        style={{ background: PRIORITY_COLOR[task.priority] }}
        data-testid="priority-dot"
      />
      <span className={`chip-label${task.completed ? ' done-text' : ''}`}>
        {task.title}
      </span>
    </div>
  );
}
