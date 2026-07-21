import { BarChart3, FileText, Download, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const monthlySales = [
  { month: 'Jan', sales: 420000 },
  { month: 'Feb', sales: 530000 },
  { month: 'Mar', sales: 480000 },
  { month: 'Apr', sales: 610000 },
  { month: 'May', sales: 750000 },
  { month: 'Jun', sales: 680000 },
];

const expenseBreakdown = [
  { name: 'Salary', value: 180000, color: '#1e40af' },
  { name: 'Rent', value: 25000, color: '#3b82f6' },
  { name: 'Marketing', value: 15000, color: '#60a5fa' },
  { name: 'Utilities', value: 11000, color: '#93c5fd' },
  { name: 'Others', value: 20000, color: '#bfdbfe' },
];

const reports = [
  { name: 'Sales Report', description: 'Detailed sales analysis', icon: TrendingUp },
  { name: 'Purchase Report', description: 'Purchase orders and bills', icon: TrendingDown },
  { name: 'GST Report', description: 'GSTR-1, GSTR-3B summaries', icon: FileText },
  { name: 'Profit & Loss', description: 'Income vs expenses', icon: BarChart3 },
  { name: 'Balance Sheet', description: 'Assets and liabilities', icon: FileText },
  { name: 'Customer Ledger', description: 'Individual customer accounts', icon: FileText },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-muted-foreground">Business analytics and reports</p>
        </div>
        <Button variant="outline" size="sm">
          <Download size={16} className="mr-2" />
          Export All
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="text-xl font-bold">{formatCurrency(3470000)}</p>
            <p className="text-xs text-green-500">+12.5% from last period</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Expenses</p>
            <p className="text-xl font-bold">{formatCurrency(251000)}</p>
            <p className="text-xs text-red-500">+3.2% from last period</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Net Profit</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(3219000)}</p>
            <p className="text-xs text-green-500">+14.1% from last period</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">GST Collected</p>
            <p className="text-xl font-bold">{formatCurrency(624600)}</p>
            <p className="text-xs text-muted-foreground">18% average rate</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="sales" fill="#1e40af" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] flex items-center">
              <ResponsiveContainer width="60%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseBreakdown}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                  >
                    {expenseBreakdown.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {expenseBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-xs">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <div
                key={report.name}
                className="flex items-center gap-3 rounded-lg border p-4 hover:bg-muted/50 cursor-pointer transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-adyapan/10 text-adyapan">
                  <report.icon size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium">{report.name}</p>
                  <p className="text-xs text-muted-foreground">{report.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
