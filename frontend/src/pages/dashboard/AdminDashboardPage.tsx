import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp, Users, Package, FileText,
  IndianRupee, AlertTriangle, ArrowUpRight,
  ArrowDownRight, UserCheck, BarChart3, Plus, CalendarDays,
  ShoppingCart, ExternalLink, ChevronRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

import { formatCurrency } from '@/lib/utils';
import { reportApi } from '@/lib/api';
import RevenueChart from './components/RevenueChart';
import TopCustomers from './components/TopCustomers';
import RecentTransactions from './components/RecentTransactions';
import QuickBillingModal from './components/QuickBillingModal';

const stats = [
  { title: 'Total Sales', value: 0, change: '+0%', trend: 'up', icon: IndianRupee, gradient: 'linear-gradient(135deg,#f97316,#fb923c)' },
  { title: 'Monthly Revenue', value: 1250000, change: '+8.2%', trend: 'up', icon: TrendingUp, gradient: 'linear-gradient(135deg,#f97316,#ea580c)' },
  { title: 'Outstanding', value: 340000, change: '-3.1%', trend: 'down', icon: AlertTriangle, gradient: 'linear-gradient(135deg,#f59e0b,#d97706)' },
  { title: 'Customers', value: 1245, change: '+5.4%', trend: 'up', icon: Users, gradient: 'linear-gradient(135deg,#f97316,#fb923c)' },
  { title: 'Products', value: 856, change: '+2.1%', trend: 'up', icon: Package, gradient: 'linear-gradient(135deg,#fb923c,#f97316)' },
  { title: 'Invoices', value: 3420, change: '+15.3%', trend: 'up', icon: FileText, gradient: 'linear-gradient(135deg,#ea580c,#f97316)' },
  { title: 'Active Staff', value: 12, change: '+1', trend: 'up', icon: UserCheck, gradient: 'linear-gradient(135deg,#f97316,#ea580c)' },
  { title: 'Expenses', value: 285000, change: '-5.2%', trend: 'down', icon: BarChart3, gradient: 'linear-gradient(135deg,#ef4444,#dc2626)' },
];

