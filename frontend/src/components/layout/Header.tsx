import { useState, useEffect, useRef, FC, useCallback } from 'react';
import { Menu, Bell, Moon, Sun, LogOut, Package, CreditCard, FileText, X, User, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { productApi, invoiceApi, paymentApi, notificationApi } from '@/lib/api'; // Assuming notificationApi exists
import { formatCurrency, formatDate } from '@/lib/utils';

// Custom hook to handle clicks outside a component
function useOnClickOutside(ref: React.RefObject<HTMLElement>, handler: (event: MouseEvent | TouchEvent) => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler(event);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

// Basic types for API responses to avoid using `any`
interface Product { id: string; name: string; stock: number; lowStockThreshold: number; }
interface Invoice { id: string; status: 'PENDING' | 'OVERDUE' | 'PAID'; invoiceNumber: string; customer?: { name: string }; total: number; createdAt: string; }
interface Payment { id: string; amount: number; method: string; customer?: { name: string }; createdAt: string; }

interface ApiResponse<T> {
  data?: {
    data?: T[];
  } | T[];
}

interface HeaderProps {
  onMenuClick: () => void;
}

interface NotificationItem {
  id: string;
  type: 'low_stock' | 'invoice' | 'payment';
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const Header: FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const panelRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(panelRef, () => setShowNotifications(false));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const fetchNotifications = useCallback(async () => {
    // In a real app, you'd fetch notifications from a dedicated endpoint.
    // For now, we'll generate them from other data sources.
    // Also, the "read" status should come from the backend.
    const notes: NotificationItem[] = [];
    try {
      const results = await Promise.allSettled([
        productApi.getAll({ limit: '200' }),
        invoiceApi.getAll(),
        paymentApi.getAll({ limit: '5' }),
      ]);

      const [prodRes, invRes, payRes] = results;

      if (prodRes.status === 'fulfilled') {
        const responseData = (prodRes.value as ApiResponse<Product>).data;
        const products = (Array.isArray(responseData) ? responseData : responseData?.data) ?? [];
        products.filter((p) => p.stock <= p.lowStockThreshold).slice(0, 5).forEach((p) => {
          notes.push({ id: 'ls-' + p.id, type: 'low_stock', title: 'Low Stock Alert', body: `${p.name} has only ${p.stock} left`, time: 'Now', read: false });
        });
      }
      if (invRes.status === 'fulfilled') {
        const responseData = (invRes.value as ApiResponse<Invoice>).data;
        const invoices = (Array.isArray(responseData) ? responseData : responseData?.data) ?? [];
        invoices.filter((inv) => inv.status === 'PENDING' || inv.status === 'OVERDUE').slice(0, 3).forEach((inv) => {
          notes.push({ id: 'inv-' + inv.id, type: 'invoice', title: inv.status === 'OVERDUE' ? 'Overdue Invoice' : 'Pending Invoice', body: `${inv.invoiceNumber} - ${inv.customer?.name || 'N/A'} - ${formatCurrency(inv.total)}`, time: formatDate(inv.createdAt), read: false });
        });
      }
      if (payRes.status === 'fulfilled') {
        const responseData = (payRes.value as ApiResponse<Payment>).data;
        const payments = (Array.isArray(responseData) ? responseData : responseData?.data) ?? [];
        payments.slice(0, 3).forEach((p) => {
          notes.push({ id: 'pay-' + p.id, type: 'payment', title: 'Payment Received', body: `${formatCurrency(p.amount)} via ${p.method}${p.customer?.name ? ` from ${p.customer.name}` : ''}`, time: formatDate(p.createdAt), read: false });
        });
      }
      setNotifications(notes);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      // Optionally, show an error message to the user
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  // Optimistically update UI and then call API
  const markRead = useCallback((id: string) => {
    if (readIds.has(id)) return; // Already read

    setReadIds((prev) => new Set(prev).add(id));
    // In a real app, you would call an API to persist this change.
    // notificationApi.markAsRead(id).catch(() => {
    //   // If API call fails, revert the state
    //   setReadIds((prev) => {
    //     const newSet = new Set(prev);
    //     newSet.delete(id);
    //     return newSet;
    //   });
    // });
  }, [readIds]);

  const markAllRead = useCallback(() => {
    const allIds = notifications.map((n) => n.id);
    setReadIds(new Set(allIds));
    // In a real app, you would call an API to persist this change.
    // notificationApi.markAllAsRead(allIds).catch(() => { /* handle error */ });
  }, [notifications]);

  const ICONS: Record<NotificationItem['type'], JSX.Element> = {
    low_stock: <Package size={14} className="text-orange-500" />,
    invoice: <FileText size={14} className="text-blue-500" />,
    payment: <CreditCard size={14} className="text-green-500" />,
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-adyapan-200/30 bg-gradient-to-r from-white to-slate-50 px-4 dark:border-adyapan-900/30 dark:from-gray-950 dark:to-slate-900 md:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="md:hidden">
          <Menu size={20} />
        </button>
        <h2 className="text-lg font-bold text-adyapan-600 dark:text-adyapan-400">Adyapan Billing System</h2>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="text-gray-500 hover:text-adyapan-600 dark:text-gray-400 dark:hover:text-adyapan-400">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </Button>

        {/* Notification Bell */}
        <div className="relative" ref={panelRef}>
          <Button variant="ghost" size="icon" className="relative text-gray-500 hover:text-adyapan-600 dark:text-gray-400 dark:hover:text-adyapan-400" onClick={() => setShowNotifications((p) => !p)}>
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>

          {showNotifications && (
            <div className="absolute right-0 top-12 z-50 w-80 rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Notifications</h3>
                  {unreadCount > 0 && <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-600 dark:bg-red-900/20 dark:text-red-400">{unreadCount} new</span>}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && <button onClick={markAllRead} className="text-xs text-adyapan-600 hover:underline dark:text-adyapan-400">Mark all read</button>}
                  <button onClick={() => setShowNotifications(false)} className="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><X size={14} /></button>
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-gray-400 dark:text-gray-500">
                    <Bell size={28} className="opacity-30" />
                    <p className="mt-2 text-xs">No notifications</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isRead = readIds.has(n.id);
                    return (
                      <div key={n.id} onClick={() => markRead(n.id)} className={`flex cursor-pointer gap-3 border-b border-gray-100 px-4 py-3 transition-colors last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900 ${isRead ? 'opacity-60' : ''}`}>
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">{ICONS[n.type]}</div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-semibold text-gray-700 dark:text-gray-300">{n.title}</p>
                            {!isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500"></span>}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{n.body}</p>
                          <p className="mt-1 text-[10px] text-gray-400 dark:text-gray-500">{n.time}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="ml-2 flex cursor-pointer items-center gap-2 transition-opacity hover:opacity-80">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{user?.name}</p>
                <p className="text-xs capitalize text-gray-500 dark:text-gray-400">{user?.role?.toLowerCase()}</p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-adyapan-500 to-adyapan-600 text-sm font-bold text-white shadow-md shadow-adyapan-500/30 ring-2 ring-white/50 dark:ring-slate-800/50">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="text-gray-800 dark:text-gray-200">{user?.name}</span>
                <span className="text-xs font-normal text-gray-500 dark:text-gray-400">{user?.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => { const role = user?.role; if (role === 'ADMIN' || role === 'OWNER') { navigate('/admin/profile'); } else { navigate('/staff/profile'); } }}>
              <User size={16} className="mr-2" />
              <span>View Profile</span>
            </DropdownMenuItem>
            {(user?.role === 'ADMIN' || user?.role === 'OWNER') && (
              <DropdownMenuItem onClick={() => navigate('/admin/settings')}>
                <Settings size={16} className="mr-2" />
                <span>Settings</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500">
              <LogOut size={16} className="mr-2" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Quick logout */}
        <Button variant="ghost" size="icon" onClick={handleLogout} className="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-500" title="Logout">
          <LogOut size={18} />
        </Button>
      </div>
    </header>
  );
};

export default Header;
