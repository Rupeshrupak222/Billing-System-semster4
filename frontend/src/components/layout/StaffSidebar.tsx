import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, FileText, CreditCard, X, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface StaffSidebarProps { isOpen: boolean; onClose: () => void; }

const navItems = [
  { path: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/staff/products',  label: 'Products',  icon: Package },
  { path: '/staff/invoices',  label: 'Invoices',  icon: FileText },
  { path: '/staff/payments',  label: 'Payments',  icon: CreditCard },
];

export default function StaffSidebar({ isOpen, onClose }: StaffSidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={onClose} />}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-52 flex-col border-r-2 border-black/80 bg-gradient-to-b from-white/20 via-white/15 to-white/10 backdrop-blur-2xl transition-transform duration-200 md:relative md:translate-x-0',
        'shadow-[2px_0_15px_rgba(0,0,0,0.3)]',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex h-14 items-center gap-2.5 border-b border-white/20 px-5 backdrop-blur-sm">
          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full flex-shrink-0 ring-2 ring-violet-300/50 shadow-lg">
            <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
          </div>
          <span className="text-[13px] font-black tracking-widest text-gray-900">ADYAPAN</span>
          <button onClick={onClose} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors md:hidden">
            <X size={15} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-3">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} onClick={onClose}
              className={({ isActive }) => cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-violet-600/80 to-violet-500/60 text-white font-semibold shadow-lg hover:shadow-xl backdrop-blur-sm'
                  : 'text-gray-700 hover:bg-white/30 hover:text-violet-700 hover:shadow-md backdrop-blur-sm'
              )}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/20 p-3 backdrop-blur-sm">
          <button onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-gray-600 transition-all duration-200 hover:bg-red-100/40 hover:text-red-600 hover:shadow-md backdrop-blur-sm">
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
