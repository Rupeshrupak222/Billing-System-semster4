import { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, Loader2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { invoiceApi, customerApi, CreateInvoicePayload } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

interface Customer {
  id: string;
  name: string;
  company?: string;
}

interface LineItem {
  description: string;
  quantity: number;
  price: number;
  gstPercent: number;
}

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

const INVOICE_TYPES = [
  { label: 'Tax Invoice',       value: 'TAX_INVOICE' },
  { label: 'Retail Invoice',    value: 'RETAIL_INVOICE' },
  { label: 'Estimate',          value: 'ESTIMATE' },
  { label: 'Quotation',         value: 'QUOTATION' },
  { label: 'Proforma',          value: 'PROFORMA' },
  { label: 'Credit Note',       value: 'CREDIT_NOTE' },
  { label: 'Debit Note',        value: 'DEBIT_NOTE' },
  { label: 'Delivery Challan',  value: 'DELIVERY_CHALLAN' },
];

const GST_RATES = [0, 5, 12, 18, 28];

const newItem = (): LineItem => ({ description: '', quantity: 1, price: 0, gstPercent: 18 });

// ── Inline quick-add customer form ────────────────────────────
function AddCustomerInline({ onAdded }: { onAdded: (c: Customer) => void }) {
  const [open, setOpen]         = useState(false);
  const [name, setName]         = useState('');
  const [company, setCompany]   = useState('');
  const [phone, setPhone]       = useState('');
  const [email, setEmail]       = useState('');
  const [saving, setSaving]     = useState(false);
  const [err, setErr]           = useState('');

  const handleSave = async () => {
    setErr('');
    if (!name.trim())  { setErr('Name is required.'); return; }
    if (!phone.trim()) { setErr('Phone is required.'); return; }
    try {
      setSaving(true);
      const res = await customerApi.create({ name, company, phone, email });
      const created = res.data?.data ?? res.data;
      onAdded(created);
      setOpen(false);
      setName(''); setCompany(''); setPhone(''); setEmail('');
    } catch (e: any) {
      setErr(e?.response?.data?.message ?? 'Failed to add customer.');
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1 text-xs text-adyapan hover:underline mt-1"
      >
        <UserPlus size={12} /> Add new customer
      </button>
    );
  }

  return (
    <div className="rounded-md border border-adyapan/30 bg-muted/30 p-3 space-y-2 mt-1">
      <p className="text-xs font-semibold text-adyapan">Quick Add Customer</p>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Input placeholder="Name *" value={name} onChange={(e) => setName(e.target.value)} className="h-8 text-sm" />
        </div>
        <div>
          <Input placeholder="Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-8 text-sm" />
        </div>
        <div>
          <Input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} className="h-8 text-sm" />
        </div>
        <div>
          <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-8 text-sm" />
        </div>
      </div>
      {err && <p className="text-xs text-destructive">{err}</p>}
      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => setOpen(false)} disabled={saving}>
          Cancel
        </Button>
        <Button type="button" size="sm" className="h-7 text-xs bg-adyapan hover:bg-adyapan-600" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 size={12} className="animate-spin mr-1" /> : null}
          Save Customer
        </Button>
      </div>
    </div>
  );
}

