import { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import api from '@/lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  companyId: string;
  avatar?: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  companyName: string;
  phone: string;
}

interface LoginResult {
  user: User;
  requireSessionConfirmation?: never;
}

interface SessionConfirmationResult {
  requireSessionConfirmation: true;
  message: string;
  user: User;
}

type LoginResponse = LoginResult | SessionConfirmationResult;

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login:       (email: string, password: string, forceLogin?: boolean) => Promise<LoginResponse>;
  adminLogin:  (email: string, password: string, forceLogin?: boolean) => Promise<LoginResponse>;
  staffLogin:  (email: string, password: string, forceLogin?: boolean) => Promise<LoginResponse>;
  register:    (data: RegisterData) => Promise<void>;
  logout:      () => void;
  forceLogoutMessage: string | null;
  clearForceLogoutMessage: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const IDLE_TIMEOUT = 15 * 60 * 1000; // 15 minutes

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [forceLogoutMessage, setForceLogoutMessage] = useState<string | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Initialize: check existing session ────────────────────
  useEffect(() => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      fetchUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  // ── Force logout listener ─────────────────────────────────
  useEffect(() => {
    const handleForceLogout = () => {
      setUser(null);
      setForceLogoutMessage('Session ended. You have been logged in on another device.');
      _stopIdleTimer();
    };

    window.addEventListener('force-logout', handleForceLogout);
    return () => window.removeEventListener('force-logout', handleForceLogout);
  }, []);

  // ── Idle timeout: reset on user activity ──────────────────
  const _resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = setTimeout(() => {
      // Idle timeout reached — auto logout
      _performLogout();
    }, IDLE_TIMEOUT);
  }, []);

  const _startIdleTimer = useCallback(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach((event) => {
      document.addEventListener(event, _resetIdleTimer, { passive: true });
    });
    _resetIdleTimer();
  }, [_resetIdleTimer]);

  const _stopIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach((event) => {
      document.removeEventListener(event, _resetIdleTimer);
    });
  }, [_resetIdleTimer]);

  // Start/stop idle timer based on auth state
  useEffect(() => {
    if (user) {
      _startIdleTimer();
    } else {
      _stopIdleTimer();
    }
    return () => _stopIdleTimer();
  }, [user, _startIdleTimer, _stopIdleTimer]);

  // ── Fetch current user ────────────────────────────────────
  const fetchUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      sessionStorage.removeItem('accessToken');
      sessionStorage.removeItem('refreshToken');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Save tokens and set user ──────────────────────────────
  const _saveAndReturn = (accessToken: string, refreshToken: string, userData: User): LoginResult => {
    sessionStorage.setItem('accessToken', accessToken);
    sessionStorage.setItem('refreshToken', refreshToken);
    setUser(userData);
    return { user: userData };
  };

  // ── Handle login response (session confirmation or success) ─
  const _handleLoginResponse = (data: any): LoginResponse => {
    if (data.requireSessionConfirmation) {
      return {
        requireSessionConfirmation: true,
        message: data.message,
        user: data.user,
      };
    }
    return _saveAndReturn(data.accessToken, data.refreshToken, data.user);
  };

  // ── Login methods ─────────────────────────────────────────
  const login = async (email: string, password: string, forceLogin?: boolean): Promise<LoginResponse> => {
    const res = await api.post('/auth/login', { email, password, forceLogin });
    return _handleLoginResponse(res.data);
  };

  const adminLogin = async (email: string, password: string, forceLogin?: boolean): Promise<LoginResponse> => {
    const res = await api.post('/auth/admin-login', { email, password, forceLogin });
    return _handleLoginResponse(res.data);
  };

  const staffLogin = async (email: string, password: string, forceLogin?: boolean): Promise<LoginResponse> => {
    const res = await api.post('/auth/staff-login', { email, password, forceLogin });
    return _handleLoginResponse(res.data);
  };

  const register = async (data: RegisterData) => {
    const res = await api.post('/auth/register', data);
    const { accessToken, refreshToken, user: u } = res.data;
    _saveAndReturn(accessToken, refreshToken, u);
  };

  // ── Logout ────────────────────────────────────────────────
  const _performLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore — best effort
    }
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    setUser(null);
    _stopIdleTimer();
    window.location.href = '/admin/login';
  };

  const logout = () => {
    _performLogout();
  };

  const clearForceLogoutMessage = () => setForceLogoutMessage(null);

  return (
    <AuthContext.Provider
      value={{
        user, isLoading, isAuthenticated: !!user,
        login, adminLogin, staffLogin, register, logout,
        forceLogoutMessage, clearForceLogoutMessage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
