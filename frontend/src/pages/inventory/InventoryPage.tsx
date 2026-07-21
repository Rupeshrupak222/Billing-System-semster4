import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, Download, Package, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

interface StockItem {
  id: string;
  product: string;
  sku: string;
  warehouse: string;
  stockIn: number;
  stockOut: number;
  current: number;
}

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

  const filtered = mockStock.filter(
    (s) =>
      s.product.toLowerCase().includes(search.toLowerCase()) ||
      s.sku.toLowerCase().includes(search.toLowerCase()) ||
      s.warehouse.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-500">Manage warehouse stock and transfers</p>
        </div>
        <div className="flex gap-2 mt-1 sm:mt-0">
          <Button variant="outline" size="sm" className="h-9 border-gray-300 text-gray-600 hover:bg-gray-50">
            <Download size={14} className="mr-1.5" />
            Export
          </Button>
          <Button size="sm" className="h-9 text-white font-semibold" style={{ background: '#F4620F' }}>
            <Plus size={14} className="mr-1.5" />
            Stock Entry
          </Button>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Products',    value: '856',          color: '' },
          { label: 'Total Stock Value', value: '₹12,45,000',   color: '' },
          { label: 'Low Stock Items',   value: '12',           color: 'text-red-500' },
          { label: 'Warehouses',        value: '3',            color: '' },
        ].map((s) => (
          <Card key={s.label} className="border-gray-200 shadow-sm">
            <CardContent className="p-5">
              <p className="text-xs text-gray-500 mb-1">{s.label}</p>
              <p className={`text-2xl font-bold text-gray-900 ${s.color}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === tab
                ? 'text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-[#F4620F] hover:text-[#F4620F]'
            }`}
            style={activeTab === tab ? { background: '#F4620F' } : undefined}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Stock table ── */}
      <Card className="border-gray-200 shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Package size={16} className="text-gray-500" />
            <span className="text-sm font-semibold text-gray-800">Stock Overview</span>
          </div>
          <div className="relative w-56">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory..."
              className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-[#F4620F]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {['Product', 'SKU', 'Warehouse', 'Stock In', 'Stock Out', 'Current', 'Actions'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, i) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b border-gray-100 last:border-0 hover:bg-orange-50/40 transition-colors"
                >
                  <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{item.product}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{item.sku}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-600">{item.warehouse}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-green-600">+{item.stockIn}</td>
                  <td className="px-5 py-3.5 text-sm font-semibold text-red-500">-{item.stockOut}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.current <= 10
                          ? 'bg-red-100 text-red-600'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {item.current} units
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <button className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-[#F4620F] transition-colors">
                      <ArrowUpDown size={13} />
                      Adjust
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
