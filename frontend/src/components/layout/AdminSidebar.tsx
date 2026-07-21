import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  FileText,
  CreditCard,
  Receipt,
  BarChart3,
  Settings,
  X,
  GraduationCap,
  Warehouse,
  ShoppingCart,
  UserCog,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/customers', label: 'Customers', icon: Users },
  { path: '/admin/products', label: 'Products', icon: Package },
  { path: '/admin/invoices', label: 'Invoices', icon: FileText },
  { path: '/admin/payments', label: 'Payments', icon: CreditCard },
  { path: '/admin/expenses', label: 'Expenses', icon: Receipt },
  { path: '/admin/inventory', label: 'Inventory', icon: Warehouse },
  { path: '/admin/purchase', label: 'Purchase', icon: ShoppingCart },
  { path: '/admin/school-billing', label: 'School Billing', icon: GraduationCap },
  { path: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { path: '/admin/staff', label: 'Staff Management', icon: UserCog },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-slate-900 transition-transform duration-200 ease-in-out md:relative md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
              <Shield size={16} className="text-slate-900" />
            </div>
            <div>
              <span className="text-lg font-bold text-white">Adyapan</span>
              <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                ADMIN
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-white md:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="mt-4 flex flex-col gap-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-white/70 hover:bg-white/5 hover:text-white'
                )
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
