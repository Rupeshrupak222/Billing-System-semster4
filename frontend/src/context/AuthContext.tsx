import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login:       (email: string, password: string) => Promise<User>;
  adminLogin:  (email: string, password: string) => Promise<User>;
  staffLogin:  (email: string, password: string) => Promise<User>;
  register:    (data: RegisterData) => Promise<void>;
  logout:      () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]         = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) { fetchUser(); } else { setIsLoading(false); }
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    } finally {
      setIsLoading(false);
    }
  };

  const _saveAndReturn = (accessToken: string, refreshToken: string, userData: User): User => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setUser(userData);
    return userData;
  };

  // Generic login (kept for backward compat)
  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.post('/auth/login', { email, password });
    const { accessToken, refreshToken, user: u } = res.data;
    return _saveAndReturn(accessToken, refreshToken, u);
  };

  // Admin-specific login — backend enforces admin role
  const adminLogin = async (email: string, password: string): Promise<User> => {
    const res = await api.post('/auth/admin-login', { email, password });
    const { accessToken, refreshToken, user: u } = res.data;
    return _saveAndReturn(accessToken, refreshToken, u);
  };

  // Staff-specific login — backend enforces staff role
  const staffLogin = async (email: string, password: string): Promise<User> => {
    const res = await api.post('/auth/staff-login', { email, password });
    const { accessToken, refreshToken, user: u } = res.data;
    return _saveAndReturn(accessToken, refreshToken, u);
  };

  const register = async (data: RegisterData) => {
    const res = await api.post('/auth/register', data);
    const { accessToken, refreshToken, user: u } = res.data;
    _saveAndReturn(accessToken, refreshToken, u);
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, adminLogin, staffLogin, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
