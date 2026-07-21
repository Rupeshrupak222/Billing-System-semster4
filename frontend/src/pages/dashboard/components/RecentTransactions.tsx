import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

const transactions = [
  { id: 'INV-001234', customer: 'Rajesh Enterprises', amount: 15600, date: '2024-03-15', status: 'paid' },
  { id: 'INV-001233', customer: 'Sharma Trading', amount: 28400, date: '2024-03-15', status: 'pending' },
  { id: 'INV-001232', customer: 'Patel Industries', amount: 42000, date: '2024-03-14', status: 'paid' },
  { id: 'INV-001231', customer: 'Gupta Electronics', amount: 8900, date: '2024-03-14', status: 'overdue' },
  { id: 'INV-001230', customer: 'Kumar & Sons', amount: 36500, date: '2024-03-13', status: 'paid' },
];

const statusColors: Record<string, string> = {
  paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function RecentTransactions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-3 text-xs font-medium text-muted-foreground">Invoice</th>
                <th className="pb-3 text-xs font-medium text-muted-foreground">Customer</th>
                <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b last:border-0">
                  <td className="py-3 text-sm font-medium">{tx.id}</td>
                  <td className="py-3 text-sm">{tx.customer}</td>
                  <td className="py-3 text-sm font-semibold">{formatCurrency(tx.amount)}</td>
                  <td className="py-3 text-sm text-muted-foreground">{formatDate(tx.date)}</td>
                  <td className="py-3">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[tx.status]}`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
