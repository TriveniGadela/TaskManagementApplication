/**
 * App.tsx
 *
 * LEARNING NOTE – React Router DOM:
 * `BrowserRouter` enables URL-based navigation using the browser's History API.
 * `Routes` is the container for all route definitions.
 * `Route` maps a URL path to a component.
 *
 * The `AppShell` route uses `<Outlet />` to render child routes inside the layout.
 * This means every page automatically gets the sidebar without repeating it.
 *
 * `<Toaster />` from react-hot-toast renders toast notifications globally.
 * Any component can call toast.success() or toast.error() and it appears here.
 */

import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import { TaskProvider } from './context/TaskContext';
import { TimerProvider } from './context/TimerContext';
import CalendarPage from './pages/Calendar';
import Dashboard from './pages/Dashboard';
import FocusTimer from './pages/FocusTimer';
import KanbanBoard from './pages/KanbanBoard';
import MyTasks from './pages/MyTasks';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <TaskProvider>
        <TimerProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { borderRadius: '12px', fontSize: '14px' },
              success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
            }}
          />
          <Routes>
            <Route element={<AppShell />}>
              <Route index         element={<Dashboard />} />
              <Route path="tasks"    element={<MyTasks />} />
              <Route path="kanban"   element={<KanbanBoard />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="timer"    element={<FocusTimer />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </TimerProvider>
      </TaskProvider>
    </BrowserRouter>
  );
}
