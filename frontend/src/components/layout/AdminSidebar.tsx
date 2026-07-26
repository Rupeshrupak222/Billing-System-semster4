import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Package, FileText, CreditCard,
  Receipt, BarChart3, Settings, X, GraduationCap,
  Warehouse, ShoppingCart, UserCog, LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface AdminSidebarProps { isOpen: boolean; onClose: () => void; }

const navItems = [
  { path: '/admin/dashboard',      label: 'Dashboard',      icon: LayoutDashboard },
  { path: '/admin/customers',      label: 'Customers',      icon: Users },
  { path: '/admin/products',       label: 'Products',       icon: Package },
  { path: '/admin/invoices',       label: 'Invoices',       icon: FileText },
  { path: '/admin/payments',       label: 'Payments',       icon: CreditCard },
  { path: '/admin/expenses',       label: 'Expenses',       icon: Receipt },
  { path: '/admin/inventory',      label: 'Inventory',      icon: Warehouse },
  { path: '/admin/purchase',       label: 'Purchase',       icon: ShoppingCart },
  { path: '/admin/school-billing', label: 'School Billing', icon: GraduationCap },
  { path: '/admin/reports',        label: 'Reports',        icon: BarChart3 },
  { path: '/admin/staff',          label: 'Staff',          icon: UserCog },
  { path: '/admin/settings',       label: 'Settings',       icon: Settings },
];

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={onClose} />}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-52 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transition-transform duration-200 md:relative md:translate-x-0 shadow-lg',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 border-b border-gray-200 dark:border-gray-700 px-5">
          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full flex-shrink-0 ring-2 ring-adyapan-300/50 shadow-lg">
            <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
          </div>
          <span className="text-[13px] font-black tracking-widest text-gray-800 dark:text-gray-100">ADYAPAN</span>
          <button onClick={onClose} className="ml-auto text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors md:hidden">
            <X size={15} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-3">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} onClick={onClose}
              className={({ isActive }) => cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-adyapan-600 to-adyapan-500 text-white font-semibold shadow-md'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-adyapan-700 dark:hover:text-adyapan-400'
              )}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-3">
          <button onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-gray-500 dark:text-gray-400 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400">
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
