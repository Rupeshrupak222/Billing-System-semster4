import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Grid, List, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface Product {
  id: string; name: string; sku: string; category: string; hsn: string;
  gstPercent: number; purchasePrice: number; sellingPrice: number;
  stock: number; lowStockThreshold: number;
}
const mockProducts: Product[] = [
  { id: '1', name: 'Wireless Mouse',      sku: 'WM-001', category: 'Electronics', hsn: '8471', gstPercent: 18, purchasePrice: 350,  sellingPrice: 599,  stock: 45, lowStockThreshold: 10 },
  { id: '2', name: 'USB-C Cable',         sku: 'UC-002', category: 'Accessories', hsn: '8544', gstPercent: 18, purchasePrice: 80,   sellingPrice: 199,  stock: 8,  lowStockThreshold: 20 },
  { id: '3', name: 'Laptop Stand',        sku: 'LS-003', category: 'Furniture',   hsn: '9403', gstPercent: 18, purchasePrice: 800,  sellingPrice: 1499, stock: 25, lowStockThreshold: 5  },
  { id: '4', name: 'Mechanical Keyboard', sku: 'MK-004', category: 'Electronics', hsn: '8471', gstPercent: 18, purchasePrice: 2200, sellingPrice: 3999, stock: 3,  lowStockThreshold: 5  },
  { id: '5', name: 'Monitor Arm',         sku: 'MA-005', category: 'Furniture',   hsn: '9403', gstPercent: 18, purchasePrice: 1500, sellingPrice: 2799, stock: 18, lowStockThreshold: 5  },
];

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const filtered = mockProducts.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">Manage your product inventory</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 border-gray-200 text-gray-600 text-sm hover:border-violet-400 hover:text-violet-600">
            <Download size={14} className="mr-1.5" /> Export
          </Button>
          <Button className="h-9 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700">
            <Plus size={14} className="mr-1.5" /> Add Product
          </Button>
        </div>
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
          <span className="text-sm font-semibold text-gray-700">All Products ({filtered.length})</span>
          <div className="flex items-center gap-2">
            <div className="relative w-52">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-violet-400" />
            </div>
            <div className="flex rounded-lg border border-gray-200 overflow-hidden">
              <button onClick={() => setViewMode('list')} className={`px-2.5 py-1.5 transition-colors ${viewMode === 'list' ? 'bg-violet-100 text-violet-700' : 'text-gray-400 hover:bg-gray-50'}`}><List size={14} /></button>
              <button onClick={() => setViewMode('grid')} className={`px-2.5 py-1.5 transition-colors ${viewMode === 'grid' ? 'bg-violet-100 text-violet-700' : 'text-gray-400 hover:bg-gray-50'}`}><Grid size={14} /></button>
            </div>
          </div>
        </div>

        <CardContent className="p-0">
          {viewMode === 'list' ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60">
                    {['Product', 'SKU', 'Category', 'HSN', 'Price', 'Stock', 'Actions'].map((h) => (
                      <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                      className="border-b border-gray-100 last:border-0 hover:bg-violet-50/30 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="text-[13px] font-semibold text-gray-900">{p.name}</p>
                        <p className="text-[11px] text-gray-400">GST: {p.gstPercent}%</p>
                      </td>
                      <td className="px-5 py-3.5 text-[13px] font-mono text-gray-600">{p.sku}</td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-600">{p.category}</td>
                      <td className="px-5 py-3.5 text-[13px] font-mono text-gray-600">{p.hsn}</td>
                      <td className="px-5 py-3.5">
                        <p className="text-[13px] font-bold text-gray-900">{formatCurrency(p.sellingPrice)}</p>
                        <p className="text-[11px] text-gray-400">Cost: {formatCurrency(p.purchasePrice)}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${p.stock <= p.lowStockThreshold ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>
                          {p.stock} units
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-gray-400 hover:text-violet-600"><Edit size={13} /></Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-red-300 hover:text-red-500"><Trash2 size={13} /></Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <Card key={p.id} className="border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.sku}</p>
                      </div>
                      {p.stock <= p.lowStockThreshold && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600">Low</span>
                      )}
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-lg font-bold text-gray-900">{formatCurrency(p.sellingPrice)}</p>
                      <p className="text-sm text-gray-400">{p.stock} in stock</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