const tabs = ['Your Orders', 'Analytics', 'Reports'];
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('Your Orders');
  const [showQuickBillModal, setShowQuickBillModal] = useState(false);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await reportApi.getDashboard();
      if (response.data?.success) {
        setDashboardData(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleBillCreated = () => {
    setShowQuickBillModal(false);
    fetchDashboardData(); // Refresh data after a bill is created
  };

  const reportList = [
    { name: 'Sales Report', description: 'Detailed sales analysis with GST', icon: TrendingUp, color: '#f97316' },
    { name: 'Purchase Report', description: 'Purchase orders and supplier bills', icon: Package, color: '#8b5cf6' },
    { name: 'GST Report', description: 'GSTR-1, GSTR-3B summaries', icon: FileText, color: '#06b6d4' },
    { name: 'Profit & Loss', description: 'Income vs expenses overview', icon: BarChart3, color: '#10b981' },
    { name: 'Balance Sheet', description: 'Assets, liabilities and equity', icon: IndianRupee, color: '#f59e0b' },
    { name: 'Customer Ledger', description: 'Individual customer accounts', icon: Users, color: '#ec4899' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] text-gray-600 shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
              <CalendarDays size={14} className="text-orange-500" />
              {today}
            </div>
          </div>

          <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.slice(0, 4).map((stat) => (
              <motion.div key={stat.title} variants={item}>
                <Card className="anime-card bg-white border border-gray-200 shadow-md hover:shadow-lg hover:scale-[1.04] transition-all duration-200 dark:bg-gray-800 dark:border-gray-700">
                  <CardContent className="p-4">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: stat.gradient }}><stat.icon size={16} /></div>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{(stat.title.includes('Sales') || stat.title.includes('Revenue') || stat.title.includes('Outstanding') || stat.title.includes('Expenses')) ? formatCurrency(stat.value) : stat.value.toLocaleString()}</p>
                    <p className="mt-0.5 text-[11px] text-gray-400 dark:text-gray-400">{stat.title}</p>
                    <div className="mt-1 flex items-center gap-0.5">
                      {stat.trend === 'up' ? <ArrowUpRight className="h-3 w-3 text-green-500" /> : <ArrowDownRight className="h-3 w-3 text-red-400" />}
                      <span className={`text-[11px] font-semibold ${stat.trend === 'up' ? 'text-green-500' : 'text-red-400'}`}>{stat.change}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex w-full flex-shrink-0 rounded-2xl p-6 text-white lg:w-64" style={{ background: 'linear-gradient(135deg,#f97316 0%,#ea580c 100%)' }}>
          <div>
            <p className="text-base font-bold">Quick Billing</p>
            <p className="mt-2 text-[13px] leading-5 text-orange-200">Add products instantly, apply offers or taxes, and finalize payments in seconds with UPI, card, or cash.</p>
            <button
              onClick={() => setShowQuickBillModal(true)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-[13px] font-bold text-orange-700 transition hover:bg-orange-50"
            >
              <ShoppingCart size={15} />Create New Bill
            </button>
          </div>
        </motion.div>
      </div>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.slice(4).map((stat) => (
          <motion.div key={stat.title} variants={item}>
            <Card className="anime-card bg-white border border-gray-200 shadow-md hover:shadow-lg hover:scale-[1.04] transition-all duration-200 dark:bg-gray-800 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl text-white" style={{ background: stat.gradient }}><stat.icon size={16} /></div>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{(stat.title.includes('Expenses') || stat.title.includes('Outstanding')) ? formatCurrency(stat.value) : stat.value.toLocaleString()}</p>
                <p className="mt-0.5 text-[11px] text-gray-400 dark:text-gray-400">{stat.title}</p>
                <div className="mt-1 flex items-center gap-0.5">
                  {stat.trend === 'up' ? <ArrowUpRight className="h-3 w-3 text-green-500" /> : <ArrowDownRight className="h-3 w-3 text-red-400" />}
                  <span className={`text-[11px] font-semibold ${stat.trend === 'up' ? 'text-green-500' : 'text-red-400'}`}>{stat.change}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <Card className="bg-white border border-gray-200 dark:bg-gray-800 dark:border-gray-700">
        <div className="flex items-center justify-between px-5 pb-0 pt-5">
          <h2 className="text-base font-bold text-gray-900 dark:text-gray-100">
            {activeTab === 'Your Orders' ? 'Recent Orders' : activeTab === 'Analytics' ? 'Analytics Overview' : 'Quick Reports'}
          </h2>
        </div>
        <div className="mt-3 flex items-center gap-0 border-b border-gray-200 dark:border-gray-700 px-5">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`relative pb-2.5 pr-6 text-[13px] font-semibold transition-colors ${activeTab === tab ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}>
{tab}{activeTab === tab && <span className="absolute bottom-0 left-0 right-6 h-0.5 rounded-full bg-gradient-to-r from-orange-500 to-transparent" />}
            </button>
          ))}
        </div>

        {/* ── Tab Content ── */}
        {activeTab === 'Your Orders' && <RecentTransactions />}

        {activeTab === 'Analytics' && (
          <div className="p-5 space-y-5">
            {/* Quick Analytics Stats */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Today\'s Sales', value: dashboardData?.todaySales ?? 0, icon: TrendingUp, color: '#10b981' },
                { label: 'Monthly Revenue', value: dashboardData?.monthlySales ?? 0, icon: IndianRupee, color: '#f97316' },
                { label: 'Yearly Revenue', value: dashboardData?.yearlySales ?? 0, icon: BarChart3, color: '#8b5cf6' },
                { label: 'Outstanding', value: dashboardData?.outstanding ?? 0, icon: AlertTriangle, color: '#f59e0b' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800/50 p-4 shadow-sm">
                  <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg text-white" style={{ background: stat.color }}>
                    <stat.icon size={14} />
                  </div>
                  <p className="text-base font-bold text-gray-900 dark:text-gray-100">{formatCurrency(stat.value)}</p>
                  <p className="mt-0.5 text-[11px] text-gray-400">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Charts Section */}
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="lg:col-span-2"><RevenueChart /></div>
              <div><TopCustomers /></div>
            </div>
          </div>
        )}

        {activeTab === 'Reports' && (
          <div className="p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {reportList.map((report) => (
                <div
                  key={report.name}
                  onClick={() => navigate('/admin/reports')}
                  className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-700 p-4 cursor-pointer transition-all hover:border-orange-200 dark:hover:border-orange-500 hover:bg-orange-50/40 dark:hover:bg-orange-900/20 hover:shadow-sm active:scale-[0.98]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg text-white flex-shrink-0" style={{ background: report.color }}>
                    <report.icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-gray-800 dark:text-gray-100">{report.name}</p>
                    <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate">{report.description}</p>
                  </div>
                  <ChevronRight size={14} className="text-gray-300 dark:text-gray-600 flex-shrink-0" />
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/admin/reports')}
                className="border-gray-200 text-gray-600 hover:border-orange-400 hover:text-orange-600 dark:border-gray-700 dark:text-gray-400"
              >
                <ExternalLink size={14} className="mr-1.5" />
                View Full Reports Page
              </Button>
            </div>
          </div>
        )}
      </Card>

      {showQuickBillModal && (
        <QuickBillingModal
          onClose={() => setShowQuickBillModal(false)}
          onCreated={handleBillCreated}
        />
      )}
    </div>
  );
}
