import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, IndianRupee, Package, Users, Loader2, UserCheck, TrendingUp, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { customerApi, invoiceApi, productApi } from '@/lib/api';

interface StatCard { title: string; value: string; sub?: string; icon: React.ElementType; color: string; }

export default function StaffDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatCard[]>([]);
  const [recentInvoices, setRecentInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      customerApi.getAll({ limit: '1' }),
      invoiceApi.getAll(),
      productApi.getAll({ limit: '200' }),
    ]).then(([custRes, invRes, prodRes]) => {
      const customers = custRes.status === 'fulfilled' ? (custRes.value.data?.pagination?.total ?? 0) : 0;
      const invoices  = invRes.status  === 'fulfilled' ? (invRes.value.data?.data  ?? invRes.value.data  ?? []) : [];
      const products  = prodRes.status === 'fulfilled' ? (prodRes.value.data?.data ?? prodRes.value.data ?? []) : [];

      const invArray   = Array.isArray(invoices) ? invoices : [];
      const prodArray  = Array.isArray(products) ? products : [];
      const pending    = invArray.filter((i: any) => i.status === 'PENDING' || i.status === 'PARTIAL').length;
      const todaySales = invArray
        .filter((i: any) => new Date(i.createdAt).toDateString() === new Date().toDateString())
        .reduce((s: number, i: any) => s + (i.total ?? 0), 0);
      const lowStock   = prodArray.filter((p: any) => p.stock <= p.lowStockThreshold).length;

      setStats([
        { title: "Today's Sales",     value: formatCurrency(todaySales), icon: IndianRupee, color: 'bg-green-500',   sub: 'Invoices created today' },
        { title: 'Pending Invoices',  value: String(pending),            icon: Clock,       color: 'bg-orange-500',  sub: 'Awaiting payment' },
        { title: 'Total Customers',   value: String(customers),          icon: Users,       color: 'bg-orange-500',  sub: 'In your database' },
        { title: 'Low Stock Items',   value: String(lowStock),           icon: Package,     color: lowStock > 0 ? 'bg-red-500' : 'bg-cyan-500', sub: 'Need restocking' },
      ]);

      setRecentInvoices(invArray.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="space-y-6">
        {/* Welcome card */}
      <div className="rounded-xl bg-gradient-to-r from-adyapan to-adyapan-600 p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
            <UserCheck size={24} />
          </div>
          <div>
            <p className="text-white/80 text-sm">{greeting},</p>
            <h1 className="text-2xl font-bold">{user?.name ?? 'Staff Member'}</h1>
            <p className="text-white/70 text-xs mt-0.5 capitalize">Role: {user?.role?.toLowerCase()} · {formatDate(new Date().toISOString())}</p>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="flex items-center justify-center py-10 gap-2 text-muted-foreground">
          <Loader2 size={18} className="animate-spin" /> Loading dashboard…
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {stats.map((stat, i) => (
            <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
              <Card className="anime-card shadow-md hover:shadow-lg hover:scale-[1.04] transition-all duration-200 dark:bg-gray-800 dark:border-gray-700">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">{stat.title}</p>
                      <p className="text-2xl font-bold mt-1 dark:text-gray-100">{stat.value}</p>
                      {stat.sub && <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>}
                    </div>
                    <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${stat.color} text-white`}>
                      <stat.icon size={20} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Recent invoices */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 dark:text-gray-100">
            <FileText size={16} /> Recent Invoices
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8 text-muted-foreground gap-2">
              <Loader2 size={16} className="animate-spin" /> Loading…
            </div>
          ) : recentInvoices.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">No invoices yet.</div>
          ) : (
            <div className="space-y-3">
              {recentInvoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between py-2 border-b last:border-0 dark:border-gray-700">
                  <div>
                    <p className="text-sm font-medium font-mono dark:text-gray-200">{inv.invoiceNumber}</p>
                    <p className="text-xs text-muted-foreground">{inv.customer?.name ?? '—'} · {formatDate(inv.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold dark:text-gray-100">{formatCurrency(inv.total)}</p>
                    <span className={`text-xs font-medium capitalize ${
                      inv.status === 'PAID'    ? 'text-green-600' :
                      inv.status === 'OVERDUE' ? 'text-red-500'   : 'text-orange-500'
                    }`}>{inv.status.toLowerCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick links */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Create Invoice',   href: '/staff/invoices',  icon: FileText,    color: 'bg-orange-500' },
          { label: 'Add Customer',     href: '/staff/customers', icon: Users,       color: 'bg-orange-600' },
          { label: 'Check Inventory',  href: '/staff/inventory', icon: TrendingUp,  color: 'bg-amber-500' },
        ].map((link) => (
          <a key={link.label} href={link.href}
            className={`flex items-center gap-3 rounded-lg ${link.color} px-4 py-3 text-white hover:opacity-90 transition-opacity`}>
            <link.icon size={18} />
            <span className="text-sm font-medium">{link.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
