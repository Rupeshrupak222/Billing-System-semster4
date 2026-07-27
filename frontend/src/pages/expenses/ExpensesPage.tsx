import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Edit, Trash2, Loader2, Receipt, X } from 'lucide-react';
import { ConfirmDeleteModal } from '@/components/ui/confirm-delete-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { expenseApi, CreateExpensePayload } from '@/lib/api';

interface Expense {
  id: string;
  category: string;
  description?: string;
  amount: number;
  date: string;
  paidTo?: string;
  method?: string;
  notes?: string;
}

const CATEGORIES = ['Rent', 'Salary', 'Marketing', 'Internet', 'Electricity', 'Fuel', 'Maintenance', 'Travel', 'Office Supplies', 'Misc'];
const METHODS    = ['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'ONLINE'];
const METHOD_LABELS: Record<string, string> = { CASH: 'Cash', UPI: 'UPI', CARD: 'Card', BANK_TRANSFER: 'Bank Transfer', CHEQUE: 'Cheque', ONLINE: 'Online' };

// ── Add / Edit Expense Modal ──────────────────────────────────
function ExpenseModal({ expense, onClose, onSaved }: { expense?: Expense | null; onClose: () => void; onSaved: () => void }) {
  const [category,    setCategory]    = useState(expense?.category    ?? 'Misc');
  const [description, setDescription] = useState(expense?.description ?? '');
  const [amount,      setAmount]      = useState(expense?.amount      ?? '');
  const [date,        setDate]        = useState(expense?.date        ? expense.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [paidTo,      setPaidTo]      = useState(expense?.paidTo      ?? '');
  const [method,      setMethod]      = useState(expense?.method      ?? 'CASH');
  const [notes,       setNotes]       = useState(expense?.notes       ?? '');
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amt = parseFloat(String(amount));
    if (!category)        { setError('Category is required.'); return; }
    if (!amt || amt <= 0) { setError('Enter a valid amount.'); return; }
    if (!date)            { setError('Date is required.'); return; }

    const payload: CreateExpensePayload = {
      category, amount: amt, date,
      description: description || undefined,
      paidTo:      paidTo      || undefined,
      method:      method      || undefined,
      notes:       notes       || undefined,
    };

    try {
      setSubmitting(true);
      if (expense) {
        await expenseApi.update(expense.id, payload);
      } else {
        await expenseApi.create(payload);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to save expense.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <h2 className="text-lg font-semibold">{expense ? 'Edit Expense' : 'Add Expense'}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">

            {/* Category + Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category *</Label>
                <select value={category} onChange={(e) => setCategory(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Date *</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label>Amount (₹) *</Label>
              <Input type="number" min={0.01} step="0.01" value={amount} placeholder="0.00"
                onChange={(e) => setAmount(e.target.value)} />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="What was this expense for?" />
            </div>

            {/* Paid To + Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Paid To</Label>
                <Input value={paidTo} onChange={(e) => setPaidTo(e.target.value)}
                  placeholder="Vendor / Person name" />
              </div>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <select value={method} onChange={(e) => setMethod(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {METHODS.map((m) => <option key={m} value={m}>{METHOD_LABELS[m] ?? m}</option>)}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes</Label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes..." rows={2}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none" />
            </div>

            {error && <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>}
          </div>

          <div className="flex gap-3 px-6 py-4 border-t shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={submitting}>Cancel</Button>
            <Button type="submit" className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={submitting}>
              {submitting ? <><Loader2 size={14} className="mr-2 animate-spin" />Saving…</> : expense ? 'Update Expense' : 'Add Expense'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
const FILTER_CATEGORIES = ['All', ...CATEGORIES];

export default function ExpensesPage() {
  const [expenses, setExpenses]         = useState<Expense[]>([]);
  const [loading, setLoading]           = useState(true);
  const [fetchError, setFetchError]     = useState('');
  const [searchQuery, setSearchQuery]   = useState('');
  const [selectedCat, setSelectedCat]   = useState('All');
  const [showModal, setShowModal]       = useState(false);
  const [selected, setSelected]         = useState<Expense | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res  = await expenseApi.getAll({ limit: '200' });
      const data = res.data?.data ?? res.data ?? [];
      setExpenses(Array.isArray(data) ? data : []);
    } catch {
      setFetchError('Failed to load expenses. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const filtered = expenses.filter((e) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      (e.description ?? '').toLowerCase().includes(q) ||
      (e.paidTo      ?? '').toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q);
    const matchCat = selectedCat === 'All' || e.category === selectedCat;
    return matchSearch && matchCat;
  });

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0);
  const totalAll      = expenses.reduce((s, e) => s + e.amount, 0);

  const handleEdit = (e: Expense) => { setSelected(e); setShowModal(true); };

  const handleDelete = async (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await expenseApi.delete(deleteConfirmId);
      setExpenses((prev) => prev.filter((e) => e.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete expense.');
      setDeleteConfirmId(null);
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    const headers = ['Category', 'Description', 'Amount', 'Date', 'Paid To', 'Method', 'Notes'];
    const rows = filtered.map((e) => [
      e.category, e.description ?? '', e.amount.toFixed(2),
      formatDate(e.date), e.paidTo ?? '',
      METHOD_LABELS[e.method ?? ''] ?? (e.method ?? ''), e.notes ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'expenses-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Expenses</h1>
          <p className="text-sm text-muted-foreground">Track business expenses</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600"
            onClick={() => { setSelected(null); setShowModal(true); }}>
            <Plus size={16} className="mr-2" /> Add Expense
          </Button>
        </div>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Expenses</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(totalAll)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Filtered Total</p>
            <p className="text-2xl font-bold text-orange-500">{formatCurrency(totalFiltered)}</p>
          </CardContent></Card>
        </div>
      )}

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {FILTER_CATEGORIES.map((cat) => (
          <Button key={cat} variant={selectedCat === cat ? 'default' : 'outline'} size="sm"
            onClick={() => setSelectedCat(cat)}
            className={`shrink-0 ${selectedCat === cat ? 'bg-adyapan hover:bg-adyapan-600' : ''}`}>
            {cat}
          </Button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">Expense Records ({filtered.length})</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search expenses..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading expenses…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchExpenses}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <Receipt size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No expenses yet.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600"
                onClick={() => { setSelected(null); setShowModal(true); }}>
                <Plus size={14} className="mr-1" /> Add your first expense
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Category</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Description</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Paid To</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Method</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((expense, index) => (
                    <motion.tr key={expense.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.04 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3">
                        <span className="inline-flex rounded-full bg-adyapan/10 px-2 py-0.5 text-xs font-medium text-adyapan">
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-3 text-sm">{expense.description ?? '—'}</td>
                      <td className="py-3 text-sm">{expense.paidTo ?? '—'}</td>
                      <td className="py-3 text-sm font-semibold text-destructive">{formatCurrency(expense.amount)}</td>
                      <td className="py-3 text-sm">{METHOD_LABELS[expense.method ?? ''] ?? (expense.method ?? '—')}</td>
                      <td className="py-3 text-sm text-muted-foreground">{formatDate(expense.date)}</td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(expense)}>
                            <Edit size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(expense.id)}>
                            <Trash2 size={14} />
                          </Button>
                        </div>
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
        <ExpenseModal
          expense={selected}
          onClose={() => setShowModal(false)}
          onSaved={fetchExpenses}
        />
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteConfirmId}
        title="Delete Expense"
        message="Are you sure you want to delete this expense? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
}
