import { useMemo } from 'react';
import type { Task } from '../types';
import { WEEKDAYS } from '../constants';
import { daysInMonth, firstWeekday, tasksOn } from '../utils';
import { DayCell } from './DayCell';

interface CalendarGridProps {
  year:       number;
  month:      number;
  tasks:      Task[];
  today:      string;
  onDayClick: (date: string) => void;
}

export function CalendarGrid({ year, month, tasks, today, onDayClick }: CalendarGridProps) {
  const slots = useMemo(() => {
    const fw   = firstWeekday(year, month);
    const dim  = daysInMonth(year, month);
    const pm   = month === 0  ? 11 : month - 1;
    const py   = month === 0  ? year - 1 : year;
    const dipm = daysInMonth(py, pm);
    const nm   = month === 11 ? 0  : month + 1;
    const ny   = month === 11 ? year + 1 : year;
    const pad  = (n: number) => String(n).padStart(2, '0');

    const s: Array<{ dateStr: string; dayNum: number; isCurrent: boolean }> = [];

    for (let i = 0; i < fw; i++) {
      const d = dipm - fw + i + 1;
      s.push({ dateStr: `${py}-${pad(pm + 1)}-${pad(d)}`, dayNum: d, isCurrent: false });
    }
    for (let d = 1; d <= dim; d++) {
      s.push({ dateStr: `${year}-${pad(month + 1)}-${pad(d)}`, dayNum: d, isCurrent: true });
    }
    let nd = 1;
    while (s.length < 42) {
      s.push({ dateStr: `${ny}-${pad(nm + 1)}-${pad(nd)}`, dayNum: nd, isCurrent: false });
      nd++;
    }
    return s;
  }, [year, month]);

  return (
    <div className="calendar-grid" data-testid="calendar-grid">
      {WEEKDAYS.map(d => (
        <div key={d} className="weekday-header">{d}</div>
      ))}
      {slots.map(({ dateStr, dayNum, isCurrent }) => (
        <DayCell
          key={dateStr} dateStr={dateStr} dayNum={dayNum}
          isCurrent={isCurrent} isToday={dateStr === today}
          tasks={tasksOn(tasks, dateStr)} onClick={onDayClick}
        />
      ))}
    </div>
  );
}
