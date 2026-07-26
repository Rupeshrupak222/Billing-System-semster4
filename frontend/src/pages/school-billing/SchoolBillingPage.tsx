import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, GraduationCap, Receipt as ReceiptIcon, AlertCircle, X, Loader2, Eye, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { customerApi, invoiceApi, paymentApi, studentApi } from '@/lib/api';

// ─── Types ───────────────────────────────────────────────────────────────────
interface Student {
  id: string;
  name: string;
  company?: string | null;
  phone?: string | null;
  email?: string | null;
  notes?: string | null;
}

interface FeeRecord {
  id: string;
  invoiceNumber: string;
  studentName: string;
  class: string;
  rollNo: string;
  feeType: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: string;
  createdAt: string;
  payments?: any[];
}

type FeeStatus = 'paid' | 'pending' | 'overdue' | 'partial';

const FEE_TYPES = ['All', 'Tuition Fee', 'Transport Fee', 'Hostel Fee', 'Exam Fee', 'Admission Fee', 'Books', 'Uniform'];
const PAYMENT_METHODS = ['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'ONLINE'];

const statusCls: Record<string, string> = {
  paid: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  overdue: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  partial: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
};

function computeStatus(inv: any, dueDateStr: string): FeeStatus {
  if (inv.status === 'PAID') return 'paid';
  if (inv.status === 'PARTIAL') return 'partial';
  const due = new Date(dueDateStr);
  const now = new Date();
  if (due < now) return 'overdue';
  return 'pending';
}

// ─── Collect Fee Modal ──────────────────────────────────────────────────────
function CollectFeeModal({
  student,
  onClose,
  onSaved,
}: {
  student?: Student | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [studentId, setStudentId] = useState(student?.id ?? '');
  const [feeType, setFeeType] = useState('Tuition Fee');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!student) {
      customerApi.getAll({ limit: '500' })
        .then((res: any) => {
          const raw = res.data?.data ?? res.data ?? [];
          setStudents(Array.isArray(raw) ? raw : []);
        })
        .catch(() => setError('Failed to load students'))
        .finally(() => setLoadingStudents(false));
    } else {
      setLoadingStudents(false);
    }
  }, [student]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const sid = student?.id ?? studentId;
    if (!sid) { setError('Please select a student.'); return; }
    const amtNum = parseFloat(amount);
    if (!amount || isNaN(amtNum) || amtNum <= 0) { setError('Enter a valid amount.'); return; }
    if (!dueDate) { setError('Please select a due date.'); return; }

    setSubmitting(true);
    try {
      const invoicePayload = {
        customerId: sid,
        type: 'SERVICE',
        notes: feeType,
        dueDate,
        items: [
          {
            description: feeType,
            quantity: 1,
            price: amtNum,
            gstPercent: 0,
          },
        ],
      };
      const invRes: any = await invoiceApi.create(invoicePayload);
      const invoice = invRes.data?.data ?? invRes.data;

      const paymentPayload: any = {
        invoiceId: invoice.id,
        customerId: sid,
        amount: amtNum,
        method: paymentMethod,
        status: 'COMPLETED',
      };
      await paymentApi.create(paymentPayload);

      // Also create a StudentFee record so it shows up in the fee records table
      await studentApi.createFee({
        studentId: sid,
        feeType,
        amount: amtNum,
        dueDate,
      });

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to collect fee. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-lg bg-background shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <h2 className="text-lg font-semibold">Collect Fee</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {!student && (
            <div className="space-y-2">
              <Label>Student *</Label>
              {loadingStudents ? (
                <div className="flex items-center gap-2 h-10 text-sm text-muted-foreground">
                  <Loader2 size={14} className="animate-spin" /> Loading…
                </div>
              ) : (
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">— Select student —</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}{s.company ? ` (${s.company})` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {student && (
            <div className="rounded-md bg-muted/50 px-4 py-3 space-y-1">
              <p className="font-semibold text-sm">{student.name}</p>
              {student.company && <p className="text-xs text-muted-foreground">Class: {student.company}</p>}
            </div>
          )}

          <div className="space-y-2">
            <Label>Fee Type *</Label>
            <select
              value={feeType}
              onChange={(e) => setFeeType(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {FEE_TYPES.filter((t) => t !== 'All').map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Amount (₹) *</Label>
            <Input type="number" min={0.01} step="0.01" value={amount}
              onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>

          <div className="space-y-2">
            <Label>Due Date *</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Payment Method</Label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={submitting}>
              {submitting
                ? <><Loader2 size={14} className="mr-2 animate-spin" />Processing…</>
                : `Collect ${amount ? formatCurrency(parseFloat(amount)) : ''}`}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Receipt View Modal ──────────────────────────────────────────────────────
function ReceiptViewModal({
  invoiceId,
  onClose,
}: {
  invoiceId: string;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    invoiceApi.getById(invoiceId)
      .then((res: any) => {
        if (!cancelled) {
          const inv = res.data?.data ?? res.data;
          setInvoice(inv);
        }
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load receipt.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [invoiceId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-lg rounded-lg bg-background shadow-xl p-8 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 size={18} className="animate-spin" /> Loading receipt…
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-lg rounded-lg bg-background shadow-xl p-8 text-center space-y-3">
          <AlertCircle size={40} className="mx-auto text-destructive opacity-60" />
          <p className="text-sm text-destructive">{error || 'Receipt not found.'}</p>
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  }

  const customer = invoice.customer || {};
  const items = invoice.items || [];
  const payment = (invoice.payments && invoice.payments[0]) || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-3xl rounded-lg bg-white shadow-xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">Payment Receipt</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer size={14} className="mr-2" /> Print
            </Button>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded text-gray-500">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Receipt Content */}
        <div className="flex-1 overflow-y-auto p-6" id="receipt-content">
          <div className="border-2 border-gray-200 rounded-lg p-8">
            {/* Receipt Header */}
            <div className="text-center mb-6 pb-4 border-b-2 border-gray-300">
              <h1 className="text-2xl font-bold text-[#1e40af]">Adyapan Technologies</h1>
              <p className="text-sm text-gray-500">School Fee Receipt</p>
            </div>

            {/* Receipt Info */}
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Receipt #</p>
                <p className="text-sm font-mono font-semibold">{invoice.invoiceNumber || 'N/A'}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Date</p>
                <p className="text-sm">{formatDate(invoice.createdAt)}</p>
              </div>
            </div>

            {/* Student Details */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="text-xs text-gray-500 uppercase font-semibold mb-2">Student Details</h3>
              <p className="text-sm font-semibold">{customer.name || 'N/A'}</p>
              {customer.company && <p className="text-xs text-gray-600">Class: {customer.company}</p>}
              {customer.phone && <p className="text-xs text-gray-600">Phone: {customer.phone}</p>}
              {customer.email && <p className="text-xs text-gray-600">Email: {customer.email}</p>}
            </div>

            {/* Fee Details Table */}
            <table className="w-full mb-6">
              <thead>
                <tr className="bg-[#1e40af] text-white">
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase">#</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Description</th>
                  <th className="px-3 py-2 text-center text-xs font-semibold uppercase">Qty</th>
                  <th className="px-3 py-2 text-right text-xs font-semibold uppercase">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.length > 0 ? items.map((item: any, idx: number) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-3 py-2 text-sm border-b border-gray-200">{idx + 1}</td>
                    <td className="px-3 py-2 text-sm border-b border-gray-200">{item.description}</td>
                    <td className="px-3 py-2 text-sm text-center border-b border-gray-200">{item.quantity}</td>
                    <td className="px-3 py-2 text-sm text-right border-b border-gray-200 font-medium">{formatCurrency(item.price)}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-3 py-2 text-sm text-center text-gray-400 border-b border-gray-200">
                      {invoice.notes || 'Fee payment'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end mb-6">
              <div className="w-60 space-y-1 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(invoice.subtotal || invoice.total || 0)}</span>
                </div>
                {invoice.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>- {formatCurrency(invoice.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base border-t-2 border-[#1e40af] pt-2 text-[#1e40af]">
                  <span>Total Paid</span>
                  <span>{formatCurrency(invoice.total || 0)}</span>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            {payment.method && (
              <div className="bg-green-50 rounded-lg p-4 mb-6">
                <h3 className="text-xs text-green-700 uppercase font-semibold mb-2">Payment Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-green-600">Method</p>
                    <p className="font-medium text-green-800">{payment.method}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-green-600">Status</p>
                    <p className="font-medium text-green-800">{(payment.status || 'COMPLETED').toLowerCase()}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="text-center text-xs text-gray-400 pt-4 border-t border-gray-200">
              <p>Thank you for the payment! This is a computer-generated receipt.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
//  School Billing Page (default export)
// ══════════════════════════════════════════════════════════════════════════════
export default function SchoolBillingPage() {
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [summary, setSummary] = useState({ totalStudents: 0, totalCollected: 0, pendingAmount: 0, overdueCount: 0 });
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFeeType, setSelectedFeeType] = useState('All');
  const [showCollectFee, setShowCollectFee] = useState(false);
  const [collectStudent, setCollectStudent] = useState<Student | null>(null);
  const [viewReceiptId, setViewReceiptId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const [feeRes, summaryRes] = await Promise.all([
        studentApi.getFees({ limit: '500' }),
        studentApi.getSummary(),
      ]);
      const feeData = feeRes.data?.data ?? feeRes.data ?? [];
      setFeeRecords(Array.isArray(feeData) ? feeData : []);

      const sumData = summaryRes.data?.data ?? summaryRes.data ?? {};
      setSummary({
        totalStudents: sumData.totalStudents ?? 0,
        totalCollected: sumData.totalCollected ?? 0,
        pendingAmount: sumData.pendingAmount ?? 0,
        overdueCount: sumData.overdueCount ?? 0,
      });
    } catch {
      setFetchError('Failed to load fee data. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const filteredRecords = feeRecords.filter((rec) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (rec.studentName || '').toLowerCase().includes(q) ||
      (rec.invoiceNumber || '').toLowerCase().includes(q) ||
      (rec.feeType || '').toLowerCase().includes(q);
    const matchesType = selectedFeeType === 'All' || rec.feeType === selectedFeeType;
    return matchesSearch && matchesType;
  });

  const handleExport = () => {
    if (filteredRecords.length === 0) return;
    const headers = ['Invoice #', 'Student Name', 'Fee Type', 'Amount', 'Paid', 'Due Date', 'Status'];
    const rows = filteredRecords.map((r) => [
      r.invoiceNumber, r.studentName, r.feeType,
      r.amount.toFixed(2), r.paidAmount.toFixed(2),
      formatDate(r.dueDate), r.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fee-records-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">School Billing</h1>
          <p className="text-sm text-gray-500">Manage student fees and payments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filteredRecords.length === 0}>
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => { setCollectStudent(null); setShowCollectFee(true); }}>
            <Plus size={16} className="mr-2" /> Collect Fee
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <GraduationCap size={20} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Students</p>
                <p className="text-xl font-bold">{summary.totalStudents}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                <ReceiptIcon size={20} className="text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Collected</p>
                <p className="text-xl font-bold">{formatCurrency(summary.totalCollected)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                <AlertCircle size={20} className="text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-xl font-bold">{formatCurrency(summary.pendingAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <AlertCircle size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Overdue</p>
                <p className="text-xl font-bold">{summary.overdueCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fee Type Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {FEE_TYPES.map((t) => (
          <Button
            key={t}
            variant={selectedFeeType === t ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedFeeType(t)}
            className={`shrink-0 ${selectedFeeType === t ? 'bg-adyapan hover:bg-adyapan-600' : ''}`}
          >
            {t}
          </Button>
        ))}
      </div>

      {/* Fee Records Table */}
      <Card>
        <CardContent className="pt-6">
          {/* Search */}
          <div className="relative w-full sm:w-72 mb-4">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by student, invoice, fee type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading fee records…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchData}>Retry</Button>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <ReceiptIcon size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No fee records found.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600"
                onClick={() => { setCollectStudent(null); setShowCollectFee(true); }}>
                <Plus size={14} className="mr-1" /> Record a fee
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Invoice #</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Student</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Fee Type</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Paid</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Due Date</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((rec, index) => {
                    const status = computeStatus(
                      { status: rec.paidAmount >= rec.amount ? 'PAID' : rec.status === 'PARTIAL' ? 'PARTIAL' : 'PENDING' },
                      rec.dueDate
                    );
                    return (
                      <motion.tr
                        key={rec.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.03 }}
                        className="border-b last:border-0 hover:bg-muted/50"
                      >
                        <td className="py-3 text-sm font-mono font-medium">{rec.invoiceNumber}</td>
                        <td className="py-3 text-sm font-medium">{rec.studentName}</td>
                        <td className="py-3 text-sm">{rec.feeType}</td>
                        <td className="py-3 text-sm font-semibold">{formatCurrency(rec.amount)}</td>
                        <td className="py-3 text-sm">{formatCurrency(rec.paidAmount)}</td>
                        <td className="py-3 text-sm">{formatDate(rec.dueDate)}</td>
                        <td className="py-3">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusCls[status] || statusCls.pending}`}>
                            {status}
                          </span>
                        </td>
                        <td className="py-3">
                          <Button variant="ghost" size="icon" className="h-8 w-8" title="View Receipt"
                            onClick={() => setViewReceiptId(rec.id)}>
                            <Eye size={14} />
                          </Button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {showCollectFee && (
        <CollectFeeModal
          student={collectStudent}
          onClose={() => setShowCollectFee(false)}
          onSaved={fetchData}
        />
      )}

      {viewReceiptId && (
        <ReceiptViewModal
          invoiceId={viewReceiptId}
          onClose={() => setViewReceiptId(null)}
        />
      )}
    </div>
  );
}
