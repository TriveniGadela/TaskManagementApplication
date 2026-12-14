/**
 * Calendar.tsx
 *
 * LEARNING NOTE – Building a calendar from scratch:
 * A calendar is just a grid of dates. We calculate:
 *  1. The first day of the month (to know which column to start on).
 *  2. The number of days in the month.
 *  3. Padding days from the previous month to fill the first row.
 *
 * We use `new Date(year, month, 0).getDate()` to get days in a month.
 * Month is 0-indexed in JavaScript (0 = January, 11 = December).
 */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import Badge from '../components/common/Badge';
import { ErrorBanner, LoadingSpinner } from '../components/common/Feedback';
import { useTasks } from '../hooks/useTasks';
import type { Task } from '../types/task';
import { PRIORITY_COLORS, PRIORITY_LABELS, STATUS_COLORS, STATUS_LABELS, isOverdue } from '../utils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS   = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function CalendarPage() {
  const { tasks, loading, error } = useTasks();

  // LEARNING NOTE – why useMemo here:
  // If `today` were a plain `new Date()` at the top of the component, it would
  // be recalculated on every render but always reflect the time of the FIRST
  // render (stale closure). useMemo with [] recalculates only once per mount,
  // and we can extend it later to refresh at midnight if needed.
  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => today.toISOString().split('T')[0], [today]);

  const [year,  setYear]  = useState(() => today.getFullYear());
  const [month, setMonth] = useState(() => today.getMonth());
  const [selected, setSelected] = useState<Task[] | null>(null);
  const [selectedDate, setSelectedDate] = useState('');

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  // Build calendar grid
  const { days, startPad } = useMemo(() => {
    const firstDay  = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();
    return { days: daysCount, startPad: firstDay };
  }, [year, month]);

  // Map tasks by due date string
  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    tasks.forEach((t) => {
      if (!map[t.dueDate]) map[t.dueDate] = [];
      map[t.dueDate].push(t);
    });
    return map;
  }, [tasks]);

  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTasks = tasksByDate[dateStr] ?? [];
    setSelectedDate(dateStr);
    setSelected(dayTasks);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6 space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">Calendar</h1>
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-base font-semibold text-slate-700 w-40 text-center">
            {MONTHS[month]} {year}
          </span>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 border-b border-slate-100">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-3 text-center text-xs font-semibold text-slate-400 uppercase tracking-wide">
              {d}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7">
          {/* Padding cells */}
          {Array.from({ length: startPad }).map((_, i) => (
            <div key={`pad-${i}`} className="min-h-20 border-b border-r border-slate-50 bg-slate-50/50" />
          ))}

          {/* Actual days */}
          {Array.from({ length: days }, (_, i) => i + 1).map((day) => {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = dateStr === todayStr;
            const dayTasks = tasksByDate[dateStr] ?? [];
            const isSelected = selectedDate === dateStr;

            return (
              <div
                key={day}
                onClick={() => handleDayClick(day)}
                className={`min-h-20 p-2 border-b border-r border-slate-50 cursor-pointer transition-colors
                  ${isSelected ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
              >
                <span className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-sm font-medium
                  ${isToday ? 'bg-indigo-600 text-white' : 'text-slate-700'}`}>
                  {day}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayTasks.slice(0, 2).map((t) => (
                    <div
                      key={t.id}
                      className={`text-xs px-1.5 py-0.5 rounded truncate font-medium
                        ${isOverdue(t) ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-700'}`}
                    >
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <p className="text-xs text-slate-400 pl-1">+{dayTasks.length - 2} more</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {/* Selected day task list */}
      {selected !== null && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">
              Tasks due on {selectedDate}
            </h3>
            <button onClick={() => setSelected(null)} className="text-xs text-slate-400 hover:text-slate-600">
              Close
            </button>
          </div>
          {selected.length === 0 ? (
            <p className="text-sm text-slate-400">No tasks due on this day.</p>
          ) : (
            <ul className="space-y-3">
              {selected.map((task) => (
                <li key={task.id} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{task.title}</p>
                    {task.description && <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Badge label={STATUS_LABELS[task.status]}     className={STATUS_COLORS[task.status]} />
                    <Badge label={PRIORITY_LABELS[task.priority]} className={PRIORITY_COLORS[task.priority]} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
