import type { Task } from '../types';
import { PRIORITY_CSS, PRIORITY_LABEL } from '../constants';
import { fmtFull } from '../utils';

interface DaySummaryModalProps {
  date:     string;
  tasks:    Task[];
  onClose:  () => void;
  onAdd:    (date: string) => void;
  onEdit:   (task: Task) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export function DaySummaryModal({
  date, tasks, onClose, onAdd, onEdit, onDelete, onToggle,
}: DaySummaryModalProps) {
  const pending = tasks.filter(t => !t.completed).length;

  const handleDelete = (t: Task) => {
    if (window.confirm(`Send "${t.title}" to Valhalla?\nThis cannot be undone.`)) {
      onDelete(t.id);
    }
  };

  return (
    <div
      className="modal-overlay"
      data-testid="day-summary-modal"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-box wide">
        <div className="modal-header">
          <div>
            <div className="modal-title">⚔ Day's Raids</div>
            <div className="modal-subtitle">{fmtFull(date)}</div>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="modal-body">
          <div className="rune-divider">᛫ ᛫ ᛫</div>

          {tasks.length === 0 ? (
            <div className="empty-state" data-testid="empty-state">
              <div className="empty-icon">🪓</div>
              <div>No raids today. The longships rest.</div>
            </div>
          ) : (
            <>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                <strong>{pending}</strong> unfinished · {tasks.length - pending} Battles Won
              </div>
              <div className="task-list" data-testid="day-task-list">
                {tasks.map(t => (
                  <div
                    key={t.id}
                    className={`task-item ${PRIORITY_CSS[t.priority]}${t.completed ? ' is-done' : ''}`}
                    data-testid={`task-item-${t.id}`}
                  >
                    <div className="task-item-row">
                      <div className="task-item-left">
                        <input
                          type="checkbox"
                          className="task-item-cb"
                          checked={t.completed}
                          onChange={() => onToggle(t.id)}
                          aria-label={`Toggle "${t.title}"`}
                        />
                        <div className="task-item-info">
                          <div className={`task-item-title${t.completed ? ' done' : ''}`}>
                            {t.title}
                          </div>
                          {t.description && (
                            <div className="task-item-desc">{t.description}</div>
                          )}
                          <span className={`priority-badge ${PRIORITY_CSS[t.priority]}`}>
                            {PRIORITY_LABEL[t.priority]}
                          </span>
                        </div>
                      </div>
                      <div className="task-item-actions">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => onEdit(t)}
                          aria-label={`Edit "${t.title}"`}
                        >
                          ✏
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(t)}
                          aria-label={`Delete "${t.title}"`}
                        >
                          ⚔
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="modal-footer spread">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
          <button
            className="btn btn-gold"
            onClick={() => onAdd(date)}
            data-testid="add-raid-btn"
          >
            ⚔ New Raid on This Day
          </button>
        </div>
      </div>
    </div>
  );
}
