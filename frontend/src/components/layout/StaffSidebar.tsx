import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Warehouse, UserCircle, LogOut, X, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface StaffSidebarProps { isOpen: boolean; onClose: () => void; }

const navItems = [
  { path: '/staff/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
  { path: '/staff/customers',  label: 'Customers',  icon: Users },
  { path: '/staff/invoices',   label: 'Invoices',   icon: FileText },
  { path: '/staff/inventory',  label: 'Inventory',  icon: Warehouse },
  { path: '/staff/profile',    label: 'My Profile', icon: UserCircle },
];

export default function StaffSidebar({ isOpen, onClose }: StaffSidebarProps) {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/staff/login');
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={onClose} />
      )}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-card border-r border-border transition-transform duration-200 ease-in-out md:relative md:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900">
              <UserCheck size={16} className="text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <span className="text-lg font-bold text-foreground">Adyapan</span>
              <span className="ml-2 rounded bg-green-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-green-600 dark:text-green-400">
                STAFF
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors md:hidden">
            <X size={15} />
          </button>
        </div>

        {/* Nav */}
        <nav className="mt-4 flex flex-col gap-1 px-3 flex-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) => cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive 
                  ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
