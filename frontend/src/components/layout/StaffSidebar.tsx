import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FileText,
  CreditCard,
  X,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StaffSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { path: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/staff/products', label: 'Products', icon: Package },
  { path: '/staff/invoices', label: 'Invoices', icon: FileText },
  { path: '/staff/payments', label: 'Payments', icon: CreditCard },
];

export default function StaffSidebar({ isOpen, onClose }: StaffSidebarProps) {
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
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-adyapan-800 transition-transform duration-200 ease-in-out md:relative md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white">
              <User size={16} className="text-adyapan-800" />
            </div>
            <div>
              <span className="text-lg font-bold text-white">Adyapan</span>
              <span className="ml-2 rounded bg-green-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-green-400">
                STAFF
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
