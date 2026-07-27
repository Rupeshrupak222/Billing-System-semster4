import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const data = [
  { month: 'Jan', revenue: 420000, expenses: 180000 },
  { month: 'Feb', revenue: 530000, expenses: 200000 },
  { month: 'Mar', revenue: 480000, expenses: 190000 },
  { month: 'Apr', revenue: 610000, expenses: 220000 },
  { month: 'May', revenue: 750000, expenses: 250000 },
  { month: 'Jun', revenue: 680000, expenses: 230000 },
  { month: 'Jul', revenue: 820000, expenses: 270000 },
  { month: 'Aug', revenue: 900000, expenses: 300000 },
  { month: 'Sep', revenue: 1050000, expenses: 320000 },
  { month: 'Oct', revenue: 980000, expenses: 310000 },
  { month: 'Nov', revenue: 1150000, expenses: 350000 },
  { month: 'Dec', revenue: 1250000, expenses: 380000 },
];

export default function RevenueChart() {
  return (
    <Card className="anime-card border-white/20 bg-gradient-to-br from-white/15 to-white/5 shadow-2xl backdrop-blur-xl dark:bg-gray-800/90 dark:border-gray-700">
      <CardHeader className="border-b border-white/10 px-5 py-4 dark:border-gray-700">
        <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">Revenue Overview</CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
              <XAxis dataKey="month" className="text-xs" tick={{ fill: '#9ca3af' }} />
              <YAxis
                className="text-xs"
                tick={{ fill: '#9ca3af' }}
                tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--tooltip-bg, #fff)',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  color: '#111827',
                }}
                formatter={(value: number) =>
                  `₹${value.toLocaleString('en-IN')}`
                }
              />
              <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="Revenue" />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#ef4444"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorExpenses)"
                name="Expenses"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
