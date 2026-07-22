import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, Download, Package, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

interface StockItem { id: string; product: string; sku: string; warehouse: string; stockIn: number; stockOut: number; current: number; }
const mockStock: StockItem[] = [
  { id: '1', product: 'Wireless Mouse',      sku: 'WM-001', warehouse: 'Main',      stockIn: 100, stockOut: 55,  current: 45 },
  { id: '2', product: 'USB-C Cable',         sku: 'UC-002', warehouse: 'Main',      stockIn: 200, stockOut: 192, current: 8  },
  { id: '3', product: 'Laptop Stand',        sku: 'LS-003', warehouse: 'Secondary', stockIn: 50,  stockOut: 25,  current: 25 },
  { id: '4', product: 'Mechanical Keyboard', sku: 'MK-004', warehouse: 'Main',      stockIn: 30,  stockOut: 27,  current: 3  },
  { id: '5', product: 'Monitor Arm',         sku: 'MA-005', warehouse: 'Secondary', stockIn: 40,  stockOut: 22,  current: 18 },
];
const tabs = ['All Stock', 'Stock In', 'Stock Out', 'Transfer', 'Low Stock'];

export default function InventoryPage() {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All Stock');

  const filtered = mockStock.filter((s) =>
    s.product.toLowerCase().includes(search.toLowerCase()) ||
    s.sku.toLowerCase().includes(search.toLowerCase()) ||
    s.warehouse.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500">Manage warehouse stock and transfers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 border-gray-200 text-gray-600 text-sm hover:border-violet-400 hover:text-violet-600"><Download size={14} className="mr-1.5" />Export</Button>
          <Button className="h-9 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700"><Plus size={14} className="mr-1.5" />Stock Entry</Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Products',    value: '856',        cls: 'text-gray-900' },
          { label: 'Total Stock Value', value: '₹12,45,000', cls: 'text-gray-900' },
          { label: 'Low Stock Items',   value: '12',         cls: 'text-red-500'  },
          { label: 'Warehouses',        value: '3',          cls: 'text-gray-900' },
        ].map((s) => (
          <Card key={s.label} className="border-gray-100 bg-white shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.cls}`}>{s.value}</p>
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
          <div className="flex items-center gap-2">
            <Package size={15} className="text-gray-500" />
            <span className="text-sm font-semibold text-gray-700">Stock Overview</span>
          </div>
          <div className="relative w-52">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search inventory..."
              className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-violet-400" />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Product', 'SKU', 'Warehouse', 'Stock In', 'Stock Out', 'Current', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, i) => (
                  <motion.tr key={item.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-gray-100 last:border-0 hover:bg-violet-50/30 transition-colors">
                    <td className="px-5 py-3.5 text-[13px] font-semibold text-gray-900">{item.product}</td>
                    <td className="px-5 py-3.5 font-mono text-[12px] text-gray-500">{item.sku}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-600">{item.warehouse}</td>
                    <td className="px-5 py-3.5 text-[13px] font-semibold text-green-600">+{item.stockIn}</td>
                    <td className="px-5 py-3.5 text-[13px] font-semibold text-red-500">-{item.stockOut}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${item.current <= 10 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                        {item.current} units
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button className="flex items-center gap-1 text-[12px] font-semibold text-violet-600 hover:text-violet-800 transition">
                        <ArrowUpDown size={12} /> Adjust
                      </button>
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
