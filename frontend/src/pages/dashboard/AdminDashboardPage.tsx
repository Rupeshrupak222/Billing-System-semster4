import { motion } from 'framer-motion';
import {
  TrendingUp,
  Users,
  Package,
  FileText,
  IndianRupee,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import RevenueChart from './components/RevenueChart';
import TopCustomers from './components/TopCustomers';
import RecentTransactions from './components/RecentTransactions';
import { useAuth } from '@/context/AuthContext';

const stats = [
  {
    title: "Today's Sales",
    value: 45200,
    change: '+12.5%',
    trend: 'up',
    icon: IndianRupee,
    color: 'bg-green-500',
  },
  {
    title: 'Monthly Sales',
    value: 1250000,
    change: '+8.2%',
    trend: 'up',
    icon: TrendingUp,
    color: 'bg-adyapan',
  },
  {
    title: 'Outstanding',
    value: 340000,
    change: '-3.1%',
    trend: 'down',
    icon: AlertTriangle,
    color: 'bg-orange-500',
  },
  {
    title: 'Total Customers',
    value: 1245,
    change: '+5.4%',
    trend: 'up',
    icon: Users,
    color: 'bg-purple-500',
  },
  {
    title: 'Products',
    value: 856,
    change: '+2.1%',
    trend: 'up',
    icon: Package,
    color: 'bg-cyan-500',
  },
  {
    title: 'Invoices',
    value: 3420,
    change: '+15.3%',
    trend: 'up',
    icon: FileText,
    color: 'bg-pink-500',
  },
  {
    title: 'Active Staff',
    value: 12,
    change: '+1',
    trend: 'up',
    icon: UserCheck,
    color: 'bg-indigo-500',
  },
  {
    title: 'Total Expenses',
    value: 285000,
    change: '-5.2%',
    trend: 'down',
    icon: AlertTriangle,
    color: 'bg-red-500',
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-white">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome, {user?.name}! Full business overview & management.
          </p>
        </div>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <motion.div key={stat.title} variants={item}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold mt-1">
                      {typeof stat.value === 'number' &&
                      (stat.title.includes('Sales') || stat.title.includes('Outstanding') || stat.title.includes('Expenses'))
                        ? formatCurrency(stat.value)
                        : stat.value.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {stat.trend === 'up' ? (
                        <ArrowUpRight className="h-3 w-3 text-green-500" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 text-red-500" />
                      )}
                      <span
                        className={`text-xs font-medium ${
                          stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                        }`}
                      >
                        {stat.change}
                      </span>
                    </div>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color} text-white`}>
                    <stat.icon size={20} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <div>
          <TopCustomers />
        </div>
      </div>

      <RecentTransactions />
    </div>
  );
}
