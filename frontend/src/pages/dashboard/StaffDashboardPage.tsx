import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, IndianRupee, Package, ArrowUpRight, ArrowDownRight, Plus, CalendarDays } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import RecentTransactions from './components/RecentTransactions';

const stats = [
  { title: "Today's Sales",    value: 45200, change: '+12.5%', trend: 'up',   icon: IndianRupee, gradient: 'linear-gradient(135deg,#7c3aed,#a78bfa)' },
  { title: 'My Invoices',      value: 28,    change: '+3',     trend: 'up',   icon: FileText,    gradient: 'linear-gradient(135deg,#8b5cf6,#6d28d9)' },
  { title: 'Products',         value: 856,   change: '+2.1%',  trend: 'up',   icon: Package,     gradient: 'linear-gradient(135deg,#06b6d4,#0891b2)' },
];
const tabs = ['Your Orders', 'Invoices', 'Payments'];
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

export default function StaffDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('Your Orders');
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start gap-5">
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome, <span className="font-semibold text-violet-600">{user?.name}</span>!</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] text-gray-600 shadow-sm">
              <CalendarDays size={14} className="text-violet-500" />
              {today}
            </div>
          </div>

          <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {stats.map((s) => (
              <motion.div key={s.title} variants={item}>
                <Card className="border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: s.gradient }}>
                      <s.icon size={16} />
                    </div>
                    <p className="text-lg font-bold text-gray-900">
                      {s.title.includes('Sales') ? formatCurrency(s.value) : s.value.toLocaleString()}
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-400">{s.title}</p>
                    <div className="mt-1 flex items-center gap-0.5">
                      {s.trend === 'up' ? <ArrowUpRight className="h-3 w-3 text-green-500" /> : <ArrowDownRight className="h-3 w-3 text-red-400" />}
                      <span className={`text-[11px] font-semibold ${s.trend === 'up' ? 'text-green-500' : 'text-red-400'}`}>{s.change}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Quick Billing card */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
          className="relative w-full lg:w-64 rounded-2xl p-6 text-white flex-shrink-0 overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#7c3aed 0%,#6d28d9 100%)' }}>
          <p className="text-base font-bold">Quick Billing</p>
          <p className="mt-2 text-[13px] leading-5 text-violet-200">Create invoices and collect payments instantly.</p>
          <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-[13px] font-bold text-violet-700 hover:bg-violet-50 transition">
            <Plus size={15} /> Create New Bill
          </button>
        </motion.div>
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between px-5 pt-5 pb-0">
          <h2 className="text-base font-bold text-gray-900">Recent Orders</h2>
        </div>
        <div className="flex items-center gap-0 border-b border-gray-100 px-5 mt-3">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`relative pb-2.5 pr-6 text-[13px] font-semibold transition-colors ${activeTab === tab ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}>
              {tab}
              {activeTab === tab && <span className="absolute bottom-0 left-0 right-6 h-0.5 rounded-full bg-gray-900" />}
            </button>
          ))}
        </div>
        <RecentTransactions />
      </Card>
    </div>
  );
}
