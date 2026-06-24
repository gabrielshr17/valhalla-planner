import type { Task } from '../types';
import { tasksOn } from '../utils';

interface SagaPanelProps {
  tasks:           Task[];
  today:           string;
  notifGranted:    boolean;
  collapsed:       boolean;
  onRequestNotif:  () => void;
  onToggle:        (id: string) => void;
}

export function SagaPanel({
  tasks, today, notifGranted, collapsed, onRequestNotif, onToggle,
}: SagaPanelProps) {
  const todayTasks = tasksOn(tasks, today);
  const pending    = todayTasks.filter(t => !t.completed).length;
  const high       = todayTasks.filter(t => t.priority === 'High');
  const medium     = todayTasks.filter(t => t.priority === 'Medium');
  const low        = todayTasks.filter(t => t.priority === 'Low');
  const fullDate   = new Date().toLocaleDateString('default', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  type SectionProps = { label: string; cls: string; items: Task[] };
  const Section = ({ label, cls, items }: SectionProps) =>
    items.length === 0 ? null : (
      <div className="saga-section">
        <div className={`saga-section-title ${cls}`}>{label}</div>
        {items.map(t => (
          <div key={t.id} className="saga-task-item">
            <input
              type="checkbox"
              checked={t.completed}
              onChange={() => onToggle(t.id)}
              aria-label={`Toggle "${t.title}"`}
            />
            <span className={`saga-task-label${t.completed ? ' done' : ''}`}>{t.title}</span>
          </div>
        ))}
      </div>
    );

  return (
    <aside
      className={`saga-panel${collapsed ? ' collapsed' : ''}`}
      data-testid="saga-panel"
      aria-label="The Saga — today's summary"
    >
      <div className="saga-header">
        <div className="saga-title">📖 The Saga</div>
        <div className="saga-date">{fullDate}</div>
      </div>

      <div className="saga-body">
        {todayTasks.length === 0 ? (
          <div className="saga-empty" data-testid="saga-empty">
            The ravens bring no news of raids today.
          </div>
        ) : (
          <>
            <Section label="⚔ Berserker"  cls="high"   items={high}   />
            <Section label="🛡 Shieldwall" cls="medium" items={medium} />
            <Section label="🏹 Scout"      cls="low"    items={low}    />
          </>
        )}
      </div>

      <div className="saga-footer">
        {todayTasks.length > 0 && (
          <div
            className={`saga-count${pending === 0 ? ' all-done' : ''}`}
            data-testid="saga-count"
          >
            {pending === 0
              ? '⚔ All raids complete! Skál!'
              : <><strong>{pending}</strong> unfinished raid{pending !== 1 ? 's' : ''}</>
            }
          </div>
        )}
        <button
          className={`notif-btn${notifGranted ? ' granted' : ''}`}
          onClick={onRequestNotif}
          data-testid="notif-btn"
        >
          {notifGranted ? '🔔 Battle alerts active' : '🔕 Enable battle alerts'}
        </button>
      </div>
    </aside>
  );
}
