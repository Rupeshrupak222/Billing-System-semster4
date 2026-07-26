import { useState, useEffect } from 'react';
import { X, Loader2, Building, FileText, Phone, Mail, MapPin, Hash, Receipt, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { purchaseApi } from '@/lib/api';

interface SupplierDetail {
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  gst?: string;
  address?: string;
  city?: string;
  state?: string;
  outstanding?: number;
}

interface PurchaseDetail {
  id: string;
  purchaseNumber: string;
  supplierId: string;
  supplier?: SupplierDetail;
  subtotal: number;
  gstAmount: number;
  total: number;
  status: string;
  notes?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

interface Props {
  purchaseId: string;
  onClose: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING:   'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  RECEIVED:  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  PARTIAL:   'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export default function PurchaseViewModal({ purchaseId, onClose }: Props) {
  const [purchase, setPurchase] = useState<PurchaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPurchase = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await purchaseApi.getById(purchaseId);
        setPurchase(res.data?.data ?? res.data);
      } catch {
        setError('Failed to load purchase order details.');
      } finally {
        setLoading(false);
      }
    };
    fetchPurchase();
  }, [purchaseId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
          <h2 className="text-lg font-semibold">Purchase Order Details</h2>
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
              <Loader2 size={18} className="animate-spin" /> Loading purchase details...
            </div>
          ) : error ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{error}</p>
              <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
            </div>
          ) : purchase ? (
            <div className="space-y-6">
              {/* Purchase Header Card */}
              <div className="rounded-lg border p-5 space-y-4">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Receipt size={18} className="text-adyapan" />
                      <h3 className="text-xl font-bold font-mono">{purchase.purchaseNumber}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                      <CalendarDays size={12} /> {formatDate(purchase.date ?? purchase.createdAt)}
                    </p>
                  </div>
                  <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_COLORS[purchase.status] ?? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'}`}>
                    {purchase.status.toLowerCase()}
                  </span>
                </div>
              </div>

              {/* Supplier Info */}
              <div className="rounded-lg border p-5 space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2 text-adyapan">
                  <Building size={16} /> Supplier Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <p className="font-medium">{purchase.supplier?.name ?? '—'}</p>
                  {purchase.supplier?.company && (
                    <p className="text-muted-foreground flex items-center gap-1.5">
                      <Building size={13} /> {purchase.supplier.company}
                    </p>
                  )}
                  {purchase.supplier?.email && (
                    <p className="text-muted-foreground flex items-center gap-1.5">
                      <Mail size={13} /> {purchase.supplier.email}
                    </p>
                  )}
                  {purchase.supplier?.phone && (
                    <p className="text-muted-foreground flex items-center gap-1.5">
                      <Phone size={13} /> {purchase.supplier.phone}
                    </p>
                  )}
                  {purchase.supplier?.gst && (
                    <p className="text-muted-foreground flex items-center gap-1.5">
                      <FileText size={13} /> GST: {purchase.supplier.gst}
                    </p>
                  )}
                  {(purchase.supplier?.address || purchase.supplier?.city || purchase.supplier?.state) && (
                    <p className="text-muted-foreground flex items-center gap-1.5 col-span-full">
                      <MapPin size={13} />
                      {[purchase.supplier.address, purchase.supplier.city, purchase.supplier.state]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                  {purchase.supplier?.outstanding !== undefined && purchase.supplier.outstanding > 0 && (
                    <p className="text-orange-600 flex items-center gap-1.5 font-medium">
                      <Hash size={13} /> Outstanding: {formatCurrency(purchase.supplier.outstanding)}
                    </p>
                  )}
                </div>
              </div>

              {/* Financial Details */}
              <div className="rounded-lg border p-5 space-y-3">
                <h4 className="text-sm font-semibold flex items-center gap-2 text-adyapan">
                  <Receipt size={16} /> Financial Details
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center py-1.5 border-b border-dashed last:border-0">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatCurrency(purchase.subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-dashed last:border-0">
                    <span className="text-muted-foreground">GST Amount</span>
                    <span>{formatCurrency(purchase.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold text-lg text-adyapan">{formatCurrency(purchase.total)}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {purchase.notes && (
                <div className="rounded-lg border p-5 space-y-2">
                  <h4 className="text-sm font-semibold text-adyapan">Notes</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{purchase.notes}</p>
                </div>
              )}

              {/* Timestamps */}
              <div className="flex justify-between text-xs text-muted-foreground border-t pt-3">
                <span>Created: {formatDate(purchase.createdAt)}</span>
                <span>Updated: {formatDate(purchase.updatedAt)}</span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t px-6 py-4 shrink-0 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}

