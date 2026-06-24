import type { Task } from './types';

const LS_KEY = 'valhalla-v1';

export const loadTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as Task[]) : [];
  } catch {
    return [];
  }
};

export const saveTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(tasks));
  } catch {
    // localStorage unavailable — no-op
  }
};
