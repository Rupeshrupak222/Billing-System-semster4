import { useState, useEffect, useRef } from 'react';
import { Menu, Bell, Moon, Sun, LogOut, Package, CreditCard, FileText, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { productApi, invoiceApi, paymentApi } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';

interface HeaderProps {
  onMenuClick: () => void;
}

interface Notification {
  id: string;
  type: 'low_stock' | 'invoice' | 'payment';
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const panelRef = useRef<HTMLDivElement>(null);

  // Close panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Load notifications from real data
  useEffect(() => {
    const notes: Notification[] = [];

    Promise.allSettled([
      productApi.getAll({ limit: '200' }),
      invoiceApi.getAll(),
      paymentApi.getAll({ limit: '5' }),
    ]).then(([prodRes, invRes, payRes]) => {

      // Low stock alerts
      if (prodRes.status === 'fulfilled') {
        const products = prodRes.value.data?.data ?? prodRes.value.data ?? [];
        (Array.isArray(products) ? products : [])
          .filter((p: any) => p.stock <= p.lowStockThreshold)
          .slice(0, 5)
          .forEach((p: any) => {
            notes.push({
              id: 'ls-' + p.id,
              type: 'low_stock',
              title: 'Low Stock Alert',
              body: p.name + ' has only ' + p.stock + ' ' + (p.unit ?? 'units') + ' left',
              time: 'Now',
              read: false,
            });
          });
      }

      // Pending invoices
      if (invRes.status === 'fulfilled') {
        const invoices = invRes.value.data?.data ?? invRes.value.data ?? [];
        (Array.isArray(invoices) ? invoices : [])
          .filter((inv: any) => inv.status === 'PENDING' || inv.status === 'OVERDUE')
          .slice(0, 3)
          .forEach((inv: any) => {
            notes.push({
              id: 'inv-' + inv.id,
              type: 'invoice',
              title: inv.status === 'OVERDUE' ? 'Overdue Invoice' : 'Pending Invoice',
              body: inv.invoiceNumber + ' · ' + inv.customer?.name + ' · ' + formatCurrency(inv.total),
              time: formatDate(inv.createdAt),
              read: false,
            });
          });
      }

      // Recent payments
      if (payRes.status === 'fulfilled') {
        const payments = payRes.value.data?.data ?? payRes.value.data ?? [];
        (Array.isArray(payments) ? payments : [])
          .slice(0, 3)
          .forEach((p: any) => {
            notes.push({
              id: 'pay-' + p.id,
              type: 'payment',
              title: 'Payment Received',
              body: formatCurrency(p.amount) + ' via ' + p.method + (p.customer?.name ? ' from ' + p.customer.name : ''),
              time: formatDate(p.createdAt),
              read: false,
            });
          });
      }

      setNotifications(notes);
    });
  }, []);

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const handleOpen = () => {
    setOpen((prev) => !prev);
  };

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  const markRead = (id: string) => {
    setReadIds((prev) => new Set([...prev, id]));
  };

  const ICONS = {
    low_stock: <Package size={14} className="text-orange-500" />,
    invoice:   <FileText size={14} className="text-blue-500" />,
    payment:   <CreditCard size={14} className="text-green-500" />,
  };

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="md:hidden">
          <Menu size={20} />
        </button>
        <h2 className="text-lg font-semibold text-foreground">
          Adyapan Billing System
        </h2>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </Button>

        {/* Notification bell */}
        <div className="relative" ref={panelRef}>
          <Button variant="ghost" size="icon" className="relative" onClick={handleOpen}>
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>

          {open && (
            <div className="absolute right-0 top-12 z-50 w-80 rounded-lg border bg-background shadow-xl">
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="rounded-full bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-600">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      className="text-xs text-adyapan hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => setOpen(false)}
                    className="ml-2 text-muted-foreground hover:text-foreground"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Notification list */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-muted-foreground gap-2">
                    <Bell size={28} className="opacity-30" />
                    <p className="text-xs">No notifications</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isRead = readIds.has(n.id);
                    return (
                      <div
                        key={n.id}
                        onClick={() => markRead(n.id)}
                        className={`flex gap-3 px-4 py-3 border-b last:border-0 cursor-pointer hover:bg-muted/50 transition-colors ${
                          isRead ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
                          {ICONS[n.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold truncate">{n.title}</p>
                            {!isRead && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.body}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* User info */}
        <div className="flex items-center gap-2 ml-2">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role?.toLowerCase()}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-adyapan text-white text-sm font-medium">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>

        <Button variant="ghost" size="icon" onClick={logout}>
          <LogOut size={18} />
        </Button>
      </div>
    </header>
  );
}
