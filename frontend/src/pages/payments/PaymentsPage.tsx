import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, CreditCard, Banknote, Smartphone, Building2, FileText, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { paymentApi } from '@/lib/api';
import { ConfirmDeleteModal } from '@/components/ui/confirm-delete-modal';
import RecordPaymentModal from './components/RecordPaymentModal';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Payment {
  id: string;
  amount: number;
  method: string;
  reference?: string;
  notes?: string;
  status: string;
  createdAt: string;
  invoice?: { invoiceNumber: string };
  customer?: { name: string; company?: string };
}

const METHOD_ICONS: Record<string, React.ReactNode> = {
  UPI:           <Smartphone size={14} />,
  CASH:          <Banknote size={14} />,
  CARD:          <CreditCard size={14} />,
  BANK_TRANSFER: <Building2 size={14} />,
  CHEQUE:        <FileText size={14} />,
  ONLINE:        <CreditCard size={14} />,
};

const METHOD_LABELS: Record<string, string> = {
  CASH: 'Cash', UPI: 'UPI', CARD: 'Card',
  BANK_TRANSFER: 'Bank Transfer', CHEQUE: 'Cheque',
  ONLINE: 'Online', OTHER: 'Other',
};

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  PENDING:   'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  FAILED:    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function PaymentsPage() {
  const [payments, setPayments]       = useState<Payment[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal]     = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res  = await paymentApi.getAll({ limit: '200' });
      const data = res.data?.data ?? res.data ?? [];
      setPayments(Array.isArray(data) ? data : []);
    } catch {
      setFetchError('Failed to load payments. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

const handleDelete = async (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await paymentApi.delete(deleteConfirmId);
      setPayments((prev) => prev.filter((p) => p.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete payment.');
      setDeleteConfirmId(null);
    }
  };

  const filtered = payments.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      (p.customer?.name        ?? '').toLowerCase().includes(q) ||
      (p.invoice?.invoiceNumber ?? '').toLowerCase().includes(q) ||
      (p.reference              ?? '').toLowerCase().includes(q)
    );
  });

  const totalCollected = payments.filter((p) => p.status === 'COMPLETED').reduce((s, p) => s + p.amount, 0);
  const totalPending   = payments.filter((p) => p.status === 'PENDING').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Payments</h1>
          <p className="text-sm text-gray-500">Track and manage payments</p>
        </div>
        <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => setShowModal(true)}>
          <Plus size={16} className="mr-2" /> Record Payment
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Total Collected</p>
          <p className="text-xl font-bold text-green-600">{formatCurrency(totalCollected)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Pending</p>
          <p className="text-xl font-bold text-yellow-600">{formatCurrency(totalPending)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Total Transactions</p>
          <p className="text-xl font-bold">{payments.length}</p>
        </CardContent></Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">Payment History ({filtered.length})</CardTitle>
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
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading payments…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchPayments}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <Banknote size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No payments recorded yet.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => setShowModal(true)}>
                <Plus size={14} className="mr-1" /> Record your first payment
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Invoice</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Customer</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Method</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Reference</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((payment, index) => (
                    <motion.tr key={payment.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.04 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 text-sm font-mono">
                        {payment.invoice?.invoiceNumber ?? <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="py-3">
                        <p className="text-sm">{payment.customer?.name ?? '—'}</p>
                        {payment.customer?.company && (
                          <p className="text-xs text-muted-foreground">{payment.customer.company}</p>
                        )}
                      </td>
                      <td className="py-3 text-sm font-semibold">{formatCurrency(payment.amount)}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2 text-sm">
                          {METHOD_ICONS[payment.method] ?? <CreditCard size={14} />}
                          {METHOD_LABELS[payment.method] ?? payment.method}
                        </div>
                      </td>
                      <td className="py-3 text-sm font-mono text-muted-foreground">
                        {payment.reference ?? '—'}
                      </td>
                      <td className="py-3 text-sm">{formatDate(payment.createdAt)}</td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[payment.status] ?? STATUS_COLORS.COMPLETED}`}>
                          {payment.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3">
                        <Button
                          variant="ghost" size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          title="Delete payment"
                          onClick={() => handleDelete(payment.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {showModal && (
        <RecordPaymentModal
          onClose={() => setShowModal(false)}
          onSaved={fetchPayments}
        />
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteConfirmId}
        title="Delete Payment"
        message="Are you sure you want to delete this payment? This will reverse the invoice paid status and customer outstanding."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
}
