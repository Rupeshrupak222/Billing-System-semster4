import { useState, useEffect } from 'react';
import { X, Loader2, FileText, CreditCard, MapPin, Phone, Mail, Building, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { customerApi } from '@/lib/api';

interface CustomerDetail {
  id: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  gst?: string;
  pan?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  outstanding: number;
  createdAt: string;
  invoices?: Array<{
    id: string;
    invoiceNumber: string;
    type: string;
    status: string;
    total: number;
    createdAt: string;
  }>;
  payments?: Array<{
    id: string;
    amount: number;
    method: string;
    reference?: string;
    status: string;
    createdAt: string;
  }>;
}

interface Props {
  customerId: string;
  onClose: () => void;
}

const statusClass: Record<string, string> = {
  PAID: 'bg-green-100 text-green-800',
  PENDING: 'bg-yellow-100 text-yellow-800',
  OVERDUE: 'bg-red-100 text-red-800',
  DRAFT: 'bg-gray-100 text-gray-800',
  CANCELLED: 'bg-red-100 text-red-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-purple-100 text-purple-800',
};

export default function CustomerViewModal({ customerId, onClose }: Props) {
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCustomer = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await customerApi.getById(customerId);
        setCustomer(res.data?.data ?? res.data);
      } catch {
        setError('Failed to load customer details.');
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [customerId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-3xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
          <h2 className="text-lg font-semibold">Customer Details</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading customer details...
            </div>
          ) : error ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{error}</p>
              <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
            </div>
          ) : customer ? (
            <div className="space-y-6">
              {/* Customer Info Card */}
              <div className="rounded-lg border p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold">{customer.name}</h3>
                    {customer.company && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                        <Building size={14} /> {customer.company}
                      </p>
                    )}
                  </div>
                  <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                    customer.outstanding > 0
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {customer.outstanding > 0
                      ? `Outstanding: ${formatCurrency(customer.outstanding)}`
                      : 'No Dues'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {customer.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail size={14} /> {customer.email}
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone size={14} /> {customer.phone}
                    </div>
                  )}
                  {customer.gst && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <FileText size={14} /> GST: {customer.gst}
                    </div>
                  )}
                  {customer.pan && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Hash size={14} /> PAN: {customer.pan}
                    </div>
                  )}
                  {(customer.address || customer.city || customer.state || customer.pincode) && (
                    <div className="flex items-center gap-2 text-muted-foreground col-span-full">
                      <MapPin size={14} />
                      {[customer.address, customer.city, customer.state, customer.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Customer since {formatDate(customer.createdAt)}
                </p>
              </div>

              {/* Recent Invoices */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-adyapan" /> Recent Invoices
                </h4>
                {customer.invoices && customer.invoices.length > 0 ? (
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/50 text-left">
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase">Invoice</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase">Type</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase">Status</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase text-right">Amount</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customer.invoices.map((inv, idx) => (
                          <tr key={inv.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-muted/20'}>
                            <td className="px-4 py-2.5 font-medium">{inv.invoiceNumber}</td>
                            <td className="px-4 py-2.5 text-muted-foreground">{inv.type.replace(/_/g, ' ')}</td>
                            <td className="px-4 py-2.5">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${statusClass[inv.status] ?? 'bg-gray-100 text-gray-800'}`}>
                                {inv.status.toLowerCase()}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium">{formatCurrency(inv.total)}</td>
                            <td className="px-4 py-2.5 text-right text-muted-foreground">{formatDate(inv.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center bg-muted/20 rounded-lg border">
                    No invoices yet.
                  </p>
                )}
              </div>

              {/* Recent Payments */}
              <div>
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <CreditCard size={16} className="text-adyapan" /> Recent Payments
                </h4>
                {customer.payments && customer.payments.length > 0 ? (
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/50 text-left">
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase">Method</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase">Reference</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase">Status</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase text-right">Amount</th>
                          <th className="px-4 py-2.5 font-medium text-muted-foreground text-xs uppercase text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customer.payments.map((pmt, idx) => (
                          <tr key={pmt.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-muted/20'}>
                            <td className="px-4 py-2.5 font-medium">{pmt.method.replace(/_/g, ' ')}</td>
                            <td className="px-4 py-2.5 text-muted-foreground">{pmt.reference ?? '—'}</td>
                            <td className="px-4 py-2.5">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${statusClass[pmt.status] ?? 'bg-gray-100 text-gray-800'}`}>
                                {pmt.status.toLowerCase()}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium text-green-600">{formatCurrency(pmt.amount)}</td>
                            <td className="px-4 py-2.5 text-right text-muted-foreground">{formatDate(pmt.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center bg-muted/20 rounded-lg border">
                    No payments recorded yet.
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-4 shrink-0 flex justify-end">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

