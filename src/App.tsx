import { useState, useEffect, useCallback } from 'react';
import type { Task } from './types';
import { genId, todayISO, tasksOn } from './utils';
import { loadTasks, saveTasks } from './storage';
import { Header } from './components/Header';
import { SagaPanel } from './components/SagaPanel';
import { CalendarGrid } from './components/CalendarGrid';
import { TaskModal } from './components/TaskModal';
import { DaySummaryModal } from './components/DaySummaryModal';

export function App() {
  const TODAY = todayISO();
  const now   = new Date();

  const [tasks,  setTasks]  = useState<Task[]>(loadTasks);
  const [year,   setYear]   = useState(now.getFullYear());
  const [month,  setMonth]  = useState(now.getMonth());

  const [dayDate,   setDayDate]   = useState<string | null>(null);
  const [taskModal, setTaskModal] = useState<{
    mode: 'create' | 'edit'; task?: Task; date?: string;
  } | null>(null);

  const [sagaCollapsed, setSagaCollapsed] = useState(false);
  const [notifGranted,  setNotifGranted]  = useState(false);

  // Persist tasks whenever they change
  useEffect(() => { saveTasks(tasks); }, [tasks]);

  // Request notification permission on mount
  useEffect(() => {
    if (!('Notification' in window)) return;

    const fireNotif = () => {
      const count = tasksOn(tasks, TODAY).filter(t => !t.completed).length;
      if (count > 0) {
        try {
          new Notification('⚔ Valhalla Planner', {
            body: `${count} raid${count !== 1 ? 's' : ''} await you today, warrior.`,
          });
        } catch { /* permission may have been revoked */ }
      }
    };

    if (Notification.permission === 'granted') {
      setNotifGranted(true);
      fireNotif();
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission()
        .then(p => { if (p === 'granted') { setNotifGranted(true); fireNotif(); } })
        .catch(() => { /* API not supported */ });
    }
  }, []);

  // ── Task Handlers ──────────────────────────────
  const addTask = useCallback((data: Omit<Task, 'id' | 'completed'>) => {
    setTasks(prev => [...prev, { ...data, id: genId(), completed: false }]);
  }, []);

  const updateTask = useCallback((updated: Task) => {
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }, []);

  // ── Navigation ─────────────────────────────────
  const navigate = useCallback((dir: -1 | 1) => {
    setMonth(m => {
      const nm = m + dir;
      if (nm < 0)  { setYear(y => y - 1); return 11; }
      if (nm > 11) { setYear(y => y + 1); return 0;  }
      return nm;
    });
  }, []);

  const goToday = useCallback(() => {
    const n = new Date();
    setYear(n.getFullYear());
    setMonth(n.getMonth());
    setSagaCollapsed(false);
  }, []);

  const requestNotif = useCallback(() => {
    if (!('Notification' in window)) return;
    Notification.requestPermission()
      .then(p => setNotifGranted(p === 'granted'))
      .catch(() => { /* not supported */ });
  }, []);

  // ── Modal Handlers ─────────────────────────────
  const openDay    = useCallback((d: string) => { setDayDate(d); setTaskModal(null); }, []);
  const closeDayM  = useCallback(() => setDayDate(null), []);
  const closeTaskM = useCallback(() => setTaskModal(null), []);

  const openCreate = useCallback((date?: string) => {
    setDayDate(null);
    setTaskModal({ mode: 'create', date: date ?? TODAY });
  }, [TODAY]);

  const openEdit = useCallback((t: Task) => {
    setDayDate(null);
    setTaskModal({ mode: 'edit', task: t });
  }, []);

  const handleSave = useCallback((data: Omit<Task, 'id' | 'completed'>) => {
    if (taskModal?.mode === 'edit' && taskModal.task) {
      updateTask({ ...taskModal.task, ...data });
    } else {
      addTask(data);
    }
    closeTaskM();
  }, [taskModal, addTask, updateTask, closeTaskM]);

  return (
    <div className="app" data-testid="app">
      <Header
        year={year} month={month} sagaCollapsed={sagaCollapsed}
        onPrev={() => navigate(-1)} onNext={() => navigate(1)}
        onToday={goToday}         onNewRaid={() => openCreate()}
        onToggleSaga={() => setSagaCollapsed(c => !c)}
      />

      <div className="main-content">
        <SagaPanel
          tasks={tasks} today={TODAY} notifGranted={notifGranted}
          collapsed={sagaCollapsed} onRequestNotif={requestNotif}
          onToggle={toggleTask}
        />
        <main className="calendar-section">
          <CalendarGrid
            year={year} month={month} tasks={tasks}
            today={TODAY} onDayClick={openDay}
          />
        </main>
      </div>

      {dayDate && (
        <DaySummaryModal
          date={dayDate} tasks={tasksOn(tasks, dayDate)}
          onClose={closeDayM} onAdd={openCreate}
          onEdit={openEdit}   onDelete={deleteTask}
          onToggle={toggleTask}
        />
      )}

      {taskModal && (
        <TaskModal
          mode={taskModal.mode} defaultDate={taskModal.date} task={taskModal.task}
          onSave={handleSave}   onCancel={closeTaskM}
        />
      )}
    </div>
  );
}
