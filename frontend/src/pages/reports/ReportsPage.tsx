import { BarChart3, FileText, Download, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const monthlySales = [
  { month: 'Jan', sales: 420000 }, { month: 'Feb', sales: 530000 }, { month: 'Mar', sales: 480000 },
  { month: 'Apr', sales: 610000 }, { month: 'May', sales: 750000 }, { month: 'Jun', sales: 680000 },
];
const expenseBreakdown = [
  { name: 'Salary',    value: 180000, color: '#f97316' },
  { name: 'Rent',      value: 25000,  color: '#fb923c' },
  { name: 'Marketing', value: 15000,  color: '#fdba74' },
  { name: 'Utilities', value: 11000,  color: '#fed7aa' },
  { name: 'Others',    value: 20000,  color: '#ffedd5' },
];
const reports = [
  { name: 'Sales Report',       description: 'Detailed sales analysis',          icon: TrendingUp },
  { name: 'Purchase Report',    description: 'Purchase orders and bills',         icon: TrendingDown },
  { name: 'GST Report',         description: 'GSTR-1, GSTR-3B summaries',         icon: FileText },
  { name: 'Profit & Loss',      description: 'Income vs expenses',                icon: BarChart3 },
  { name: 'Balance Sheet',      description: 'Assets and liabilities',            icon: FileText },
  { name: 'Customer Ledger',    description: 'Individual customer accounts',      icon: FileText },
];

export default function ReportsPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground">Business analytics and reports</p>
        </div>
        <Button variant="outline" className="h-9 border-border text-foreground text-sm hover:border-orange-400 hover:text-orange-600">
          <Download size={14} className="mr-1.5" /> Export All
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Revenue',   value: formatCurrency(3470000), sub: '+12.5% from last period', subCls: 'text-green-500 dark:text-green-400' },
          { label: 'Total Expenses',  value: formatCurrency(251000),  sub: '+3.2% from last period',  subCls: 'text-red-500 dark:text-red-400' },
          { label: 'Net Profit',      value: formatCurrency(3219000), sub: '+14.1% from last period', subCls: 'text-green-500 dark:text-green-400' },
          { label: 'GST Collected',   value: formatCurrency(624600),  sub: '18% average rate',         subCls: 'text-muted-foreground' },
        ].map((s) => (
          <Card key={s.label} className="border-border bg-card shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
              <p className="text-xl font-bold text-foreground">{s.value}</p>
              <p className={`text-[11px] mt-1 ${s.subCls}`}>{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-sm font-semibold text-foreground">Monthly Sales</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'currentColor' }} className="text-muted-foreground" />
                  <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 12, fill: 'currentColor' }} className="text-muted-foreground" />
                  <Tooltip 
                    formatter={(v: number) => formatCurrency(v)} 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))', 
                      borderRadius: '8px',
                      color: 'hsl(var(--foreground))'
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Bar dataKey="sales" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-sm font-semibold text-foreground">Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="flex h-[220px] items-center">
              <ResponsiveContainer width="55%" height="100%">
                <PieChart>
                  <Pie data={expenseBreakdown} cx="50%" cy="50%" outerRadius={80} dataKey="value">
                    {expenseBreakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip 
                    formatter={(v: number) => formatCurrency(v)} 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))', 
                      borderRadius: '8px',
                      color: 'hsl(var(--foreground))'
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 pl-2">
                {expenseBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-[12px] text-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-sm font-semibold text-foreground">Available Reports</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <div key={report.name}
                className="flex items-center gap-3 rounded-xl border border-border p-4 cursor-pointer transition-colors hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 flex-shrink-0">
                  <report.icon size={16} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-foreground">{report.name}</p>
                  <p className="text-[11px] text-muted-foreground">{report.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
