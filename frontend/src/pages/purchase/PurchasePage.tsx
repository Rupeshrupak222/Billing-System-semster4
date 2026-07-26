import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Eye, Trash2, Loader2, ShoppingCart, X, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { purchaseApi, CreatePurchasePayload, CreateSupplierPayload } from '@/lib/api';
import { ConfirmDeleteModal } from '@/components/ui/confirm-delete-modal';
import PurchaseViewModal from './components/PurchaseViewModal';

interface Supplier { id: string; name: string; company?: string; }
interface Purchase {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplier?: { name: string; company?: string };
  subtotal: number;
  gstAmount: number;
  total: number;
  status: string;
  notes?: string;
  date: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING:   'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  RECEIVED:  'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  PARTIAL:   'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const PO_STATUSES = ['PENDING', 'RECEIVED', 'PARTIAL', 'CANCELLED'];

// ── New Purchase Order Modal ──────────────────────────────────
function NewPurchaseModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [suppliers, setSuppliers]     = useState<Supplier[]>([]);
  const [loadingS,  setLoadingS]      = useState(true);
  const [supplierId, setSupplierId]   = useState('');
  const [subtotal,   setSubtotal]     = useState('');
  const [gstAmount,  setGstAmount]    = useState('');
  const [total,      setTotal]        = useState('');
  const [status,     setStatus]       = useState('PENDING');
  const [notes,      setNotes]        = useState('');
  const [date,       setDate]         = useState(new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting]   = useState(false);
  const [error,      setError]        = useState('');

  // Quick-add supplier
  const [showAddSupp,  setShowAddSupp]  = useState(false);
  const [suppName,     setSuppName]     = useState('');
  const [suppCompany,  setSuppCompany]  = useState('');
  const [suppPhone,    setSuppPhone]    = useState('');
  const [savingSupp,   setSavingSupp]   = useState(false);
  const [suppErr,      setSuppErr]      = useState('');

  useEffect(() => {
    purchaseApi.getSuppliers()
      .then((res) => {
        const data = res.data?.data ?? res.data ?? [];
        setSuppliers(Array.isArray(data) ? data : []);
      })
      .catch(() => setSuppliers([]))
      .finally(() => setLoadingS(false));
  }, []);

  // Auto-calc total
  useEffect(() => {
    const sub = parseFloat(subtotal) || 0;
    const gst = parseFloat(gstAmount) || 0;
    if (sub > 0 || gst > 0) setTotal((sub + gst).toFixed(2));
  }, [subtotal, gstAmount]);

