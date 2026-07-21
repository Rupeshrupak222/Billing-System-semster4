import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, FileText, Eye, Printer, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import InvoiceViewModal from './components/InvoiceViewModal';

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  customerAddress: string;
  customerGst: string;
  customerPhone: string;
  type: string;
  items: { name: string; qty: number; price: number; gstPercent: number }[];
  amount: number;
  gst: number;
  total: number;
  date: string;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue' | 'draft';
}

const mockInvoices: Invoice[] = [
  {
    id: '1', number: 'INV-2024-001234', customer: 'Rajesh Enterprises',
    customerAddress: '123 MG Road, Bangalore 560001', customerGst: '29ABCDE1234F1Z5', customerPhone: '9876543210',
    type: 'Tax Invoice',
    items: [
      { name: 'Wireless Mouse', qty: 10, price: 599, gstPercent: 18 },
      { name: 'USB-C Cable', qty: 20, price: 199, gstPercent: 18 },
      { name: 'Laptop Stand', qty: 5, price: 1499, gstPercent: 18 },
    ],
    amount: 50000, gst: 9000, total: 59000, date: '2024-03-15', dueDate: '2024-04-15', status: 'paid'
  },
  {
    id: '2', number: 'INV-2024-001233', customer: 'Sharma Trading',
    customerAddress: '45 Nehru Place, Delhi 110019', customerGst: '07FGHIJ5678K2L6', customerPhone: '9876543211',
    type: 'Tax Invoice',
    items: [
      { name: 'Mechanical Keyboard', qty: 5, price: 3999, gstPercent: 18 },
      { name: 'Monitor Arm', qty: 3, price: 2799, gstPercent: 18 },
    ],
    amount: 28000, gst: 5040, total: 33040, date: '2024-03-14', dueDate: '2024-04-14', status: 'pending'
  },
  {
    id: '3', number: 'EST-2024-000045', customer: 'Patel Industries',
    customerAddress: '78 SG Highway, Ahmedabad 380015', customerGst: '24MNOPQ9012R3S7', customerPhone: '9876543212',
    type: 'Estimate',
    items: [
      { name: 'Server Rack', qty: 2, price: 45000, gstPercent: 18 },
      { name: 'Network Switch', qty: 4, price: 7500, gstPercent: 18 },
    ],
    amount: 120000, gst: 21600, total: 141600, date: '2024-03-13', dueDate: '2024-03-20', status: 'draft'
  },
  {
    id: '4', number: 'INV-2024-001232', customer: 'Gupta Electronics',
    customerAddress: '12 Lal Bazar, Kolkata 700001', customerGst: '19TUVWX3456Y4Z8', customerPhone: '9876543213',
    type: 'Tax Invoice',
    items: [
      { name: 'USB-C Cable', qty: 30, price: 199, gstPercent: 18 },
      { name: 'Wireless Mouse', qty: 5, price: 599, gstPercent: 18 },
    ],
    amount: 8500, gst: 1530, total: 10030, date: '2024-03-12', dueDate: '2024-03-27', status: 'overdue'
  },
  {
    id: '5', number: 'PRO-2024-000012', customer: 'Kumar & Sons',
    customerAddress: '90 Anna Salai, Chennai 600002', customerGst: '33ABCDE7890F5G9', customerPhone: '9876543214',
    type: 'Proforma',
    items: [
      { name: 'Laptop Stand', qty: 20, price: 1499, gstPercent: 18 },
      { name: 'Monitor Arm', qty: 15, price: 2799, gstPercent: 18 },
    ],
    amount: 75000, gst: 13500, total: 88500, date: '2024-03-11', dueDate: '2024-04-11', status: 'pending'
  },
];

const statusColors: Record<string, string> = {
  paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  draft: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
};

const invoiceTypes = ['All', 'Tax Invoice', 'Estimate', 'Quotation', 'Proforma', 'Credit Note', 'Debit Note'];

export default function InvoicesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);

  const filteredInvoices = mockInvoices.filter((inv) => {
    const matchesSearch =
      inv.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'All' || inv.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handlePrint = (invoice: Invoice) => {
    setViewInvoice(invoice);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleShare = (invoice: Invoice) => {
    if (navigator.share) {
      navigator.share({
        title: `Invoice ${invoice.number}`,
        text: `Invoice ${invoice.number} for ${invoice.customer} - ${formatCurrency(invoice.total)}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(
        `Invoice: ${invoice.number}\nCustomer: ${invoice.customer}\nAmount: ${formatCurrency(invoice.total)}\nStatus: ${invoice.status}`
      );
      alert('Invoice details copied to clipboard!');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-muted-foreground">Create and manage invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600">
            <Plus size={16} className="mr-2" />
            Create Invoice
          </Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {invoiceTypes.map((type) => (
          <Button
            key={type}
            variant={selectedType === type ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedType(type)}
            className={selectedType === type ? 'bg-adyapan hover:bg-adyapan-600' : ''}
          >
            {type}
          </Button>
        ))}
      </div>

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
                    transition={{ delay: index * 0.05 }}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 text-sm font-mono font-medium">{invoice.number}</td>
                    <td className="py-3 text-sm">{invoice.customer}</td>
                    <td className="py-3 text-sm">{invoice.type}</td>
                    <td className="py-3">
                      <p className="text-sm font-semibold">{formatCurrency(invoice.total)}</p>
                      <p className="text-xs text-muted-foreground">GST: {formatCurrency(invoice.gst)}</p>
                    </td>
                    <td className="py-3">
                      <p className="text-sm">{formatDate(invoice.date)}</p>
                      <p className="text-xs text-muted-foreground">Due: {formatDate(invoice.dueDate)}</p>
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[invoice.status]}`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          title="View Invoice"
                          onClick={() => setViewInvoice(invoice)}
                        >
                          <Eye size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          title="Print Invoice"
                          onClick={() => handlePrint(invoice)}
                        >
                          <Printer size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          title="Share Invoice"
                          onClick={() => handleShare(invoice)}
                        >
                          <Share2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {viewInvoice && (
        <InvoiceViewModal
          invoice={viewInvoice}
          onClose={() => setViewInvoice(null)}
        />
      )}
    </div>
  );
}
