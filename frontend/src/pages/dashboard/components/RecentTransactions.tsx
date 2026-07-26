import { useState } from 'react';
import { createPortal } from 'react-dom';
import { formatCurrency, formatDate } from '@/lib/utils';
import { X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

const transactions = [
  { id: 'INV-001234', customer: 'Rajesh Enterprises', amount: 15600, date: '2024-03-15', status: 'paid',    payment: 'UPI',  source: 'Web' },
  { id: 'INV-001233', customer: 'Sharma Trading',     amount: 28400, date: '2024-03-15', status: 'pending', payment: 'Cash', source: 'POS' },
  { id: 'INV-001232', customer: 'Patel Industries',   amount: 42000, date: '2024-03-14', status: 'paid',    payment: 'Card', source: 'Web' },
  { id: 'INV-001231', customer: 'Gupta Electronics',  amount: 8900,  date: '2024-03-14', status: 'overdue', payment: 'Bank', source: 'Web' },
  { id: 'INV-001230', customer: 'Kumar & Sons',       amount: 36500, date: '2024-03-13', status: 'paid',    payment: 'UPI',  source: 'App' },
];

const statusCls: Record<string, string> = {
  paid:    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  overdue: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
};

export default function RecentTransactions() {
  const [selectedTx, setSelectedTx] = useState<typeof transactions[0] | null>(null);

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-700">
              {['Items', 'Token', 'Date', 'Status', 'Payment', 'Source', 'Action'].map((h) => (
                <th key={h} className="px-5 py-3 text-left text-[12px] font-semibold text-gray-700 dark:text-gray-300">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-400 dark:text-gray-500">No orders yet</td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-gray-50 dark:border-gray-700/50 last:border-0 hover:bg-orange-50/30 dark:hover:bg-gray-700/30 transition-colors">
                  <td className="px-5 py-3.5 text-[13px] font-medium text-gray-800 dark:text-gray-200">{tx.id}</td>
                  <td className="px-5 py-3.5 text-[13px] text-gray-500 dark:text-gray-400">{tx.customer}</td>
                  <td className="px-5 py-3.5 text-[13px] text-gray-500 dark:text-gray-400">{formatDate(tx.date)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusCls[tx.status]}`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[13px] text-gray-500 dark:text-gray-400">{tx.payment}</td>
                  <td className="px-5 py-3.5 text-[13px] text-gray-500 dark:text-gray-400">{tx.source}</td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => setSelectedTx(tx)}
className="text-[12px] font-semibold text-orange-600 hover:text-orange-800 transition"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Transaction Detail Modal - rendered at body level via portal */}
      {selectedTx && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60" onClick={() => setSelectedTx(null)}>
          <div
            className="w-full max-w-md mx-4 rounded-xl bg-white dark:bg-gray-800 shadow-2xl dark:border dark:border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/40">
                  <FileText size={15} className="text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Transaction Details</h3>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500">{selectedTx.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-5 space-y-4">
              {/* Status badge + Amount */}
              <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 rounded-lg px-4 py-3">
                <div>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-medium">Status</p>
                  <span className={`mt-0.5 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusCls[selectedTx.status]}`}>
                    {selectedTx.status}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-medium">Amount</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatCurrency(selectedTx.amount)}</p>
                </div>
              </div>

              {/* Detail rows */}
              <div className="divide-y divide-gray-50 dark:divide-gray-700">
                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-gray-400 dark:text-gray-500">Customer</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{selectedTx.customer}</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-gray-400 dark:text-gray-500">Date</span>
                  <span className="text-sm text-gray-900 dark:text-gray-100">{formatDate(selectedTx.date)}</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-gray-400 dark:text-gray-500">Payment Method</span>
                  <span className="text-sm text-gray-900 dark:text-gray-100">{selectedTx.payment}</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-xs text-gray-400 dark:text-gray-500">Source</span>
                  <span className="text-sm text-gray-900 dark:text-gray-100 capitalize">{selectedTx.source}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 px-5 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 rounded-b-xl">
              <Button variant="outline" size="sm" onClick={() => setSelectedTx(null)}>
                Cancel
              </Button>
<Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white" onClick={() => setSelectedTx(null)}>
                OK
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
