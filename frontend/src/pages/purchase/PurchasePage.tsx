import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface PurchaseOrder { id: string; poNumber: string; supplier: string; items: number; total: number; date: string; status: 'received' | 'pending' | 'partial' | 'cancelled'; }
const mockPurchases: PurchaseOrder[] = [
  { id: '1', poNumber: 'PO-2024-001', supplier: 'Tech Distributors', items: 5,  total: 125000, date: '2024-03-15', status: 'received' },
  { id: '2', poNumber: 'PO-2024-002', supplier: 'Global Supplies',   items: 3,  total: 78000,  date: '2024-03-14', status: 'pending'  },
  { id: '3', poNumber: 'PO-2024-003', supplier: 'Mega Electronics',  items: 8,  total: 340000, date: '2024-03-12', status: 'partial'  },
  { id: '4', poNumber: 'PO-2024-004', supplier: 'Office Hub',        items: 2,  total: 15000,  date: '2024-03-10', status: 'received' },
  { id: '5', poNumber: 'PO-2024-005', supplier: 'Prime Wholesale',   items: 10, total: 520000, date: '2024-03-08', status: 'pending'  },
];
const statusCls: Record<string, string> = {
  received: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700',
  partial: 'bg-blue-100 text-blue-700', cancelled: 'bg-red-100 text-red-600',
};
const tabs = ['All', 'Purchase Orders', 'Purchase Bills', 'Suppliers', 'Returns'];

export default function PurchasePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  const filtered = mockPurchases.filter((p) =>
    p.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.supplier.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPurchases = mockPurchases.reduce((s, p) => s + p.total, 0);
  const pendingAmount  = mockPurchases.filter((p) => p.status === 'pending' || p.status === 'partial').reduce((s, p) => s + p.total, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Purchase</h1>
          <p className="text-sm text-gray-500">Manage purchase orders and suppliers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 border-gray-200 text-gray-600 text-sm hover:border-violet-400 hover:text-violet-600"><Download size={14} className="mr-1.5" />Export</Button>
          <Button className="h-9 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700"><Plus size={14} className="mr-1.5" />New Purchase Order</Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Total Purchases',   value: formatCurrency(totalPurchases), cls: 'text-gray-900' },
          { label: 'Pending Payments',  value: formatCurrency(pendingAmount),  cls: 'text-yellow-600' },
          { label: 'Total Suppliers',   value: '24',                           cls: 'text-gray-900' },
        ].map((s) => (
          <Card key={s.label} className="border-gray-100 bg-white shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.cls}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
              activeTab === tab ? 'bg-violet-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-violet-400 hover:text-violet-600'
            }`}>{tab}</button>
        ))}
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
          <span className="text-sm font-semibold text-gray-700">Purchase Orders</span>
          <div className="relative w-52">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search purchases..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-violet-400" />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['PO Number', 'Supplier', 'Items', 'Total', 'Date', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-gray-100 last:border-0 hover:bg-violet-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-[13px] font-mono font-semibold text-violet-700">{p.poNumber}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-700">{p.supplier}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-600">{p.items} items</td>
                    <td className="px-5 py-3.5 text-[13px] font-bold text-gray-900">{formatCurrency(p.total)}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-400">{formatDate(p.date)}</td>
                    <td className="px-5 py-3.5"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusCls[p.status]}`}>{p.status}</span></td>
                    <td className="px-5 py-3.5">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-violet-600"><Eye size={13} /></Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
