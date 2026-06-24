import type { Task } from './types';

export const genId = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Date.now().toString(36) + Math.random().toString(36).slice(2);

export const todayISO = (): string => {
  const d = new Date();
  const m   = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

export const daysInMonth = (year: number, month: number): number =>
  new Date(year, month + 1, 0).getDate();

/** Returns 0 = Monday … 6 = Sunday (European/Norse week start). */
export const firstWeekday = (year: number, month: number): number =>
  (new Date(year, month, 1).getDay() + 6) % 7;

export const fmtMonthYear = (year: number, month: number): string =>
  new Date(year, month, 1).toLocaleString('default', { month: 'long', year: 'numeric' });

export const fmtFull = (iso: string): string => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('default', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
};

export const tasksOn = (tasks: Task[], date: string): Task[] =>
  tasks.filter(t => t.date === date);
