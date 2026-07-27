import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, FileText, Eye, Printer, Share2, Loader2, Trash2 } from 'lucide-react';
import { ConfirmDeleteModal } from '@/components/ui/confirm-delete-modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import { invoiceApi } from '@/lib/api';
import InvoiceViewModal from './components/InvoiceViewModal';
import CreateInvoiceModal from './components/CreateInvoiceModal';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Shape returned by the backend
export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: string;
  status: string;
  subtotal: number;
  gstAmount: number;
  discount: number;
  shipping: number;
  total: number;
  paidAmount: number;
  notes?: string;
  terms?: string;
  dueDate?: string;
  createdAt: string;
  customer: {
    id: string;
    name: string;
    company?: string;
    phone?: string;
    gst?: string;
    address?: string;
    city?: string;
    state?: string;
  };
  items: {
    id: string;
    description: string;
    quantity: number;
    price: number;
    gstPercent: number;
    gstAmount: number;
    amount: number;
    total: number;
  }[];
}

const STATUS_COLORS: Record<string, string> = {
  PAID:      'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  PENDING:   'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  OVERDUE:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  DRAFT:     'bg-gray-100 text-gray-700 dark:bg-gray-800/50 dark:text-gray-400',
  CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const TYPE_LABELS: Record<string, string> = {
  TAX_INVOICE:      'Tax Invoice',
  RETAIL_INVOICE:   'Retail Invoice',
  ESTIMATE:         'Estimate',
  QUOTATION:        'Quotation',
  PROFORMA:         'Proforma',
  CREDIT_NOTE:      'Credit Note',
  DEBIT_NOTE:       'Debit Note',
  DELIVERY_CHALLAN: 'Delivery Challan',
};

const FILTER_TYPES = ['All', 'Tax Invoice', 'Estimate', 'Quotation', 'Proforma', 'Credit Note', 'Debit Note'];

export default function InvoicesPage() {
  const [invoices, setInvoices]     = useState<Invoice[]>([]);
  const [loading, setLoading]       = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [searchQuery, setSearchQuery]   = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [showCreate, setShowCreate]     = useState(false);
  const [viewInvoice, setViewInvoice]   = useState<Invoice | null>(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res  = await invoiceApi.getAll();
      const data = res.data?.data ?? res.data ?? [];
      setInvoices(Array.isArray(data) ? data : []);
    } catch {
      setFetchError('Failed to load invoices. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  const filteredInvoices = invoices.filter((inv) => {
    const label = TYPE_LABELS[inv.type] ?? inv.type;
    const q     = searchQuery.toLowerCase();
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(q) ||
      inv.customer.name.toLowerCase().includes(q) ||
      (inv.customer.company ?? '').toLowerCase().includes(q);
    const matchesType = selectedType === 'All' || label === selectedType;
    return matchesSearch && matchesType;
  });

  const handlePrint = (invoice: Invoice) => {
    setViewInvoice(invoice);
    setTimeout(() => window.print(), 300);
  };

  const handleShare = (invoice: Invoice) => {
    const text = `Invoice: ${invoice.invoiceNumber}\nCustomer: ${invoice.customer.name}\nAmount: ${formatCurrency(invoice.total)}\nStatus: ${invoice.status}`;
    if (navigator.share) {
      navigator.share({ title: `Invoice ${invoice.invoiceNumber}`, text, url: window.location.href });
    } else {
      navigator.clipboard.writeText(text);
    }
  };

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await invoiceApi.delete(deleteConfirmId);
      setInvoices((prev) => prev.filter((inv) => inv.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete invoice.');
      setDeleteConfirmId(null);
    }
  };

  const handleExport = () => {
    if (filteredInvoices.length === 0) return;
    const headers = ['Invoice #', 'Customer', 'Company', 'Type', 'Status', 'Subtotal', 'GST', 'Discount', 'Shipping', 'Total', 'Date', 'Due Date'];
    const rows = filteredInvoices.map((inv) => [
      inv.invoiceNumber,
      inv.customer.name,
      inv.customer.company ?? '',
      TYPE_LABELS[inv.type] ?? inv.type,
      inv.status,
      inv.subtotal.toFixed(2),
      inv.gstAmount.toFixed(2),
      inv.discount.toFixed(2),
      inv.shipping.toFixed(2),
      inv.total.toFixed(2),
      formatDate(inv.createdAt),
      inv.dueDate ? formatDate(inv.dueDate) : '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'invoices-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Invoices</h1>
          <p className="text-sm text-gray-500">Create and manage invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filteredInvoices.length === 0}>
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button
            size="sm"
            className="bg-adyapan hover:bg-adyapan-600"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={16} className="mr-2" />
            Create Invoice
          </Button>
        </div>
      </div>

      {/* Type filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {FILTER_TYPES.map((t) => (
          <Button
            key={t}
            variant={selectedType === t ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedType(t)}
            className={`shrink-0 ${selectedType === t ? 'bg-adyapan hover:bg-adyapan-600' : ''}`}
          >
            {t}
          </Button>
        ))}
      </div>

      {/* Invoice table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">
              <FileText size={18} className="inline mr-2" />
              Invoices ({filteredInvoices.length})
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search invoices..."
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
              <Loader2 size={18} className="animate-spin" /> Loading invoices…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchInvoices}>Retry</Button>
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <FileText size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No invoices yet.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => setShowCreate(true)}>
                <Plus size={14} className="mr-1" /> Create your first invoice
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
                  {filteredInvoices.map((invoice, index) => (
                    <motion.tr
                      key={invoice.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.04 }}
                      className="border-b last:border-0 hover:bg-muted/50"
                    >
                      <td className="py-3 text-sm font-mono font-medium">{invoice.invoiceNumber}</td>
                      <td className="py-3">
                        <p className="text-sm font-medium">{invoice.customer.name}</p>
                        {invoice.customer.company && (
                          <p className="text-xs text-muted-foreground">{invoice.customer.company}</p>
                        )}
                      </td>
                      <td className="py-3 text-sm">{TYPE_LABELS[invoice.type] ?? invoice.type}</td>
                      <td className="py-3">
                        <p className="text-sm font-semibold">{formatCurrency(invoice.total)}</p>
                        <p className="text-xs text-muted-foreground">GST: {formatCurrency(invoice.gstAmount)}</p>
                      </td>
                      <td className="py-3">
                        <p className="text-sm">{formatDate(invoice.createdAt)}</p>
                        {invoice.dueDate && (
                          <p className="text-xs text-muted-foreground">Due: {formatDate(invoice.dueDate)}</p>
                        )}
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_COLORS[invoice.status] ?? STATUS_COLORS.DRAFT}`}>
                          {invoice.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" title="View"
                            onClick={() => setViewInvoice(invoice)}>
                            <Eye size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" title="Print"
                            onClick={() => handlePrint(invoice)}>
                            <Printer size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" title="Share"
                            onClick={() => handleShare(invoice)}>
                            <Share2 size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" title="Delete"
                            onClick={() => handleDelete(invoice.id)}>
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

      {/* Modals */}
      {showCreate && (
        <CreateInvoiceModal
          onClose={() => setShowCreate(false)}
          onCreated={fetchInvoices}
        />
      )}

      {viewInvoice && (
        <InvoiceViewModal
          invoice={viewInvoice as any}
          onClose={() => setViewInvoice(null)}
        />
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteConfirmId}
        title="Delete Invoice"
        message="Are you sure you want to delete this invoice? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
}
