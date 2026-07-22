import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ADMIN_ROLES = ['OWNER', 'ADMIN'];

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-adyapan border-t-transparent" />
      </div>
    );
  }

  // Not logged in → send to appropriate login page
  if (!isAuthenticated) {
    const isAdminPath = location.pathname.startsWith('/admin');
    return <Navigate to={isAdminPath ? '/admin/login' : '/staff/login'} replace />;
  }

  // Wrong role → redirect to own dashboard
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    if (ADMIN_ROLES.includes(user.role)) {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/staff/dashboard" replace />;
  }

  return <>{children}</>;
}
