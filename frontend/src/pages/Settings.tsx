/**
 * Settings.tsx
 */

import { KeyRound, Moon, Shield, Sun, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import type { AccountStatus, UserProfile, UserRole } from '../types/auth';

export default function Settings() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [company, setCompany] = useState(user?.company ?? 'Shnoor LLC');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? '');
  const [darkMode, setDarkMode] = useState(user?.themePreference === 'dark');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [teamUsers, setTeamUsers] = useState<UserProfile[]>([]);
  const [loadingTeam, setLoadingTeam] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.fullName);
      setEmail(user.email);
      setCompany(user.company);
      setJobTitle(user.jobTitle ?? '');
      setDarkMode(user.themePreference === 'dark');
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'ADMIN' || user?.role === 'MANAGER') {
      setLoadingTeam(true);
      userService
        .listUsers()
        .then(setTeamUsers)
        .catch(() => {})
        .finally(() => setLoadingTeam(false));
    }
  }, [user?.role]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({
        fullName: name,
        email,
        company,
        jobTitle,
        themePreference: darkMode ? 'dark' : 'light',
      });
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleThemeSelect = async (nextDark: boolean) => {
    setDarkMode(nextDark);
    try {
      await updateProfile({ themePreference: nextDark ? 'dark' : 'light' });
      toast.success(`${nextDark ? 'Dark' : 'Light'} theme preference saved`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update theme');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      const updated = await userService.updateRole(userId, role);
      setTeamUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      toast.success('User role updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update role');
    }
  };

  const handleStatusChange = async (userId: string, status: AccountStatus) => {
    try {
      const updated = await userService.updateStatus(userId, status);
      setTeamUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      toast.success('User status updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const inputCls =
    'w-full px-3 py-2 rounded-lg border border-line text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-ink';

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-ink">Settings</h1>
        <p className="text-sm text-muted mt-0.5">Manage your profile and preferences</p>
      </div>

      {/* Profile */}
      <section className="bg-white rounded-2xl border border-line shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <User className="w-5 h-5 text-primary" />
          <h2 className="text-base font-semibold text-ink">Profile Information</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white text-2xl font-bold">
              {name[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="font-semibold text-ink">{name}</p>
              <p className="text-sm text-muted">
                {company} {user?.role ? `· ${user.role}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Full Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Company</label>
              <input value={company} onChange={(e) => setCompany(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Job Title</label>
              <input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Software Engineer"
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark disabled:opacity-60 transition-colors"
            >
              {savingProfile ? 'Saving…' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Change Password */}
      <section className="bg-white rounded-2xl border border-line shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <KeyRound className="w-5 h-5 text-primary" />
          <h2 className="text-base font-semibold text-ink">Change Password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2 bg-ink text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-60 transition-colors"
            >
              {savingPassword ? 'Updating…' : 'Update Password'}
            </button>
          </div>
        </form>
      </section>

      {/* Appearance */}
      <section className="bg-white rounded-2xl border border-line shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <Sun className="w-5 h-5 text-primary" />
          <h2 className="text-base font-semibold text-ink">Appearance</h2>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-ink">Dark Mode</p>
            <p className="text-xs text-muted mt-0.5">Switch between light and dark interface preference</p>
          </div>
          <button
            type="button"
            onClick={() => void handleThemeSelect(!darkMode)}
            className={`relative w-11 h-6 rounded-full transition-colors ${darkMode ? 'bg-primary' : 'bg-page border border-line'}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-5' : ''}`}
            />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {(['Light', 'Dark'] as const).map((theme) => {
            const isSelected = (theme === 'Dark') === darkMode;
            return (
              <button
                key={theme}
                type="button"
                onClick={() => void handleThemeSelect(theme === 'Dark')}
                className={`flex items-center gap-2 p-3 rounded-xl border transition-colors text-sm font-medium ${
                  isSelected
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-line hover:border-primary hover:bg-primary-soft text-ink'
                }`}
              >
                {theme === 'Light' ? (
                  <Sun className="w-4 h-4 text-amber-500" />
                ) : (
                  <Moon className="w-4 h-4 text-primary" />
                )}
                {theme}
              </button>
            );
          })}
        </div>
      </section>

      {/* Team Management */}
      {(user?.role === 'ADMIN' || user?.role === 'MANAGER') && (
        <section className="bg-white rounded-2xl border border-line shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-base font-semibold text-ink">Team Management</h2>
          </div>

          {loadingTeam ? (
            <p className="text-sm text-muted">Loading team members…</p>
          ) : (
            <div className="divide-y divide-line">
              {teamUsers.map((member) => (
                <div key={member.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{member.fullName}</p>
                    <p className="text-xs text-muted">{member.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      disabled={user.role !== 'ADMIN'}
                      value={member.role}
                      onChange={(e) => void handleRoleChange(member.id, e.target.value as UserRole)}
                      className="px-2.5 py-1 rounded-lg border border-line text-xs bg-white text-ink"
                    >
                      <option value="EMPLOYEE">EMPLOYEE</option>
                      <option value="MANAGER">MANAGER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <select
                      disabled={user.role !== 'ADMIN'}
                      value={member.status}
                      onChange={(e) => void handleStatusChange(member.id, e.target.value as AccountStatus)}
                      className="px-2.5 py-1 rounded-lg border border-line text-xs bg-white text-ink"
                    >
                      <option value="active">active</option>
                      <option value="inactive">inactive</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* API Configuration */}
      <section className="bg-white rounded-2xl border border-line shadow-sm p-6">
        <h2 className="text-base font-semibold text-ink mb-3">API Configuration</h2>
        <div className="bg-page rounded-lg px-4 py-3 border border-line">
          <p className="text-xs text-muted font-mono">
            VITE_API_BASE_URL = {import.meta.env.VITE_API_BASE_URL ?? 'not set'}
          </p>
        </div>
        <p className="text-xs text-muted mt-2">
          Update <code className="bg-page px-1 rounded border border-line">.env</code> to point to your backend server.
        </p>
      </section>
    </div>
  );
}
