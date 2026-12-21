/**
 * AuthContext.tsx
 * Provides global authentication state and actions to the entire app.
 * 
 * Features:
 * - Stores user profile and JWT token in localStorage
 * - Automatically restores session on page refresh
 * - Handles login, register, logout, and profile update
 * - Listens for token expiry events and clears session automatically
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import type {
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  UserProfile,
} from '../types/auth';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<UserProfile>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Read stored user profile from localStorage.
 * Returns null if not found or JSON is invalid.
 */
function readStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

/**
 * AuthProvider — wraps the app and provides auth state to all children.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Initialize token and user from localStorage for session persistence
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<UserProfile | null>(() => readStoredUser());
  const [loading, setLoading] = useState<boolean>(() => Boolean(localStorage.getItem('token')));

  /**
   * Save user and token to both state and localStorage.
   */
  const persistSession = useCallback((nextUser: UserProfile, nextToken: string) => {
    localStorage.setItem('token', nextToken);
    localStorage.setItem('user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  /**
   * Remove user and token from state and localStorage (logout).
   */
  const clearSession = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  /**
   * Fetch latest user profile from backend using stored token.
   * Called on app load to verify token is still valid.
   */
  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    try {
      const profile = await authService.getMe();
      localStorage.setItem('user', JSON.stringify(profile));
      setUser(profile);
    } catch {
      // Token is invalid or expired — clear session
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  // On mount, verify token by fetching user profile from backend
  useEffect(() => {
    if (token) {
      void refreshProfile();
    } else {
      setLoading(false);
    }
  }, [token, refreshProfile]);

  // Listen for token expiry events dispatched by the Axios interceptor
  useEffect(() => {
    const handleExpired = () => {
      clearSession();
      toast.error('Your session expired. Please sign in again.');
    };
    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [clearSession]);

  /**
   * Login — calls auth API and persists session on success.
   */
  const login = useCallback(
    async (payload: LoginPayload) => {
      const data = await authService.login(payload);
      persistSession(data.user, data.token);
    },
    [persistSession]
  );

  /**
   * Register — calls auth API and persists session on success.
   */
  const register = useCallback(
    async (payload: RegisterPayload) => {
      const data = await authService.register(payload);
      persistSession(data.user, data.token);
    },
    [persistSession]
  );

  /**
   * Logout — calls backend logout endpoint and clears local session.
   */
  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem('token')) {
        await authService.logout();
      }
    } catch {
      // Ignore network errors during logout; clear local session regardless
    } finally {
      clearSession();
    }
  }, [clearSession]);

  /**
   * Update profile — calls API and updates local user state.
   */
  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    const updated = await authService.updateProfile(payload);
    localStorage.setItem('user', JSON.stringify(updated));
    setUser(updated);
    return updated;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * useAuth — custom hook to access auth context.
 * Must be used inside <AuthProvider>.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
