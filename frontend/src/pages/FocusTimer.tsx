/**
 * FocusTimer.tsx
 */

import { Play, Pause, RotateCcw, Target, Trophy } from 'lucide-react';
import { useState } from 'react';
import { useTaskContext } from '../context/TaskContext';
import {
  BREAK_DURATION,
  WORK_DURATION,
  formatTime,
  useTimer,
} from '../context/TimerContext';

const RADIUS = 88;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function FocusTimer() {
  const { tasks } = useTaskContext();
  const {
    secondsLeft, isRunning, mode, sessions, focusTaskTitle,
    start, pause, reset, switchMode, setFocusTask,
  } = useTimer();

  const [selectedTaskId, setSelectedTaskId] = useState('');

  const totalDuration = mode === 'work' ? WORK_DURATION : BREAK_DURATION;
  const progress      = secondsLeft / totalDuration;
  const dashOffset    = CIRCUMFERENCE * (1 - progress);

  const incompleteTasks = tasks.filter((t) => t.status !== 'completed');

  const handleTaskSelect = (id: string) => {
    setSelectedTaskId(id);
    const task = tasks.find((t) => t.id === id);
    setFocusTask(task?.title ?? '');
  };

  const ringColor = mode === 'work' ? '#6847db' : '#10b981';

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-ink">Focus Timer</h1>
        <p className="text-sm text-muted mt-0.5">Stay focused with the Pomodoro technique</p>
      </div>

      {/* Mode switcher */}
      <div className="flex gap-2 p-1 bg-page rounded-xl w-fit border border-line">
        <button
          onClick={() => switchMode('work')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === 'work' ? 'bg-white text-primary shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          Focus — 25 min
        </button>
        <button
          onClick={() => switchMode('break')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === 'break' ? 'bg-white text-emerald-600 shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          Break — 5 min
        </button>
      </div>

      {/* Timer card */}
      <div className={`rounded-3xl p-8 flex flex-col items-center gap-6 border border-line ${
        mode === 'work' ? 'bg-primary-soft' : 'bg-emerald-50'
      }`}>
        {/* SVG Ring */}
        <div className="relative">
          <svg width="220" height="220" className="-rotate-90">
            <circle cx="110" cy="110" r={RADIUS} fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle
              cx="110" cy="110" r={RADIUS}
              fill="none"
              stroke={ringColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold text-ink tabular-nums">
              {formatTime(secondsLeft)}
            </span>
            <span className={`text-sm font-medium mt-1 ${mode === 'work' ? 'text-primary' : 'text-emerald-600'}`}>
              {mode === 'work' ? 'Focus' : 'Break'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={reset}
            className="p-3 rounded-xl bg-white/70 hover:bg-white text-muted hover:text-ink transition-colors shadow-sm"
            aria-label="Reset timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={isRunning ? pause : start}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl text-white font-semibold text-sm shadow-md transition-colors ${
              mode === 'work' ? 'bg-primary hover:bg-primary-dark' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isRunning
              ? <><Pause className="w-5 h-5" /> Pause</>
              : <><Play  className="w-5 h-5" /> Start</>
            }
          </button>

          <div className="p-3 rounded-xl bg-white/70 shadow-sm flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold text-ink">{sessions}</span>
          </div>
        </div>

        {focusTaskTitle && (
          <div className="flex items-center gap-2 px-4 py-2 bg-white/80 rounded-xl text-sm text-ink shadow-sm">
            <Target className="w-4 h-4 shrink-0 text-primary" />
            <span className="truncate max-w-xs font-medium">{focusTaskTitle}</span>
          </div>
        )}
      </div>

      {/* Task selector */}
      <div className="bg-white rounded-2xl border border-line shadow-sm p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-ink">Focus on a task</h3>
        </div>

        {incompleteTasks.length === 0 ? (
          <p className="text-sm text-muted">No incomplete tasks. Create one first.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {incompleteTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => handleTaskSelect(task.id)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                  selectedTaskId === task.id
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-line hover:border-primary hover:bg-primary-soft text-ink'
                }`}
              >
                <p className="font-medium truncate">{task.title}</p>
                {task.description && (
                  <p className="text-xs text-muted mt-0.5 truncate">{task.description}</p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="bg-white rounded-2xl border border-line shadow-sm p-5">
        <h3 className="text-sm font-semibold text-ink mb-3">How Pomodoro works</h3>
        <ol className="space-y-2">
          {[
            'Pick a task to focus on.',
            'Start the 25-minute focus timer.',
            'Work until the timer rings.',
            'Take a 5-minute break.',
            'Every 4 sessions, take a longer break.',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-muted">
              <span className="w-5 h-5 rounded-full bg-primary-soft text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
