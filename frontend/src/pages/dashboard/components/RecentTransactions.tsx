import { formatCurrency, formatDate } from '@/lib/utils';

const transactions = [
  { id: 'INV-001234', customer: 'Rajesh Enterprises', amount: 15600, date: '2024-03-15', status: 'paid',    payment: 'UPI',  source: 'Web' },
  { id: 'INV-001233', customer: 'Sharma Trading',     amount: 28400, date: '2024-03-15', status: 'pending', payment: 'Cash', source: 'POS' },
  { id: 'INV-001232', customer: 'Patel Industries',   amount: 42000, date: '2024-03-14', status: 'paid',    payment: 'Card', source: 'Web' },
  { id: 'INV-001231', customer: 'Gupta Electronics',  amount: 8900,  date: '2024-03-14', status: 'overdue', payment: 'Bank', source: 'Web' },
  { id: 'INV-001230', customer: 'Kumar & Sons',       amount: 36500, date: '2024-03-13', status: 'paid',    payment: 'UPI',  source: 'App' },
];

const statusCls: Record<string, string> = {
  paid:    'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  overdue: 'bg-red-100 text-red-600',
};

export default function RecentTransactions() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-100">
            {['Items', 'Token', 'Date', 'Status', 'Payment', 'Source', 'Action'].map((h) => (
              <th key={h} className="px-5 py-3 text-left text-[12px] font-semibold text-gray-700">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-400">No orders yet</td>
            </tr>
          ) : (
            transactions.map((tx) => (
              <tr key={tx.id} className="border-b border-gray-50 last:border-0 hover:bg-violet-50/30 transition-colors">
                <td className="px-5 py-3.5 text-[13px] font-medium text-gray-800">{tx.id}</td>
                <td className="px-5 py-3.5 text-[13px] text-gray-500">{tx.customer}</td>
                <td className="px-5 py-3.5 text-[13px] text-gray-500">{formatDate(tx.date)}</td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusCls[tx.status]}`}>
                    {tx.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-[13px] text-gray-500">{tx.payment}</td>
                <td className="px-5 py-3.5 text-[13px] text-gray-500">{tx.source}</td>
                <td className="px-5 py-3.5">
                  <button className="text-[12px] font-semibold text-violet-600 hover:text-violet-800 transition">
                    View
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
