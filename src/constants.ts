import type { Priority } from './types';

export const PRIORITY_COLOR: Record<Priority, string> = {
  High:   '#c0392b',
  Medium: '#d68910',
  Low:    '#1e8449',
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  High: 'Berserker', Medium: 'Shieldwall', Low: 'Scout',
};

export const PRIORITY_CSS: Record<Priority, string> = {
  High: 'p-high', Medium: 'p-medium', Low: 'p-low',
};

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
