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
        'fixed inset-y-0 left-0 z-50 flex w-52 flex-col border-r backdrop-blur-sm transition-transform duration-200 md:relative md:translate-x-0',
        'bg-card border-border',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'shadow-lg'
      )}>
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 border-b border-border px-5">
          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full flex-shrink-0 ring-2 ring-orange-300/50 shadow-lg">
            <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
          </div>
          <span className="text-[13px] font-black tracking-widest text-foreground">ADYAPAN</span>
          <button onClick={onClose} className="ml-auto text-muted-foreground hover:text-foreground transition-colors md:hidden">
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
                  ? 'bg-gradient-to-r from-orange-600/80 to-orange-500/60 text-white font-semibold shadow-lg hover:shadow-xl'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-muted hover:text-orange-700 dark:hover:text-orange-400 hover:shadow-md'
              )}>
              <Icon size={16} className={undefined} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="border-t border-border p-3">
          <button onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-gray-600 dark:text-gray-300 transition-all duration-200 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 hover:shadow-md">
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
