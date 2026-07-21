import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, CreditCard, Banknote, Smartphone, Building2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Payment {
  id: string;
  invoiceNumber: string;
  customer: string;
  amount: number;
  method: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  reference: string;
}

const mockPayments: Payment[] = [
  { id: '1', invoiceNumber: 'INV-2024-001234', customer: 'Rajesh Enterprises', amount: 59000, method: 'UPI', date: '2024-03-15', status: 'completed', reference: 'UPI123456789' },
  { id: '2', invoiceNumber: 'INV-2024-001230', customer: 'Kumar & Sons', amount: 36500, method: 'Bank Transfer', date: '2024-03-14', status: 'completed', reference: 'NEFT987654321' },
  { id: '3', invoiceNumber: 'INV-2024-001229', customer: 'Patel Industries', amount: 25000, method: 'Cash', date: '2024-03-14', status: 'completed', reference: 'CASH-001' },
  { id: '4', invoiceNumber: 'INV-2024-001228', customer: 'Gupta Electronics', amount: 10030, method: 'Card', date: '2024-03-13', status: 'pending', reference: 'CARD456789123' },
  { id: '5', invoiceNumber: 'INV-2024-001227', customer: 'Sharma Trading', amount: 15000, method: 'Cheque', date: '2024-03-12', status: 'pending', reference: 'CHQ-789012' },
];

const methodIcons: Record<string, React.ReactNode> = {
  UPI: <Smartphone size={14} />,
  Cash: <Banknote size={14} />,
  Card: <CreditCard size={14} />,
  'Bank Transfer': <Building2 size={14} />,
  Cheque: <FileText size={14} />,
};

const statusColors: Record<string, string> = {
  completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPayments = mockPayments.filter(
    (p) =>
      p.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.reference.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCollected = mockPayments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPending = mockPayments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Payments</h1>
          <p className="text-muted-foreground">Track and manage payments</p>
        </div>
        <Button size="sm" className="bg-adyapan hover:bg-adyapan-600">
          <Plus size={16} className="mr-2" />
          Record Payment
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Collected</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(totalCollected)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending</p>
            <p className="text-xl font-bold text-yellow-600">{formatCurrency(totalPending)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">This Month</p>
            <p className="text-xl font-bold">{formatCurrency(totalCollected + totalPending)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">Payment History</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search payments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Invoice</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Customer</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Method</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment, index) => (
                  <motion.tr
                    key={payment.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 text-sm font-mono">{payment.invoiceNumber}</td>
                    <td className="py-3 text-sm">{payment.customer}</td>
                    <td className="py-3 text-sm font-semibold">{formatCurrency(payment.amount)}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2 text-sm">
                        {methodIcons[payment.method]}
                        {payment.method}
                      </div>
                    </td>
                    <td className="py-3 text-sm">{formatDate(payment.date)}</td>
                    <td className="py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[payment.status]}`}>
                        {payment.status}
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
