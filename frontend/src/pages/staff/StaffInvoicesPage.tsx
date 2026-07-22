import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Eye, Printer, Loader2, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { invoiceApi } from '@/lib/api';
import InvoiceViewModal from '@/pages/invoices/components/InvoiceViewModal';
import CreateInvoiceModal from '@/pages/invoices/components/CreateInvoiceModal';
import type { Invoice } from '@/pages/invoices/InvoicesPage';

const STATUS_COLORS: Record<string, string> = {
  PAID:    'bg-green-100 text-green-700',
  PENDING: 'bg-yellow-100 text-yellow-700',
  OVERDUE: 'bg-red-100 text-red-700',
  DRAFT:   'bg-gray-100 text-gray-700',
};

const TYPE_LABELS: Record<string, string> = {
  TAX_INVOICE: 'Tax Invoice', RETAIL_INVOICE: 'Retail Invoice',
  ESTIMATE: 'Estimate', QUOTATION: 'Quotation',
  PROFORMA: 'Proforma', CREDIT_NOTE: 'Credit Note',
  DEBIT_NOTE: 'Debit Note', DELIVERY_CHALLAN: 'Delivery Challan',
};

const FILTER_TYPES = ['All', 'Tax Invoice', 'Estimate', 'Quotation', 'Proforma'];

export default function StaffInvoicesPage() {
  const [invoices, setInvoices]         = useState<Invoice[]>([]);
  const [loading, setLoading]           = useState(true);
  const [fetchError, setFetchError]     = useState('');
  const [searchQuery, setSearchQuery]   = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showCreate, setShowCreate]     = useState(false);
  const [viewInvoice, setViewInvoice]   = useState<Invoice | null>(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true); setFetchError('');
    try {
      const res  = await invoiceApi.getAll();
      const data = res.data?.data ?? res.data ?? [];
      setInvoices(Array.isArray(data) ? data : []);
    } catch { setFetchError('Failed to load invoices.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  const filtered = invoices.filter((inv) => {
    const label = TYPE_LABELS[inv.type] ?? inv.type;
    const q     = searchQuery.toLowerCase();
    return (inv.invoiceNumber.toLowerCase().includes(q) || inv.customer.name.toLowerCase().includes(q))
      && (selectedType === 'All' || label === selectedType);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-muted-foreground">Create and view invoices</p>
        </div>
        <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => setShowCreate(true)}>
          <Plus size={16} className="mr-2" /> Create Invoice
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {FILTER_TYPES.map((t) => (
          <Button key={t} variant={selectedType === t ? 'default' : 'outline'} size="sm"
            onClick={() => setSelectedType(t)}
            className={`shrink-0 ${selectedType === t ? 'bg-adyapan hover:bg-adyapan-600' : ''}`}>
            {t}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg"><FileText size={18} className="inline mr-2" />Invoices ({filtered.length})</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search invoices..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchInvoices}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <FileText size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No invoices found.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => setShowCreate(true)}>
                <Plus size={14} className="mr-1" /> Create Invoice
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Invoice #</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Customer</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Type</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((inv, i) => (
                    <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 text-sm font-mono font-medium">{inv.invoiceNumber}</td>
                      <td className="py-3">
                        <p className="text-sm font-medium">{inv.customer.name}</p>
                        {inv.customer.company && <p className="text-xs text-muted-foreground">{inv.customer.company}</p>}
                      </td>
                      <td className="py-3 text-sm">{TYPE_LABELS[inv.type] ?? inv.type}</td>
                      <td className="py-3">
                        <p className="text-sm font-semibold">{formatCurrency(inv.total)}</p>
                        <p className="text-xs text-muted-foreground">GST: {formatCurrency(inv.gstAmount)}</p>
                      </td>
                      <td className="py-3 text-sm">{formatDate(inv.createdAt)}</td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[inv.status] ?? STATUS_COLORS.DRAFT}`}>
                          {inv.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewInvoice(inv)}>
                            <Eye size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8"
                            onClick={() => { setViewInvoice(inv); setTimeout(() => window.print(), 300); }}>
                            <Printer size={14} />
                          </Button>
                          {/* No delete for staff */}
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

      {showCreate && <CreateInvoiceModal onClose={() => setShowCreate(false)} onCreated={fetchInvoices} />}
      {viewInvoice && <InvoiceViewModal invoice={viewInvoice as any} onClose={() => setViewInvoice(null)} />}
    </div>
  );
}
