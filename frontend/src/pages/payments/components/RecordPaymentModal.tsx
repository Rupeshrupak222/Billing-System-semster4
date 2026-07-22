import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { paymentApi, customerApi, invoiceApi, CreatePaymentPayload } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

interface Customer { id: string; name: string; company?: string; }
interface Invoice  { id: string; invoiceNumber: string; total: number; paidAmount: number; customer: { name: string }; }

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

const PAYMENT_METHODS = ['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'CHEQUE', 'ONLINE', 'OTHER'];
const METHOD_LABELS: Record<string, string> = {
  CASH: 'Cash', UPI: 'UPI', CARD: 'Card',
  BANK_TRANSFER: 'Bank Transfer', CHEQUE: 'Cheque',
  ONLINE: 'Online', OTHER: 'Other',
};

export default function RecordPaymentModal({ onClose, onSaved }: Props) {
  const [customers, setCustomers]     = useState<Customer[]>([]);
  const [invoices,  setInvoices]      = useState<Invoice[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [customerId,  setCustomerId]  = useState('');
  const [invoiceId,   setInvoiceId]   = useState('');
  const [amount,      setAmount]      = useState('');
  const [method,      setMethod]      = useState('CASH');
  const [reference,   setReference]   = useState('');
  const [notes,       setNotes]       = useState('');

  const [submitting, setSubmitting]   = useState(false);
  const [error, setError]             = useState('');

  useEffect(() => {
    Promise.all([
      customerApi.getAll({ limit: '200' }),
      invoiceApi.getAll(),
    ])
      .then(([cRes, iRes]) => {
        const cData = cRes.data?.data ?? cRes.data ?? [];
        setCustomers(Array.isArray(cData) ? cData : []);

        const iData = iRes.data?.data ?? iRes.data ?? [];
        // only show unpaid / partial invoices
        const unpaid = (Array.isArray(iData) ? iData : []).filter(
          (inv: any) => inv.status !== 'PAID' && inv.status !== 'CANCELLED'
        );
        setInvoices(unpaid);
      })
      .catch(() => {})
      .finally(() => setLoadingData(false));
  }, []);

  // When invoice is selected, auto-fill customer + outstanding amount
  const handleInvoiceChange = (id: string) => {
    setInvoiceId(id);
    if (!id) return;
    const inv = invoices.find((i) => i.id === id);
    if (inv) {
      const outstanding = inv.total - (inv.paidAmount ?? 0);
      setAmount(outstanding > 0 ? outstanding.toFixed(2) : '');
    }
  };

  const selectedInvoice = invoices.find((i) => i.id === invoiceId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const amtNum = parseFloat(amount);
    if (!customerId && !invoiceId) { setError('Select a customer or an invoice.'); return; }
    if (!amount || isNaN(amtNum) || amtNum <= 0) { setError('Enter a valid amount.'); return; }

    const payload: CreatePaymentPayload = {
      invoiceId:  invoiceId  || undefined,
      customerId: customerId || undefined,
      amount: amtNum,
      method,
      reference:  reference  || undefined,
      notes:      notes      || undefined,
    };

    try {
      setSubmitting(true);
      await paymentApi.create(payload);
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to record payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <h2 className="text-lg font-semibold">Record Payment</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">

            {loadingData ? (
              <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground">
                <Loader2 size={16} className="animate-spin" /> Loading data…
              </div>
            ) : (
              <>
                {/* Link to Invoice (optional) */}
                <div className="space-y-2">
                  <Label>Link to Invoice <span className="text-muted-foreground text-xs">(optional)</span></Label>
                  <select
                    value={invoiceId}
                    onChange={(e) => handleInvoiceChange(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">— Select invoice —</option>
                    {invoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNumber} · {inv.customer.name} · Due {formatCurrency(inv.total - (inv.paidAmount ?? 0))}
                      </option>
                    ))}
                  </select>
                  {selectedInvoice && (
                    <div className="rounded-md bg-muted/50 px-3 py-2 text-xs space-y-0.5">
                      <p>Invoice total: <span className="font-semibold">{formatCurrency(selectedInvoice.total)}</span></p>
                      <p>Already paid: <span className="font-semibold text-green-600">{formatCurrency(selectedInvoice.paidAmount ?? 0)}</span></p>
                      <p>Outstanding: <span className="font-semibold text-orange-500">{formatCurrency(selectedInvoice.total - (selectedInvoice.paidAmount ?? 0))}</span></p>
                    </div>
                  )}
                </div>

                {/* Customer (shown when no invoice selected) */}
                {!invoiceId && (
                  <div className="space-y-2">
                    <Label>Customer <span className="text-muted-foreground text-xs">(if no invoice)</span></Label>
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
                  </div>
                )}

                {/* Amount */}
                <div className="space-y-2">
                  <Label>Amount (₹) *</Label>
                  <Input
                    type="number" min={0.01} step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </div>

                {/* Payment Method */}
                <div className="space-y-2">
                  <Label>Payment Method *</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {PAYMENT_METHODS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMethod(m)}
                        className={`rounded-md border px-2 py-2 text-xs font-medium transition-colors ${
                          method === m
                            ? 'bg-adyapan text-white border-adyapan'
                            : 'bg-background hover:bg-muted border-input'
                        }`}
                      >
                        {METHOD_LABELS[m]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reference */}
                <div className="space-y-2">
                  <Label>Reference / Transaction ID</Label>
                  <Input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="UPI ref, cheque no., NEFT UTR…"
                  />
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional notes…"
                    rows={2}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                  />
                </div>
              </>
            )}

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 px-6 py-4 border-t shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={submitting || loadingData}>
              {submitting
                ? <><Loader2 size={14} className="mr-2 animate-spin" />Recording…</>
                : 'Record Payment'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
