import { useState } from 'react';
import type { Task, Priority } from '../types';
import { PRIORITY_COLOR, PRIORITY_LABEL } from '../constants';
import { todayISO } from '../utils';

interface TaskModalProps {
  mode:         'create' | 'edit';
  defaultDate?: string;
  task?:        Task;
  onSave:       (data: Omit<Task, 'id' | 'completed'>) => void;
  onCancel:     () => void;
}

export function TaskModal({ mode, defaultDate, task, onSave, onCancel }: TaskModalProps) {
  const [title,    setTitle]    = useState(task?.title       ?? '');
  const [desc,     setDesc]     = useState(task?.description ?? '');
  const [date,     setDate]     = useState(task?.date        ?? defaultDate ?? todayISO());
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'Medium');
  const [error,    setError]    = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setError('A raid must have a name, warrior.'); return; }
    if (!date)         { setError('Set the date of battle.');           return; }
    onSave({ title: title.trim(), description: desc.trim(), date, priority });
  };

  return (
    <div
      className="modal-overlay"
      data-testid="task-modal"
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="modal-box">
        <div className="modal-header">
          <div className="modal-title">
            {mode === 'create' ? '⚔ Chronicle a Raid' : '✏ Edit Chronicle'}
          </div>
          <button className="modal-close" onClick={onCancel} aria-label="Close">✕</button>
        </div>

        <form onSubmit={submit} data-testid="task-form">
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label" htmlFor="task-title">Raid Name *</label>
              <input
                id="task-title"
                className="form-input"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Name this endeavour…"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">Chronicle (description)</label>
              <textarea
                id="task-desc"
                className="form-textarea"
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Describe the raid in the sagas…"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-date">Date of Battle *</label>
              <input
                id="task-date"
                className="form-input"
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Warrior Class (Priority)</label>
              <div className="priority-options">
                {(['High', 'Medium', 'Low'] as Priority[]).map(p => (
                  <div key={p} className={`priority-option p-${p.toLowerCase()}`}>
                    <input
                      type="radio"
                      id={`prio-${p}`}
                      name="priority"
                      value={p}
                      checked={priority === p}
                      onChange={() => setPriority(p)}
                    />
                    <label htmlFor={`prio-${p}`} className="priority-label">
                      <span className="pdot" style={{ background: PRIORITY_COLOR[p] }} />
                      {PRIORITY_LABEL[p]}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {error && <div className="form-error" role="alert">{error}</div>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              Retreat
            </button>
            <button type="submit" className="btn btn-gold" data-testid="submit-btn">
              {mode === 'create' ? 'Forge the Chronicle' : 'Update Chronicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
