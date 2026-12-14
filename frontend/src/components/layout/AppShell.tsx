/**
 * AppShell.tsx
 *
 * LEARNING NOTE – Layout composition:
 * AppShell is the "frame" of the app. It holds the sidebar and the main
 * content area. Every page is rendered inside the <main> via React Router's
 * <Outlet /> component.
 *
 * useState manages whether the mobile sidebar is open or closed.
 * The Menu button in the topbar toggles it.
 */

import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

const PAGE_TITLES: Record<string, string> = {
  '/':         'Dashboard',
  '/tasks':    'My Tasks',
  '/kanban':   'Task Board',
  '/calendar': 'Calendar',
  '/settings': 'Settings',
};

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] ?? 'TaskFlow';

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar – mobile only */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-100 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold text-slate-800">{title}</span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
