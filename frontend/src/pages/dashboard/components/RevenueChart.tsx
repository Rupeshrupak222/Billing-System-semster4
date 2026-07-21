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
    <Card>
      <CardHeader>
        <CardTitle>Revenue Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1e40af" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#1e40af" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" className="text-xs" />
              <YAxis
                className="text-xs"
                tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
              />
              <Tooltip
                formatter={(value: number) =>
                  `₹${value.toLocaleString('en-IN')}`
                }
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#1e40af"
                fillOpacity={1}
                fill="url(#colorRevenue)"
                name="Revenue"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#ef4444"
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
