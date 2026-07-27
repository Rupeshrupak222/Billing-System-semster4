import { useState } from 'react';
import { BarChart3, FileText, Download, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import ReportViewModal from './components/ReportViewModal';

const monthlySales = [
  { month: 'Jan', sales: 420000 },
  { month: 'Feb', sales: 530000 },
  { month: 'Mar', sales: 480000 },
  { month: 'Apr', sales: 610000 },
  { month: 'May', sales: 750000 },
  { month: 'Jun', sales: 680000 },
];

const expenseBreakdown = [
  { name: 'Salary',    value: 180000, color: '#f97316' },
  { name: 'Rent',      value: 25000,  color: '#fb923c' },
  { name: 'Marketing', value: 15000,  color: '#fdba74' },
  { name: 'Utilities', value: 11000,  color: '#fed7aa' },
  { name: 'Others',    value: 20000,  color: '#ffedd5' },
];

const reports = [
  { name: 'Sales Report',    description: 'Detailed sales analysis',      icon: TrendingUp,   type: 'sales' },
  { name: 'Purchase Report', description: 'Purchase orders and bills',     icon: TrendingDown, type: 'purchases' },
  { name: 'GST Report',      description: 'GSTR-1, GSTR-3B summaries',     icon: FileText,     type: 'gst' },
  { name: 'Profit & Loss',   description: 'Income vs expenses',            icon: BarChart3,    type: 'profit-loss' },
  { name: 'Balance Sheet',   description: 'Assets and liabilities',        icon: FileText,     type: 'balance-sheet' },
  { name: 'Customer Ledger', description: 'Individual customer accounts',  icon: FileText,     type: 'customer-ledger' },
];

const statCards = [
  { label: 'Total Revenue',  value: formatCurrency(3470000), sub: '+12.5% from last period', subCls: 'text-green-500' },
  { label: 'Total Expenses', value: formatCurrency(251000),  sub: '+3.2% from last period',  subCls: 'text-red-500' },
  { label: 'Net Profit',     value: formatCurrency(3219000), sub: '+14.1% from last period', subCls: 'text-green-500' },
  { label: 'GST Collected',  value: formatCurrency(624600),  sub: '18% average rate',        subCls: 'text-gray-400' },
];

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<{ name: string; type: string } | null>(null);

  const handleExportAll = () => {
    const csvRows: string[] = [];
    const esc = (val: unknown) => '"' + String(val).replace(/"/g, '""') + '"';

    csvRows.push('SUMMARY');
    csvRows.push('Metric,Value,Change');
    statCards.forEach((s) => { csvRows.push([esc(s.label), esc(s.value), esc(s.sub)].join(',')); });
    csvRows.push('');

    csvRows.push('MONTHLY SALES');
    csvRows.push('Month,Sales (₹)');
    monthlySales.forEach((m) => { csvRows.push([esc(m.month), m.sales.toString()].join(',')); });
    csvRows.push('');

    csvRows.push('EXPENSE BREAKDOWN');
    csvRows.push('Category,Amount (₹)');
    expenseBreakdown.forEach((e) => { csvRows.push([esc(e.name), e.value.toString()].join(',')); });
    csvRows.push('');

    csvRows.push('AVAILABLE REPORTS');
    csvRows.push('Report Name,Description');
    reports.forEach((r) => { csvRows.push([esc(r.name), esc(r.description)].join(',')); });

    const csv = csvRows.join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reports-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Business analytics and reports</p>
        </div>
        <Button variant="outline" className="h-9 border-gray-200 text-gray-600 text-sm hover:border-orange-400 hover:text-orange-600" onClick={handleExportAll}>
          <Download size={14} className="mr-1.5" /> Export All
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.label} className="border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">{s.label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{s.value}</p>
              <p className={'text-[11px] mt-1 ' + s.subCls}>{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
          <CardHeader className="border-b border-gray-100 dark:border-gray-700 px-5 py-4">
            <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">Monthly Sales</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `\u20B9${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="sales" fill="#f97316" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
          <CardHeader className="border-b border-gray-100 dark:border-gray-700 px-5 py-4">
            <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <div className="flex h-[220px] items-center">
              <ResponsiveContainer width="55%" height="100%">
                <PieChart>
                  <Pie data={expenseBreakdown} cx="50%" cy="50%" outerRadius={80} dataKey="value">
                    {expenseBreakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 pl-2">
                {expenseBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-[12px] text-gray-600 dark:text-gray-400">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Available Reports */}
      <Card className="border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
        <CardHeader className="border-b border-gray-100 dark:border-gray-700 px-5 py-4">
          <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">Available Reports</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <div
                key={report.name}
                onClick={() => setSelectedReport({ name: report.name, type: report.type })}
                className="flex items-center gap-3 rounded-xl border border-gray-100 dark:border-gray-700 p-4 cursor-pointer transition-all hover:border-orange-200 dark:hover:border-orange-500 hover:bg-orange-50/40 dark:hover:bg-orange-900/20 hover:shadow-sm active:scale-[0.98]"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 flex-shrink-0">
                  <report.icon size={16} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-gray-800 dark:text-gray-100">{report.name}</p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">{report.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Report View Modal */}
      {selectedReport && (
        <ReportViewModal
          open={!!selectedReport}
          onOpenChange={(open) => { if (!open) setSelectedReport(null); }}
          reportName={selectedReport.name}
          reportType={selectedReport.type}
        />
      )}
    </div>
  );
}
