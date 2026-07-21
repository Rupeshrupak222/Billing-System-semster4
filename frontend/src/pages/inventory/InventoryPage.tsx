import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, ArrowUpDown, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface StockItem {
  id: string;
  product: string;
  sku: string;
  warehouse: string;
  stockIn: number;
  stockOut: number;
  current: number;
  lastUpdated: string;
}

const mockStock: StockItem[] = [
  { id: '1', product: 'Wireless Mouse', sku: 'WM-001', warehouse: 'Main', stockIn: 100, stockOut: 55, current: 45, lastUpdated: '2024-03-15' },
  { id: '2', product: 'USB-C Cable', sku: 'UC-002', warehouse: 'Main', stockIn: 200, stockOut: 192, current: 8, lastUpdated: '2024-03-14' },
  { id: '3', product: 'Laptop Stand', sku: 'LS-003', warehouse: 'Secondary', stockIn: 50, stockOut: 25, current: 25, lastUpdated: '2024-03-13' },
  { id: '4', product: 'Mechanical Keyboard', sku: 'MK-004', warehouse: 'Main', stockIn: 30, stockOut: 27, current: 3, lastUpdated: '2024-03-12' },
  { id: '5', product: 'Monitor Arm', sku: 'MA-005', warehouse: 'Secondary', stockIn: 40, stockOut: 22, current: 18, lastUpdated: '2024-03-11' },
];

const tabs = ['All Stock', 'Stock In', 'Stock Out', 'Transfer', 'Low Stock'];

export default function InventoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All Stock');

  const filteredStock = mockStock.filter(
    (s) =>
      s.product.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.warehouse.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Inventory</h1>
          <p className="text-muted-foreground">Manage warehouse stock and transfers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600">
            <Plus size={16} className="mr-2" />
            Stock Entry
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Products</p>
            <p className="text-xl font-bold">856</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Stock Value</p>
            <p className="text-xl font-bold">₹12,45,000</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Low Stock Items</p>
            <p className="text-xl font-bold text-red-500">12</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Warehouses</p>
            <p className="text-xl font-bold">3</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <Button
            key={tab}
            variant={activeTab === tab ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab(tab)}
            className={activeTab === tab ? 'bg-adyapan hover:bg-adyapan-600' : ''}
          >
            {tab}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">
              <Package size={18} className="inline mr-2" />
              Stock Overview
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search inventory..."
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
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Product</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">SKU</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Warehouse</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Stock In</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Stock Out</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Current</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStock.map((item, index) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 text-sm font-medium">{item.product}</td>
                    <td className="py-3 text-sm font-mono">{item.sku}</td>
                    <td className="py-3 text-sm">{item.warehouse}</td>
                    <td className="py-3 text-sm text-green-600">+{item.stockIn}</td>
                    <td className="py-3 text-sm text-red-500">-{item.stockOut}</td>
                    <td className="py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        item.current <= 10
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      }`}>
                        {item.current} units
                      </span>
                    </td>
                    <td className="py-3">
                      <Button variant="ghost" size="sm" className="h-8">
                        <ArrowUpDown size={14} className="mr-1" />
                        Adjust
                      </Button>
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
