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
        <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={onClose} />
      )}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-52 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-transform duration-200 md:relative md:translate-x-0 shadow-lg',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 border-b border-gray-200 dark:border-gray-700 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-adyapan-500 to-adyapan-600 text-white">
            <UserCheck size={16} />
          </div>
          <span className="text-[13px] font-black tracking-widest text-gray-800 dark:text-gray-100">ADYAPAN</span>
          <span className="ml-auto rounded bg-adyapan-100 px-1.5 py-0.5 text-[10px] font-bold text-adyapan-700 dark:bg-adyapan-900/40 dark:text-adyapan-300">STAFF</span>
          <button onClick={onClose} className="ml-1 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors md:hidden">
            <X size={15} />
          </button>
        </div>

        {/* Nav */}
        <nav className="mt-4 flex flex-1 flex-col gap-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) => cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-adyapan-600 to-adyapan-500 text-white font-semibold shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-adyapan-700 dark:hover:text-adyapan-400'
              )}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-500 dark:text-gray-400 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
