import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Loader2, UserPlus, ShoppingCart, IndianRupee, Percent, Hash, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { invoiceApi, customerApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

interface Customer {
  id: string;
  name: string;
  company?: string;
  phone?: string;
}

interface LineItem {
  description: string;
  quantity: number;
  price: number;
  gstPercent: number;
}

const GST_RATES = [0, 5, 12, 18, 28];

const emptyItem = (): LineItem => ({
  description: '',
  quantity: 1,
  price: 0,
  gstPercent: 18,
});

function QuickAddCustomer({ onAdded }: { onAdded: (c: Customer) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSave = async () => {
    setErr('');
    if (!name.trim()) { setErr('Customer name to batao!'); return; }
    if (!phone.trim()) { setErr('Phone number to daalo!'); return; }
    try {
      setSaving(true);
      const res = await customerApi.create({ name: name.trim(), phone: phone.trim(), company: company.trim() || undefined });
      const created = res.data?.data ?? res.data;
      onAdded(created);
      setOpen(false);
      setName(''); setPhone(''); setCompany('');
      toast({ title: '✅ Customer add ho gaya!', description: `${created.name} successfully created.` });
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Customer add nahi ho paaya. Try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs text-orange-600 hover:text-orange-700 hover:underline mt-1.5 font-medium"
      >
        <UserPlus size={13} /> Naya Customer Add karein
      </button>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
      className="rounded-xl border border-orange-200 bg-orange-50 p-4 space-y-3 mt-2"
    >
      <p className="text-xs font-bold text-orange-700 uppercase tracking-wider">➕ Quick Add Customer</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Input placeholder="Naam *" value={name} onChange={(e) => setName(e.target.value)} className="h-9 text-sm border-orange-200 bg-white" />
        <Input placeholder="Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-9 text-sm border-orange-200 bg-white" />
        <Input placeholder="Company (optional)" value={company} onChange={(e) => setCompany(e.target.value)} className="h-9 text-sm border-orange-200 bg-white" />
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={() => setOpen(false)} disabled={saving}>Cancel</Button>
        <Button type="button" size="sm" className="h-8 text-xs bg-gradient-to-r from-orange-500 to-red-500 text-white" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 size={12} className="animate-spin mr-1" /> : null} Save Customer
        </Button>
      </div>
    </motion.div>
  );
}

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

export default function QuickBillingModal({ onClose, onCreated }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [customerErr, setCustomerErr] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadCustomers = useCallback(() => {
    setLoadingCustomers(true);
    setCustomerErr('');
    customerApi.getAll({ limit: '200' })
      .then((res) => {
        const raw = res.data;
        const data = raw?.data ?? raw ?? [];
        const arr = Array.isArray(data) ? data : [];
        setCustomers(arr);
        if (arr.length === 0) setCustomerErr('Abhi koi customer nahi hai. Pehle customer add karo!');
      })
      .catch(() => {
        setCustomerErr('Customers load nahi ho paaye. Backend check karo.');
        setCustomers([]);
      })
      .finally(() => setLoadingCustomers(false));
  }, []);

  useEffect(() => { loadCustomers(); }, [loadCustomers]);

  const handleCustomerAdded = (c: Customer) => {
    setCustomers((prev) => [...prev, c]);
    setCustomerId(c.id);
    setCustomerErr('');
  };

  const subtotal = items.reduce((s, i) => s + i.quantity * i.price, 0);
  const totalGst = items.reduce((s, i) => s + (i.quantity * i.price * i.gstPercent) / 100, 0);
  const grandTotal = Math.round(subtotal + totalGst);

  const updateItem = (idx: number, field: keyof LineItem, value: string | number) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerId) { setError('Pehle customer select karo!'); return; }
    if (items.some((i) => !i.description.trim())) { setError('Item ka description to daalo!'); return; }
    if (items.some((i) => i.quantity <= 0)) { setError('Quantity 0 se zyada honi chahiye!'); return; }
    try {
      setSubmitting(true);
      await invoiceApi.create({ customerId, type: 'TAX_INVOICE', items, notes: notes.trim() || undefined });
      toast({ title: '✅ Bill ban gaya!', description: 'Invoice database me save ho gaya hai.' });
      onCreated();
      onClose();
    } catch (err: any) {
      const message = err?.response?.data?.message ?? 'Kuch gadbad hui. Invoice create nahi ho paaya.';
      setError(message);
      toast({ title: '❌ Fail', description: message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl max-h-[95vh] flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg">
              <ShoppingCart size={18} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Quick Billing</h2>
              <p className="text-xs text-gray-400">Naya invoice banao - 2 minute me</p>
            </div>
          </div>
          <button onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
            {/* Customer Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                <UserPlus size={14} className="text-orange-500" /> Customer <span className="text-red-500">*</span>
              </Label>
              {loadingCustomers ? (
                <div className="flex items-center gap-2 h-10 text-sm text-gray-400">
                  <Loader2 size={14} className="animate-spin" /> Customers load ho rahe...
                </div>
              ) : (
                <div className="space-y-1">
                  <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}
                    className="flex h-11 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none transition-colors"
                  >
                    <option value="">-- Customer chuno --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ''}{c.phone ? ` · ${c.phone}` : ''}</option>
                    ))}
                  </select>
                  <QuickAddCustomer onAdded={handleCustomerAdded} />
                  {customerErr && !customerId && <p className="text-xs text-orange-600">{customerErr}</p>}
                </div>
              )}
            </div>

            {/* Items */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                <FileText size={14} className="text-orange-500" /> Item Details <span className="text-red-500">*</span>
              </Label>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    className="rounded-xl border border-gray-200 bg-gray-50/50 p-3 space-y-2"
                  >
                    <Input value={item.description} onChange={(e) => updateItem(idx, 'description', e.target.value)}
                      placeholder="Item ka naam (e.g. Website Design)" className="h-10 text-sm border-gray-200 bg-white" />
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-[10px] font-medium text-gray-400 uppercase flex items-center gap-1 mb-1"><Hash size={11} /> Qty</Label>
                        <Input type="number" min={1} value={item.quantity}
                          onChange={(e) => updateItem(idx, 'quantity', parseFloat(e.target.value) || 0)}
                          className="h-9 text-sm border-gray-200 bg-white text-center" />
                      </div>
                      <div>
                        <Label className="text-[10px] font-medium text-gray-400 uppercase flex items-center gap-1 mb-1"><IndianRupee size={11} /> Price</Label>
                        <Input type="number" min={0} step="0.01" value={item.price}
                          onChange={(e) => updateItem(idx, 'price', parseFloat(e.target.value) || 0)}
                          className="h-9 text-sm border-gray-200 bg-white text-center" placeholder="0.00" />
                      </div>
                      <div>
                        <Label className="text-[10px] font-medium text-gray-400 uppercase flex items-center gap-1 mb-1"><Percent size={11} /> GST</Label>
                        <select value={item.gstPercent} onChange={(e) => updateItem(idx, 'gstPercent', parseFloat(e.target.value))}
                          className="flex h-9 w-full rounded-lg border border-gray-200 bg-white px-2 text-sm text-center text-gray-700 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none"
                        >
                          {GST_RATES.map((r) => (<option key={r} value={r}>{r}%</option>))}
                        </select>
                      </div>
                    </div>
                    {item.quantity > 0 && item.price > 0 && (
                      <div className="text-right text-xs text-gray-500">
                        Line total: <span className="font-semibold text-gray-700">{formatCurrency(item.quantity * item.price)}</span>
                        <span className="text-gray-400"> + GST {formatCurrency((item.quantity * item.price * item.gstPercent) / 100)}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Notes (Optional)</Label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                placeholder="Thank you for your business! Dhanyavaad!" rows={2}
                className="flex w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm placeholder:text-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-200 focus:outline-none resize-none transition-colors"
              />
            </div>

            {/* Totals */}
            <div className="rounded-xl bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200 p-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal (items ka total)</span><span className="font-medium">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Total GST</span><span className="font-medium">{formatCurrency(totalGst)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-gray-900 border-t border-orange-200 pt-2">
                <span>Grand Total - Kul Yahi Dena Hai</span><span className="text-orange-600">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            {/* Error */}
            {error && (
              <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2.5 border border-red-200"
              >⚠️ {error}</motion.p>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50 shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 h-11 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-100" disabled={submitting}>Cancel</Button>
            <Button type="submit" disabled={submitting}
              className="flex-1 h-11 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold shadow-lg shadow-orange-200 hover:from-orange-400 hover:to-red-400 hover:shadow-xl transition-all duration-300"
            >
              {submitting ? <><Loader2 size={16} className="mr-2 animate-spin" /> Bann raha hai...</> : <><ShoppingCart size={16} className="mr-2" /> Create Bill - Bill Banao</>}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
