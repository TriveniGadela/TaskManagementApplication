/**
 * TimerContext.tsx
 *
 * LEARNING NOTE – Why Context for the timer?
 * The timer must keep counting even when you navigate to Dashboard or Tasks.
 * If we put the timer state inside the FocusTimer page component, it would
 * reset every time you leave that page. Context lives outside all pages,
 * so the countdown continues regardless of which page is active.
 *
 * LEARNING NOTE – useRef for the interval:
 * We store the setInterval ID in a useRef, NOT useState. Why?
 * Because updating a ref does NOT cause a re-render. The interval just
 * needs to be stored so we can clear it later — we don't need the UI
 * to re-render when it changes.
 *
 * LEARNING NOTE – useEffect cleanup:
 * The return function inside useEffect runs when the component unmounts
 * or before the effect runs again. We use it to clear the interval so
 * it doesn't keep running after the provider is gone.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import toast from 'react-hot-toast';

// ─── Constants ─────────────────────────────────────────────────────────────────
export const WORK_DURATION  = 25 * 60; // 25 minutes in seconds
export const BREAK_DURATION =  5 * 60; //  5 minutes in seconds

// ─── Types ─────────────────────────────────────────────────────────────────────
export type TimerMode = 'work' | 'break';

interface TimerContextValue {
  secondsLeft: number;
  isRunning: boolean;
  mode: TimerMode;
  sessions: number;          // completed work sessions
  focusTaskTitle: string;    // which task is being focused on
  start: () => void;
  pause: () => void;
  reset: () => void;
  switchMode: (mode: TimerMode) => void;
  setFocusTask: (title: string) => void;
}

const TimerContext = createContext<TimerContextValue | null>(null);

// ─── Provider ──────────────────────────────────────────────────────────────────
export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [secondsLeft,    setSecondsLeft]    = useState(WORK_DURATION);
  const [isRunning,      setIsRunning]      = useState(false);
  const [mode,           setMode]           = useState<TimerMode>('work');
  const [sessions,       setSessions]       = useState(0);
  const [focusTaskTitle, setFocusTaskTitle] = useState('');

  // useRef stores the interval ID without triggering re-renders
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Tick every second when running ──────────────────────────────────────────
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Session complete
          clearInterval(intervalRef.current!);
          setIsRunning(false);

          if (mode === 'work') {
            setSessions((s) => s + 1);
            toast.success('Work session complete! Take a 5-minute break.', { duration: 5000 });
            setMode('break');
            return BREAK_DURATION;
          } else {
            toast('Break over! Ready to focus?', { icon: '💪', duration: 5000 });
            setMode('work');
            return WORK_DURATION;
          }
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup: clear the interval when isRunning becomes false or effect re-runs
    return () => clearInterval(intervalRef.current!);
  }, [isRunning, mode]);

  const start = useCallback(() => setIsRunning(true),  []);
  const pause = useCallback(() => setIsRunning(false), []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(mode === 'work' ? WORK_DURATION : BREAK_DURATION);
  }, [mode]);

  const switchMode = useCallback((newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(newMode === 'work' ? WORK_DURATION : BREAK_DURATION);
  }, []);

  const setFocusTask = useCallback((title: string) => {
    setFocusTaskTitle(title);
  }, []);

  return (
    <TimerContext.Provider value={{
      secondsLeft, isRunning, mode, sessions, focusTaskTitle,
      start, pause, reset, switchMode, setFocusTask,
    }}>
      {children}
    </TimerContext.Provider>
  );
}

// ─── Consumer hook ─────────────────────────────────────────────────────────────
export function useTimer(): TimerContextValue {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useTimer must be used inside <TimerProvider>');
  return ctx;
}

// ─── Shared helper ─────────────────────────────────────────────────────────────
// Converts raw seconds into "MM:SS" display string.
// e.g. 1500 → "25:00",  90 → "01:30"
export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
