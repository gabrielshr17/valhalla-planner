import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadTasks, saveTasks } from '../storage';
import type { Task } from '../types';

const makeTask = (id: string): Task => ({
  id, title: 'Raid ' + id, description: '', date: '2026-06-22',
  priority: 'Low', completed: false,
});

// ══════════════════════════════════════════════
//  loadTasks
//  Validates: reads and parses the task list from
//  localStorage; returns [] when empty or corrupt.
// ══════════════════════════════════════════════
describe('loadTasks', () => {
  beforeEach(() => localStorage.clear());

  it('returns an empty array when localStorage is empty', () => {
    expect(loadTasks()).toEqual([]);
  });

  it('returns the stored tasks when they exist', () => {
    const tasks = [makeTask('a'), makeTask('b')];
    localStorage.setItem('valhalla-v1', JSON.stringify(tasks));
    expect(loadTasks()).toEqual(tasks);
  });

  it('returns [] when localStorage contains invalid JSON', () => {
    localStorage.setItem('valhalla-v1', 'not-json{{{');
    expect(loadTasks()).toEqual([]);
  });

  it('returns [] when localStorage.getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });
    expect(loadTasks()).toEqual([]);
    vi.restoreAllMocks();
  });
});

// ══════════════════════════════════════════════
//  saveTasks
//  Validates: serializes the task array into
//  localStorage; survives a write failure silently.
// ══════════════════════════════════════════════
describe('saveTasks', () => {
  beforeEach(() => localStorage.clear());

  it('persists tasks so loadTasks can read them back', () => {
    const tasks = [makeTask('x'), makeTask('y')];
    saveTasks(tasks);
    expect(loadTasks()).toEqual(tasks);
  });

  it('overwrites previous data with the new list', () => {
    saveTasks([makeTask('old')]);
    saveTasks([makeTask('new')]);
    expect(loadTasks()).toHaveLength(1);
    expect(loadTasks()[0].id).toBe('new');
  });

  it('persists an empty array without error', () => {
    saveTasks([]);
    expect(loadTasks()).toEqual([]);
  });

  it('does not throw when localStorage.setItem fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });
    expect(() => saveTasks([makeTask('z')])).not.toThrow();
    vi.restoreAllMocks();
  });
});
