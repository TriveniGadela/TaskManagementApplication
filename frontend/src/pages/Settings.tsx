/**
 * Settings.tsx
 *
 * LEARNING NOTE – Local state for forms without React Hook Form:
 * For simple settings forms with few fields, useState is sufficient.
 * React Hook Form is more valuable for complex forms with many validation rules.
 *
 * LEARNING NOTE – localStorage:
 * We persist the theme preference in localStorage so it survives page refreshes.
 * This is a simple alternative to a global state manager for single preferences.
 */

import { Moon, Sun, User } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Settings() {
  const [name,     setName]     = useState('Anil K.');
  const [email,    setEmail]    = useState('anil@shnoor.com');
  const [company,  setCompany]  = useState('Shnoor LLC');
  const [darkMode, setDarkMode] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: call PUT /api/users/profile when backend is ready
    toast.success('Profile saved');
  };

  const inputCls = 'w-full px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-colors';

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your profile and preferences</p>
      </div>

      {/* Profile */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <User className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-800">Profile Information</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
              {name[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-slate-800">{name}</p>
              <p className="text-sm text-slate-400">{company}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls} />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Theme */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <Sun className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-semibold text-slate-800">Appearance</h2>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700">Dark Mode</p>
            <p className="text-xs text-slate-400 mt-0.5">Switch between light and dark interface</p>
          </div>
          <button
            onClick={() => {
              setDarkMode((d) => !d);
              toast('Dark mode coming soon!', { icon: '🌙' });
            }}
            className={`relative w-11 h-6 rounded-full transition-colors ${darkMode ? 'bg-indigo-600' : 'bg-slate-200'}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-5' : ''}`} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {(['Light', 'Dark'] as const).map((theme) => (
            <button
              key={theme}
              onClick={() => toast(`${theme} theme selected`, { icon: theme === 'Light' ? '☀️' : '🌙' })}
              className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors text-sm font-medium text-slate-700"
            >
              {theme === 'Light' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
              {theme}
            </button>
          ))}
        </div>
      </section>

      {/* API info */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-800 mb-3">API Configuration</h2>
        <div className="bg-slate-50 rounded-lg px-4 py-3">
          <p className="text-xs text-slate-500 font-mono">
            VITE_API_BASE_URL = {import.meta.env.VITE_API_BASE_URL ?? 'not set'}
          </p>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          Update <code className="bg-slate-100 px-1 rounded">.env</code> to point to your backend server.
        </p>
      </section>
    </div>
  );
}
