import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  genId,
  todayISO,
  daysInMonth,
  firstWeekday,
  fmtMonthYear,
  fmtFull,
  tasksOn,
} from '../utils';
import type { Task } from '../types';

// ── Fixture helpers ────────────────────────────
const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id:          'test-id',
  title:       'Test Raid',
  description: 'A test description',
  date:        '2026-06-22',
  priority:    'Medium',
  completed:   false,
  ...overrides,
});

// ══════════════════════════════════════════════
//  genId
//  Validates: the ID generator returns a non-empty
//  string and never produces two identical values.
// ══════════════════════════════════════════════
describe('genId', () => {
  it('returns a non-empty string', () => {
    expect(typeof genId()).toBe('string');
    expect(genId().length).toBeGreaterThan(0);
  });

  it('produces unique IDs on successive calls', () => {
    const ids = Array.from({ length: 50 }, genId);
    const unique = new Set(ids);
    expect(unique.size).toBe(50);
  });

  it('falls back to timestamp-based ID when crypto.randomUUID is undefined', () => {
    // Temporarily hide randomUUID to exercise the Date.now() fallback path
    const original = crypto.randomUUID;
    // @ts-expect-error: intentional for test
    crypto.randomUUID = undefined;
    const id = genId();
    expect(id).toBeTruthy();
    expect(id.length).toBeGreaterThan(0);
    crypto.randomUUID = original;
  });
});

// ══════════════════════════════════════════════
//  todayISO
//  Validates: returns today's date in YYYY-MM-DD
//  format, matching the real calendar date.
// ══════════════════════════════════════════════
describe('todayISO', () => {
  it('returns a string in YYYY-MM-DD format', () => {
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('matches the current date parts', () => {
    const d = new Date();
    const [y, m, day] = todayISO().split('-').map(Number);
    expect(y).toBe(d.getFullYear());
    expect(m).toBe(d.getMonth() + 1);
    expect(day).toBe(d.getDate());
  });

  it('pads month and day with leading zeros', () => {
    // Use fake timers to pin the date to a single-digit month+day
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5)); // January 5, 2026
    expect(todayISO()).toBe('2026-01-05');
    vi.useRealTimers();
  });
});

// ══════════════════════════════════════════════
//  daysInMonth
//  Validates: returns the correct number of days
//  for every month, including leap years.
// ══════════════════════════════════════════════
describe('daysInMonth', () => {
  it('returns 31 for January (month 0)', () => {
    expect(daysInMonth(2026, 0)).toBe(31);
  });

  it('returns 28 for February in a non-leap year', () => {
    expect(daysInMonth(2025, 1)).toBe(28);
  });

  it('returns 29 for February in a leap year', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
  });

  it('returns 30 for April (month 3)', () => {
    expect(daysInMonth(2026, 3)).toBe(30);
  });

  it('returns 31 for December (month 11)', () => {
    expect(daysInMonth(2026, 11)).toBe(31);
  });
});

// ══════════════════════════════════════════════
//  firstWeekday
//  Validates: returns 0 for Monday and 6 for Sunday,
//  using European week start (Norse convention).
// ══════════════════════════════════════════════
describe('firstWeekday', () => {
  it('returns 0 when the 1st falls on Monday', () => {
    // June 2026: June 1 is a Monday
    expect(firstWeekday(2026, 5)).toBe(0);
  });

  it('returns 6 when the 1st falls on Sunday', () => {
    // March 2026: March 1 is a Sunday
    expect(firstWeekday(2026, 2)).toBe(6);
  });

  it('returns a number between 0 and 6 for any month', () => {
    for (let m = 0; m < 12; m++) {
      const result = firstWeekday(2026, m);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(6);
    }
  });
});

// ══════════════════════════════════════════════
//  fmtMonthYear
//  Validates: returns a human-readable "Month YYYY"
//  string suitable for the calendar header.
// ══════════════════════════════════════════════
describe('fmtMonthYear', () => {
  it('returns a non-empty string', () => {
    expect(fmtMonthYear(2026, 5).length).toBeGreaterThan(0);
  });

  it('contains the year', () => {
    expect(fmtMonthYear(2026, 5)).toContain('2026');
  });

  it('returns different strings for different months', () => {
    const jan = fmtMonthYear(2026, 0);
    const jun = fmtMonthYear(2026, 5);
    expect(jan).not.toBe(jun);
  });
});

// ══════════════════════════════════════════════
//  fmtFull
//  Validates: converts an ISO date string into a
//  human-readable full date (e.g. "Monday, June 22, 2026").
// ══════════════════════════════════════════════
describe('fmtFull', () => {
  it('returns a non-empty string', () => {
    expect(fmtFull('2026-06-22').length).toBeGreaterThan(0);
  });

  it('contains the year', () => {
    expect(fmtFull('2026-06-22')).toContain('2026');
  });

  it('returns different strings for different dates', () => {
    expect(fmtFull('2026-06-01')).not.toBe(fmtFull('2026-06-22'));
  });
});

// ══════════════════════════════════════════════
//  tasksOn
//  Validates: filters the task list to only those
//  matching a specific date; ignores others.
// ══════════════════════════════════════════════
describe('tasksOn', () => {
  const tasks: Task[] = [
    makeTask({ id: '1', date: '2026-06-22' }),
    makeTask({ id: '2', date: '2026-06-22' }),
    makeTask({ id: '3', date: '2026-06-23' }),
    makeTask({ id: '4', date: '2026-07-01' }),
  ];

  it('returns only tasks that match the given date', () => {
    const result = tasksOn(tasks, '2026-06-22');
    expect(result).toHaveLength(2);
    expect(result.map(t => t.id)).toEqual(['1', '2']);
  });

  it('returns an empty array when no tasks match', () => {
    expect(tasksOn(tasks, '2000-01-01')).toHaveLength(0);
  });

  it('does not mutate the original array', () => {
    const original = [...tasks];
    tasksOn(tasks, '2026-06-22');
    expect(tasks).toEqual(original);
  });

  it('returns all tasks on a date that has one task', () => {
    expect(tasksOn(tasks, '2026-07-01')).toHaveLength(1);
  });
});