export default function CreateInvoiceModal({ onClose, onCreated }: Props) {
  const [customers, setCustomers]           = useState<Customer[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [customerError, setCustomerError]   = useState('');

  const [customerId, setCustomerId]   = useState('');
  const [type, setType]               = useState('TAX_INVOICE');
  const [items, setItems]             = useState<LineItem[]>([newItem()]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [shipping, setShipping]       = useState(0);
  const [notes, setNotes]             = useState('');
  const [terms, setTerms]             = useState('');
  const [dueDate, setDueDate]         = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [error, setError]             = useState('');
  const [itemErrors, setItemErrors]   = useState<boolean[]>([]);
  const itemsRef = useRef<HTMLDivElement>(null);

  const loadCustomers = () => {
    setLoadingCustomers(true);
    setCustomerError('');
    customerApi
      .getAll({ limit: '200' })
      .then((res) => {
        const raw  = res.data;
        const data = raw?.data ?? raw ?? [];
        const arr  = Array.isArray(data) ? data : [];
        setCustomers(arr);
        if (arr.length === 0) setCustomerError('no_customers');
      })
      .catch((err) => {
        setCustomerError(err?.response?.data?.message ?? err?.message ?? 'Failed to load customers');
        setCustomers([]);
      })
      .finally(() => setLoadingCustomers(false));
  };

  useEffect(() => { loadCustomers(); }, []);

  // When a customer is added inline, append + auto-select it
  const handleCustomerAdded = (c: Customer) => {
    setCustomers((prev) => [...prev, c]);
    setCustomerId(c.id);
    setCustomerError('');
  };

  // live totals
  const subtotal         = items.reduce((s, i) => s + i.quantity * i.price, 0);
  const totalGst         = items.reduce((s, i) => s + (i.quantity * i.price * i.gstPercent) / 100, 0);
  const discountAmount   = (subtotal * discountPercent) / 100;
  const grandTotal       = Math.round(subtotal + totalGst - discountAmount + shipping);

  const updateItem = (idx: number, field: keyof LineItem, value: string | number) =>
    setItems((prev) => prev.map((it, i) => i === idx ? { ...it, [field]: value } : it));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setItemErrors([]);

    if (!customerId) { setError('Please select a customer.'); return; }

    // Validate items — mark each with missing description
    const emptyDesc = items.map((i) => !i.description.trim());
    if (emptyDesc.some(Boolean)) {
      setItemErrors(emptyDesc);
      setError('Please fill in the description for all items.');
      itemsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const emptyQty = items.some((i) => i.quantity <= 0);
    if (emptyQty) { setError('All items need a quantity greater than 0.'); return; }

    const payload: CreateInvoicePayload = {
      customerId, type, items,
      discount: discountAmount || undefined,
      shipping: shipping || undefined,
      notes:    notes    || undefined,
      terms:    terms    || undefined,
      dueDate:  dueDate  || undefined,
    };

    try {
      setSubmitting(true);
      await invoiceApi.create(payload);
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to create invoice. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-3xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <h2 className="text-lg font-semibold">Create Invoice</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">

            {/* Customer + Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Customer *</Label>
                {loadingCustomers ? (
                  <div className="flex items-center gap-2 h-10 text-sm text-muted-foreground">
                    <Loader2 size={14} className="animate-spin" /> Loading…
                  </div>
                ) : customerError && customerError !== 'no_customers' ? (
                  <div className="space-y-1">
                    <select disabled className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm opacity-50">
                      <option>— Failed to load —</option>
                    </select>
                    <p className="text-xs text-destructive">{customerError}</p>
                    <AddCustomerInline onAdded={handleCustomerAdded} />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <select
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option value="">— Select customer —</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}{c.company ? ` (${c.company})` : ''}
                        </option>
                      ))}
                    </select>
                    <AddCustomerInline onAdded={handleCustomerAdded} />
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label>Invoice Type *</Label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {INVOICE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Due Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Due Date</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            {/* Line items */}
            <div className="space-y-2" ref={itemsRef}>
              <div className="flex items-center justify-between">
                <Label>Items *</Label>
                <Button type="button" variant="outline" size="sm" onClick={() => setItems((p) => [...p, newItem()])}>
                  <Plus size={14} className="mr-1" /> Add Item
                </Button>
              </div>

              <div className="rounded-md border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground min-w-[180px]">Description</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground w-20">Qty</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground w-28">Price (₹)</th>
                      <th className="text-left px-3 py-2 font-medium text-muted-foreground w-24">GST %</th>
                      <th className="text-right px-3 py-2 font-medium text-muted-foreground w-28">Amount</th>
                      <th className="w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, idx) => {
                      const lineAmt = item.quantity * item.price;
                      const lineGst = (lineAmt * item.gstPercent) / 100;
                      return (
                        <tr key={idx} className="border-t">
                          <td className="px-2 py-1.5">
                            <Input
                              value={item.description}
                              onChange={(e) => {
                                updateItem(idx, 'description', e.target.value);
                                if (e.target.value.trim()) {
                                  setItemErrors((prev) => prev.map((v, i) => i === idx ? false : v));
                                }
                              }}
                              placeholder="Item description"
                              className={`h-8 text-sm ${itemErrors[idx] ? 'border-destructive ring-1 ring-destructive' : ''}`}
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <Input
                              type="number" min={1}
                              value={item.quantity}
                              onChange={(e) => updateItem(idx, 'quantity', parseFloat(e.target.value) || 0)}
                              className="h-8 text-sm"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <Input
                              type="number" min={0} step="0.01"
                              value={item.price || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateItem(idx, 'price', val === '' ? 0 : parseFloat(val));
                              }}
                              className="h-8 text-sm"
                              placeholder="0"
                            />
                          </td>
                          <td className="px-2 py-1.5">
                            <select
                              value={item.gstPercent}
                              onChange={(e) => updateItem(idx, 'gstPercent', parseFloat(e.target.value))}
                              className="flex h-8 w-full rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {GST_RATES.map((r) => <option key={r} value={r}>{r}%</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-1.5 text-right tabular-nums">
                            <p className="font-medium">{formatCurrency(lineAmt + lineGst)}</p>
                            <p className="text-xs text-muted-foreground">+GST {formatCurrency(lineGst)}</p>
                          </td>
                          <td className="px-2 py-1.5">
                            <Button
                              type="button" variant="ghost" size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                              disabled={items.length === 1}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Adjustments + Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Discount (%)</Label>
                  <Input type="number" min={0} max={100} step="0.01" value={discountPercent || ''} placeholder="0"
                    onChange={(e) => setDiscountPercent(parseFloat(e.target.value) || 0)} />
                </div>
                <div className="space-y-2">
                  <Label>Shipping (₹)</Label>
                  <Input type="number" min={0} step="0.01" value={shipping || ''} placeholder="0"
                    onChange={(e) => setShipping(parseFloat(e.target.value) || 0)} />
                </div>
              </div>

              <div className="rounded-md border p-4 space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span><span className="tabular-nums">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>GST</span><span className="tabular-nums">{formatCurrency(totalGst)}</span>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({discountPercent}%)</span><span className="tabular-nums">- {formatCurrency(discountAmount)}</span>
                  </div>
                )}
                {shipping > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span><span className="tabular-nums">{formatCurrency(shipping)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-base border-t pt-2">
                  <span>Total</span><span className="tabular-nums">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Notes + Terms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Notes</Label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                  placeholder="Thank you for your business..." rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              </div>
              <div className="space-y-2">
                <Label>Terms & Conditions</Label>
                <textarea value={terms} onChange={(e) => setTerms(e.target.value)}
                  placeholder="Payment due within 30 days..." rows={3}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 px-6 py-4 border-t shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={submitting}>
              {submitting
                ? <><Loader2 size={14} className="mr-2 animate-spin" />Creating…</>
                : 'Create Invoice'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