  const handleAddSupplier = async () => {
    setSuppErr('');
    if (!suppName.trim()) { setSuppErr('Name is required.'); return; }
    try {
      setSavingSupp(true);
      const payload: CreateSupplierPayload = { name: suppName, company: suppCompany || undefined, phone: suppPhone || undefined };
      const res = await purchaseApi.createSupplier(payload);
      const created = res.data?.data ?? res.data;
      setSuppliers((prev) => [...prev, created]);
      setSupplierId(created.id);
      setShowAddSupp(false);
      setSuppName(''); setSuppCompany(''); setSuppPhone('');
    } catch (e: any) {
      setSuppErr(e?.response?.data?.message ?? 'Failed to add supplier.');
    } finally { setSavingSupp(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const tot = parseFloat(total);
    if (!supplierId)       { setError('Please select a supplier.'); return; }
    if (!tot || tot <= 0)  { setError('Enter a valid total amount.'); return; }

    const payload: CreatePurchasePayload = {
      supplierId, total: tot,
      subtotal:  parseFloat(subtotal)  || undefined,
      gstAmount: parseFloat(gstAmount) || undefined,
      status, notes: notes || undefined, date,
    };

    try {
      setSubmitting(true);
      await purchaseApi.create(payload);
      onSaved(); onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to create purchase order.');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <h2 className="text-lg font-semibold">New Purchase Order</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">

            {/* Supplier */}
            <div className="space-y-2">
              <Label>Supplier *</Label>
              {loadingS ? (
                <div className="flex items-center gap-2 h-10 text-sm text-muted-foreground">
                  <Loader2 size={14} className="animate-spin" /> Loading…
                </div>
              ) : (
                <div className="space-y-1">
                  <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <option value="">— Select supplier —</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}{s.company ? ` (${s.company})` : ''}</option>
                    ))}
                  </select>

                  {/* Quick-add supplier */}
                  {!showAddSupp ? (
                    <button type="button" onClick={() => setShowAddSupp(true)}
                      className="flex items-center gap-1 text-xs text-adyapan hover:underline mt-1">
                      <UserPlus size={12} /> Add new supplier
                    </button>
                  ) : (
                    <div className="rounded-md border border-adyapan/30 bg-muted/30 p-3 space-y-2 mt-1">
                      <p className="text-xs font-semibold text-adyapan">Quick Add Supplier</p>
                      <div className="grid grid-cols-2 gap-2">
                        <Input placeholder="Name *" value={suppName} onChange={(e) => setSuppName(e.target.value)} className="h-8 text-sm" />
                        <Input placeholder="Phone"  value={suppPhone} onChange={(e) => setSuppPhone(e.target.value)} className="h-8 text-sm" />
                        <Input placeholder="Company" value={suppCompany} onChange={(e) => setSuppCompany(e.target.value)} className="h-8 text-sm col-span-2" />
                      </div>
                      {suppErr && <p className="text-xs text-destructive">{suppErr}</p>}
                      <div className="flex gap-2 justify-end">
                        <Button type="button" variant="outline" size="sm" className="h-7 text-xs"
                          onClick={() => setShowAddSupp(false)} disabled={savingSupp}>Cancel</Button>
                        <Button type="button" size="sm" className="h-7 text-xs bg-adyapan hover:bg-adyapan-600"
                          onClick={handleAddSupplier} disabled={savingSupp}>
                          {savingSupp ? <Loader2 size={12} className="animate-spin mr-1" /> : null} Save
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Date + Status */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date *</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select value={status} onChange={(e) => setStatus(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {PO_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Amounts */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Subtotal (₹)</Label>
                <Input type="number" min={0} step="0.01" value={subtotal} placeholder="0.00"
                  onChange={(e) => setSubtotal(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>GST (₹)</Label>
                <Input type="number" min={0} step="0.01" value={gstAmount} placeholder="0.00"
                  onChange={(e) => setGstAmount(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Total (₹) *</Label>
                <Input type="number" min={0.01} step="0.01" value={total} placeholder="0.00"
                  onChange={(e) => setTotal(e.target.value)} className="font-semibold" />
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
              {submitting ? <><Loader2 size={14} className="mr-2 animate-spin" />Creating…</> : 'Create PO'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
const TABS = ['All', 'PENDING', 'RECEIVED', 'PARTIAL', 'CANCELLED'];

export default function PurchasePage() {
  const [purchases, setPurchases]     = useState<Purchase[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab]     = useState('All');
  const [showModal, setShowModal]     = useState(false);
const [viewPurchaseId, setViewPurchaseId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchPurchases = useCallback(async () => {
    setLoading(true); setFetchError('');
    try {
      const res  = await purchaseApi.getAll({ limit: '200' });
      const data = res.data?.data ?? res.data ?? [];
      setPurchases(Array.isArray(data) ? data : []);
    } catch {
      setFetchError('Failed to load purchases. Make sure the backend is running.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPurchases(); }, [fetchPurchases]);

  const filtered = purchases.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      p.purchaseNumber.toLowerCase().includes(q) ||
      (p.supplier?.name ?? '').toLowerCase().includes(q);
    const matchTab = activeTab === 'All' || p.status === activeTab;
    return matchSearch && matchTab;
  });

  const totalAll     = purchases.reduce((s, p) => s + p.total, 0);
  const totalPending = purchases.filter((p) => p.status === 'PENDING' || p.status === 'PARTIAL').reduce((s, p) => s + p.total, 0);

const handleDelete = async (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await purchaseApi.delete(deleteConfirmId);
      setPurchases((prev) => prev.filter((p) => p.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete purchase order.');
      setDeleteConfirmId(null);
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    const headers = ['PO Number', 'Supplier', 'Subtotal', 'GST', 'Total', 'Status', 'Date', 'Notes'];
    const rows = filtered.map((p) => [
      p.purchaseNumber, p.supplier?.name ?? '',
      p.subtotal.toFixed(2), p.gstAmount.toFixed(2), p.total.toFixed(2),
      p.status, formatDate(p.date ?? p.createdAt), p.notes ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'purchase-orders-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Purchase</h1>
          <p className="text-sm text-muted-foreground">Manage purchase orders and suppliers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => setShowModal(true)}>
            <Plus size={16} className="mr-2" /> New Purchase Order
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Total Purchases</p>
          <p className="text-xl font-bold">{formatCurrency(totalAll)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Pending Payments</p>
          <p className="text-xl font-bold text-orange-500">{formatCurrency(totalPending)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Total Orders</p>
          <p className="text-xl font-bold">{purchases.length}</p>
        </CardContent></Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {TABS.map((tab) => (
          <Button key={tab} variant={activeTab === tab ? 'default' : 'outline'} size="sm"
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 ${activeTab === tab ? 'bg-adyapan hover:bg-adyapan-600' : ''}`}>
            {tab}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">Purchase Orders ({filtered.length})</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search purchases..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading purchases…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchPurchases}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <ShoppingCart size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No purchase orders yet.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => setShowModal(true)}>
                <Plus size={14} className="mr-1" /> Create first purchase order
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">PO Number</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Supplier</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Total</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((purchase, index) => (
                    <motion.tr key={purchase.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.04 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 text-sm font-mono font-medium">{purchase.purchaseNumber}</td>
                      <td className="py-3">
                        <p className="text-sm">{purchase.supplier?.name ?? '—'}</p>
                        {purchase.supplier?.company && <p className="text-xs text-muted-foreground">{purchase.supplier.company}</p>}
                      </td>
                      <td className="py-3">
                        <p className="text-sm font-semibold">{formatCurrency(purchase.total)}</p>
                        {purchase.gstAmount > 0 && <p className="text-xs text-muted-foreground">GST: {formatCurrency(purchase.gstAmount)}</p>}
                      </td>
                      <td className="py-3 text-sm text-muted-foreground">{formatDate(purchase.date ?? purchase.createdAt)}</td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[purchase.status] ?? ''}`}>
                          {purchase.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8"
                            onClick={() => setViewPurchaseId(purchase.id)}>
                            <Eye size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(purchase.id)}>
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
        <NewPurchaseModal onClose={() => setShowModal(false)} onSaved={fetchPurchases} />
      )}
{viewPurchaseId && (
        <PurchaseViewModal purchaseId={viewPurchaseId} onClose={() => setViewPurchaseId(null)} />
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteConfirmId}
        title="Delete Purchase Order"
        message="Are you sure you want to delete this purchase order? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
}
