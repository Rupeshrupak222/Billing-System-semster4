import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Eye, Printer, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';
import InvoiceViewModal from './components/InvoiceViewModal';

export interface Invoice {
  id: string; number: string; customer: string; customerAddress: string;
  customerGst: string; customerPhone: string; type: string;
  items: { name: string; qty: number; price: number; gstPercent: number }[];
  amount: number; gst: number; total: number; date: string; dueDate: string;
  status: 'paid' | 'pending' | 'overdue' | 'draft';
}

const mockInvoices: Invoice[] = [
  { id: '1', number: 'INV-2024-001234', customer: 'Rajesh Enterprises', customerAddress: '123 MG Road, Bangalore 560001', customerGst: '29ABCDE1234F1Z5', customerPhone: '9876543210', type: 'Tax Invoice', items: [{ name: 'Wireless Mouse', qty: 10, price: 599, gstPercent: 18 }], amount: 50000, gst: 9000, total: 59000, date: '2024-03-15', dueDate: '2024-04-15', status: 'paid' },
  { id: '2', number: 'INV-2024-001233', customer: 'Sharma Trading', customerAddress: '45 Nehru Place, Delhi 110019', customerGst: '07FGHIJ5678K2L6', customerPhone: '9876543211', type: 'Tax Invoice', items: [{ name: 'Keyboard', qty: 5, price: 3999, gstPercent: 18 }], amount: 28000, gst: 5040, total: 33040, date: '2024-03-14', dueDate: '2024-04-14', status: 'pending' },
  { id: '3', number: 'EST-2024-000045', customer: 'Patel Industries', customerAddress: '78 SG Highway, Ahmedabad', customerGst: '24MNOPQ9012R3S7', customerPhone: '9876543212', type: 'Estimate', items: [{ name: 'Server Rack', qty: 2, price: 45000, gstPercent: 18 }], amount: 120000, gst: 21600, total: 141600, date: '2024-03-13', dueDate: '2024-03-20', status: 'draft' },
  { id: '4', number: 'INV-2024-001232', customer: 'Gupta Electronics', customerAddress: '12 Lal Bazar, Kolkata', customerGst: '19TUVWX3456Y4Z8', customerPhone: '9876543213', type: 'Tax Invoice', items: [{ name: 'Cable', qty: 30, price: 199, gstPercent: 18 }], amount: 8500, gst: 1530, total: 10030, date: '2024-03-12', dueDate: '2024-03-27', status: 'overdue' },
  { id: '5', number: 'PRO-2024-000012', customer: 'Kumar & Sons', customerAddress: '90 Anna Salai, Chennai', customerGst: '33ABCDE7890F5G9', customerPhone: '9876543214', type: 'Proforma', items: [{ name: 'Laptop Stand', qty: 20, price: 1499, gstPercent: 18 }], amount: 75000, gst: 13500, total: 88500, date: '2024-03-11', dueDate: '2024-04-11', status: 'pending' },
];

const statusCls: Record<string, string> = {
  paid: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700',
  overdue: 'bg-red-100 text-red-600', draft: 'bg-gray-100 text-gray-600',
};
const invoiceTypes = ['All', 'Tax Invoice', 'Estimate', 'Quotation', 'Proforma', 'Credit Note', 'Debit Note'];

export default function InvoicesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);

  const filtered = mockInvoices.filter((inv) => {
    const matchSearch = inv.number.toLowerCase().includes(searchQuery.toLowerCase()) || inv.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = selectedType === 'All' || inv.type === selectedType;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Invoices</h1>
          <p className="text-sm text-gray-500">Create and manage invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 border-gray-200 text-gray-600 text-sm hover:border-violet-400 hover:text-violet-600">
            <Download size={14} className="mr-1.5" /> Export
          </Button>
          <Button className="h-9 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700">
            <Plus size={14} className="mr-1.5" /> Create Invoice
          </Button>
        </div>
      </div>

      {/* Type tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {invoiceTypes.map((t) => (
          <button key={t} onClick={() => setSelectedType(t)}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
              selectedType === t ? 'bg-violet-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-violet-400 hover:text-violet-600'
            }`}>{t}</button>
        ))}
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
          <span className="text-sm font-semibold text-gray-700">Invoices ({filtered.length})</span>
          <div className="relative w-56">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search invoices..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-violet-400" />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Invoice #', 'Customer', 'Type', 'Amount', 'Date', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((inv, i) => (
                  <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-gray-100 last:border-0 hover:bg-violet-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-[13px] font-mono font-semibold text-violet-700">{inv.number}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-700">{inv.customer}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-600">{inv.type}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-bold text-gray-900">{formatCurrency(inv.total)}</p>
                      <p className="text-[11px] text-gray-400">GST: {formatCurrency(inv.gst)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] text-gray-700">{formatDate(inv.date)}</p>
                      <p className="text-[11px] text-gray-400">Due: {formatDate(inv.dueDate)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusCls[inv.status]}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-violet-600" onClick={() => setViewInvoice(inv)}><Eye size={13} /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-violet-600" onClick={() => { setViewInvoice(inv); setTimeout(() => window.print(), 300); }}><Printer size={13} /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-violet-600"><Share2 size={13} /></Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {viewInvoice && <InvoiceViewModal invoice={viewInvoice} onClose={() => setViewInvoice(null)} />}
    </div>
  );
}
