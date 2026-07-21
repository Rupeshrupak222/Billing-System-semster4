import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  items: number;
  total: number;
  date: string;
  status: 'received' | 'pending' | 'partial' | 'cancelled';
}

const mockPurchases: PurchaseOrder[] = [
  { id: '1', poNumber: 'PO-2024-001', supplier: 'Tech Distributors', items: 5, total: 125000, date: '2024-03-15', status: 'received' },
  { id: '2', poNumber: 'PO-2024-002', supplier: 'Global Supplies', items: 3, total: 78000, date: '2024-03-14', status: 'pending' },
  { id: '3', poNumber: 'PO-2024-003', supplier: 'Mega Electronics', items: 8, total: 340000, date: '2024-03-12', status: 'partial' },
  { id: '4', poNumber: 'PO-2024-004', supplier: 'Office Hub', items: 2, total: 15000, date: '2024-03-10', status: 'received' },
  { id: '5', poNumber: 'PO-2024-005', supplier: 'Prime Wholesale', items: 10, total: 520000, date: '2024-03-08', status: 'pending' },
];

const statusColors: Record<string, string> = {
  received: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  partial: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const tabs = ['All', 'Purchase Orders', 'Purchase Bills', 'Suppliers', 'Returns'];

export default function PurchasePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All');

  const filteredPurchases = mockPurchases.filter(
    (p) =>
      p.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.supplier.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPurchases = mockPurchases.reduce((sum, p) => sum + p.total, 0);
  const pendingAmount = mockPurchases
    .filter((p) => p.status === 'pending' || p.status === 'partial')
    .reduce((sum, p) => sum + p.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Purchase</h1>
          <p className="text-muted-foreground">Manage purchase orders and suppliers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600">
            <Plus size={16} className="mr-2" />
            New Purchase Order
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Purchases</p>
            <p className="text-xl font-bold">{formatCurrency(totalPurchases)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending Payments</p>
            <p className="text-xl font-bold text-orange-500">{formatCurrency(pendingAmount)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Suppliers</p>
            <p className="text-xl font-bold">24</p>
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
            <CardTitle className="text-lg">Purchase Orders</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search purchases..."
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
                  <th className="pb-3 text-xs font-medium text-muted-foreground">PO Number</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Supplier</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Items</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Total</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.map((purchase, index) => (
                  <motion.tr
                    key={purchase.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 text-sm font-mono font-medium">{purchase.poNumber}</td>
                    <td className="py-3 text-sm">{purchase.supplier}</td>
                    <td className="py-3 text-sm">{purchase.items} items</td>
                    <td className="py-3 text-sm font-semibold">{formatCurrency(purchase.total)}</td>
                    <td className="py-3 text-sm text-muted-foreground">{formatDate(purchase.date)}</td>
                    <td className="py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[purchase.status]}`}>
                        {purchase.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Eye size={14} />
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
