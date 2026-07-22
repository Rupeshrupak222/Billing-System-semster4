import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Package, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { productApi } from '@/lib/api';

interface Product {
  id: string; name: string; sku?: string; category?: string;
  stock: number; lowStockThreshold: number; sellingPrice: number; unit?: string;
}

export default function StaffInventoryPage() {
  const [products, setProducts]       = useState<Product[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab]     = useState('All');

  const fetchProducts = useCallback(async () => {
    setLoading(true); setFetchError('');
    try {
      const res  = await productApi.getAll({ limit: '500' });
      const data = res.data?.data ?? res.data ?? [];
      setProducts(Array.isArray(data) ? data : []);
    } catch { setFetchError('Failed to load inventory.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q);
    const matchTab =
      activeTab === 'All'          ? true :
      activeTab === 'Low Stock'    ? p.stock > 0 && p.stock <= p.lowStockThreshold :
      activeTab === 'Out of Stock' ? p.stock <= 0 : true;
    return matchSearch && matchTab;
  });

  const lowCount  = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outCount  = products.filter((p) => p.stock <= 0).length;
  const totalVal  = products.reduce((s, p) => s + p.sellingPrice * p.stock, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inventory</h1>
        <p className="text-muted-foreground">View current stock levels</p>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Products</p>
            <p className="text-xl font-bold">{products.length}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Stock Value</p>
            <p className="text-xl font-bold">{formatCurrency(totalVal)}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Low / Out of Stock</p>
            <p className={`text-xl font-bold ${lowCount + outCount > 0 ? 'text-red-500' : 'text-green-500'}`}>
              {lowCount} / {outCount}
            </p>
          </CardContent></Card>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2">
        {['All', 'Low Stock', 'Out of Stock'].map((tab) => (
          <Button key={tab} variant={activeTab === tab ? 'default' : 'outline'} size="sm"
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 ${activeTab === tab ? 'bg-adyapan hover:bg-adyapan-600' : ''}`}>
            {tab}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">
              <Package size={18} className="inline mr-2" />Stock Overview ({filtered.length})
            </CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search inventory..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchProducts}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Package size={40} className="mx-auto opacity-30 mb-3" />
              <p className="text-sm">No products found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Product</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">SKU</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Category</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Price</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 text-sm font-medium">{p.name}</td>
                      <td className="py-3 text-sm font-mono">{p.sku ?? '—'}</td>
                      <td className="py-3 text-sm">{p.category ?? '—'}</td>
                      <td className="py-3 text-sm">{formatCurrency(p.sellingPrice)}</td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          p.stock <= 0 ? 'bg-red-100 text-red-700' :
                          p.stock <= p.lowStockThreshold ? 'bg-orange-100 text-orange-700' :
                          'bg-green-100 text-green-700'}`}>
                          {p.stock <= 0 ? 'Out of stock' : `${p.stock} ${p.unit ?? 'units'}`}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
