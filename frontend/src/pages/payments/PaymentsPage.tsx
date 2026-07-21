import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, CreditCard, Banknote, Smartphone, Building2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Payment {
  id: string; invoiceNumber: string; customer: string; amount: number;
  method: string; date: string; status: 'completed' | 'pending' | 'failed'; reference: string;
}
const mockPayments: Payment[] = [
  { id: '1', invoiceNumber: 'INV-2024-001234', customer: 'Rajesh Enterprises', amount: 59000, method: 'UPI',          date: '2024-03-15', status: 'completed', reference: 'UPI123456789'  },
  { id: '2', invoiceNumber: 'INV-2024-001230', customer: 'Kumar & Sons',        amount: 36500, method: 'Bank Transfer', date: '2024-03-14', status: 'completed', reference: 'NEFT987654321' },
  { id: '3', invoiceNumber: 'INV-2024-001229', customer: 'Patel Industries',    amount: 25000, method: 'Cash',          date: '2024-03-14', status: 'completed', reference: 'CASH-001'      },
  { id: '4', invoiceNumber: 'INV-2024-001228', customer: 'Gupta Electronics',   amount: 10030, method: 'Card',          date: '2024-03-13', status: 'pending',   reference: 'CARD456789123' },
  { id: '5', invoiceNumber: 'INV-2024-001227', customer: 'Sharma Trading',      amount: 15000, method: 'Cheque',        date: '2024-03-12', status: 'pending',   reference: 'CHQ-789012'    },
];
const methodIcons: Record<string, React.ReactNode> = {
  UPI: <Smartphone size={13} />, Cash: <Banknote size={13} />, Card: <CreditCard size={13} />,
  'Bank Transfer': <Building2 size={13} />, Cheque: <FileText size={13} />,
};
const statusCls: Record<string, string> = {
  completed: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', failed: 'bg-red-100 text-red-600',
};

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const filtered = mockPayments.filter((p) =>
    p.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalCollected = mockPayments.filter((p) => p.status === 'completed').reduce((s, p) => s + p.amount, 0);
  const totalPending   = mockPayments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Payments</h1>
          <p className="text-sm text-gray-500">Track and manage payments</p>
        </div>
        <Button className="h-9 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700">
          <Plus size={14} className="mr-1.5" /> Record Payment
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Total Collected', value: formatCurrency(totalCollected), cls: 'text-green-600' },
          { label: 'Pending',         value: formatCurrency(totalPending),   cls: 'text-yellow-600' },
          { label: 'This Month',      value: formatCurrency(totalCollected + totalPending), cls: 'text-gray-900' },
        ].map((s) => (
          <Card key={s.label} className="border-gray-100 bg-white shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.cls}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
          <span className="text-sm font-semibold text-gray-700">Payment History</span>
          <div className="relative w-52">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search payments..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-violet-400" />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Invoice', 'Customer', 'Amount', 'Method', 'Date', 'Status'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-gray-100 last:border-0 hover:bg-violet-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-[13px] font-mono font-semibold text-violet-700">{p.invoiceNumber}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-700">{p.customer}</td>
                    <td className="px-5 py-3.5 text-[13px] font-bold text-gray-900">{formatCurrency(p.amount)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 text-[13px] text-gray-600">
                        {methodIcons[p.method]}{p.method}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-500">{formatDate(p.date)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusCls[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
