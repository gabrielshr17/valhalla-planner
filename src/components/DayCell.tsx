import type { Task } from '../types';
import { TaskChip } from './TaskChip';

interface DayCellProps {
  dateStr:    string;
  dayNum:     number;
  isCurrent:  boolean;
  isToday:    boolean;
  tasks:      Task[];
  onClick:    (date: string) => void;
}

export function DayCell({ dateStr, dayNum, isCurrent, isToday, tasks, onClick }: DayCellProps) {
  const visible  = tasks.slice(0, 3);
  const overflow = tasks.length - visible.length;

  return (
    <div
      className={[
        'day-cell',
        !isCurrent ? 'outside-month' : '',
        isToday    ? 'is-today'      : '',
      ].filter(Boolean).join(' ')}
      onClick={() => onClick(dateStr)}
      data-testid={`day-cell-${dateStr}`}
      role="button"
      aria-label={`Day ${dayNum}${isToday ? ' (today)' : ''}`}
    >
      <div className={['day-number', isToday ? 'is-today' : '', !isCurrent ? 'outside' : ''].filter(Boolean).join(' ')}>
        {dayNum}
        {isToday && <span className="today-badge">TODAY</span>}
      </div>
      {visible.map(t => <TaskChip key={t.id} task={t} />)}
      {overflow > 0 && (
        <div className="chip-overflow" data-testid="chip-overflow">
          +{overflow} more
        </div>
      )}
    </div>
  );
}
