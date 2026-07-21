import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Grid, List, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  hsn: string;
  gstPercent: number;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
}

const mockProducts: Product[] = [
  { id: '1', name: 'Wireless Mouse', sku: 'WM-001', category: 'Electronics', hsn: '8471', gstPercent: 18, purchasePrice: 350, sellingPrice: 599, stock: 45, lowStockThreshold: 10 },
  { id: '2', name: 'USB-C Cable', sku: 'UC-002', category: 'Accessories', hsn: '8544', gstPercent: 18, purchasePrice: 80, sellingPrice: 199, stock: 8, lowStockThreshold: 20 },
  { id: '3', name: 'Laptop Stand', sku: 'LS-003', category: 'Furniture', hsn: '9403', gstPercent: 18, purchasePrice: 800, sellingPrice: 1499, stock: 25, lowStockThreshold: 5 },
  { id: '4', name: 'Mechanical Keyboard', sku: 'MK-004', category: 'Electronics', hsn: '8471', gstPercent: 18, purchasePrice: 2200, sellingPrice: 3999, stock: 3, lowStockThreshold: 5 },
  { id: '5', name: 'Monitor Arm', sku: 'MA-005', category: 'Furniture', hsn: '9403', gstPercent: 18, purchasePrice: 1500, sellingPrice: 2799, stock: 18, lowStockThreshold: 5 },
];

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const filteredProducts = mockProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-muted-foreground">Manage your product inventory</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600">
            <Plus size={16} className="mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">All Products ({filteredProducts.length})</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setViewMode('list')}
                >
                  <List size={16} />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid size={16} />
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {viewMode === 'list' ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Product</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">SKU</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Category</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">HSN</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Price</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Stock</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product, index) => (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b last:border-0 hover:bg-muted/50"
                    >
                      <td className="py-3">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">GST: {product.gstPercent}%</p>
                      </td>
                      <td className="py-3 text-sm font-mono">{product.sku}</td>
                      <td className="py-3 text-sm">{product.category}</td>
                      <td className="py-3 text-sm font-mono">{product.hsn}</td>
                      <td className="py-3">
                        <p className="text-sm font-semibold">{formatCurrency(product.sellingPrice)}</p>
                        <p className="text-xs text-muted-foreground">Cost: {formatCurrency(product.purchasePrice)}</p>
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          product.stock <= product.lowStockThreshold
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        }`}>
                          {product.stock} units
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                      </div>
                      {product.stock <= product.lowStockThreshold && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">Low</span>
                      )}
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-lg font-bold">{formatCurrency(product.sellingPrice)}</p>
                      <p className="text-sm text-muted-foreground">{product.stock} in stock</p>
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
