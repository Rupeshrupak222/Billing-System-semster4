import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, ArrowUpDown, Package, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { productApi } from '@/lib/api';

interface Product {
  id: string;
  name: string;
  sku?: string;
  warehouse?: string;
  stock: number;
  lowStockThreshold: number;
  sellingPrice: number;
  purchasePrice: number;
  unit?: string;
  updatedAt?: string;
}

// ── Stock Entry Modal ─────────────────────────────────────────
function StockEntryModal({ product, onClose, onSaved }: {
  product: Product;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [type,      setType]      = useState<'in' | 'out'>('in');
  const [qty,       setQty]       = useState('');
  const [notes,     setNotes]     = useState('');
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');

  const newStock = () => {
    const q = parseInt(qty) || 0;
    return type === 'in' ? product.stock + q : product.stock - q;
  };

  const handleSave = async () => {
    setError('');
    const q = parseInt(qty);
    if (!q || q <= 0) { setError('Enter a valid quantity.'); return; }
    if (type === 'out' && q > product.stock) {
      setError(`Cannot remove more than current stock (${product.stock}).`);
      return;
    }
    try {
      setSaving(true);
      await productApi.update(product.id, { stock: newStock() });
      onSaved();
      onClose();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Failed to update stock.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-lg bg-background shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-base font-semibold">Stock Entry</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Product info */}
          <div className="rounded-md bg-muted/50 px-3 py-2 text-sm space-y-0.5">
            <p className="font-medium">{product.name}</p>
            {product.sku && <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>}
            <p className="text-xs text-muted-foreground">
              Current stock: <span className="font-semibold">{product.stock} {product.unit ?? 'units'}</span>
            </p>
          </div>

          {/* Type toggle */}
          <div className="space-y-2">
            <Label>Entry Type</Label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setType('in')}
                className={`rounded-md border py-2 text-sm font-medium transition-colors ${type === 'in' ? 'bg-green-600 text-white border-green-600' : 'bg-background border-input hover:bg-muted'}`}>
                + Stock In
              </button>
              <button type="button" onClick={() => setType('out')}
                className={`rounded-md border py-2 text-sm font-medium transition-colors ${type === 'out' ? 'bg-red-500 text-white border-red-500' : 'bg-background border-input hover:bg-muted'}`}>
                − Stock Out
              </button>
            </div>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label>Quantity *</Label>
            <Input type="number" min={1} value={qty} placeholder="0"
              onChange={(e) => setQty(e.target.value)} />
          </div>

          {/* New stock preview */}
          {qty && parseInt(qty) > 0 && (
            <div className="rounded-md bg-muted/50 px-3 py-2 text-sm flex justify-between">
              <span className="text-muted-foreground">New stock will be:</span>
              <span className={`font-semibold ${newStock() < 0 ? 'text-destructive' : newStock() <= product.lowStockThreshold ? 'text-orange-500' : 'text-green-600'}`}>
                {newStock()} {product.unit ?? 'units'}
              </span>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Reason for adjustment…" />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <div className="flex gap-3 px-5 py-4 border-t">
          <Button variant="outline" onClick={onClose} className="flex-1" disabled={saving}>Cancel</Button>
          <Button onClick={handleSave} className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={saving}>
            {saving ? <><Loader2 size={14} className="mr-2 animate-spin" />Saving…</> : 'Save Entry'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
const TABS = ['All Stock', 'Low Stock', 'Out of Stock'];

export default function InventoryPage() {
  const [products, setProducts]       = useState<Product[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab]     = useState('All Stock');
  const [adjusting, setAdjusting]     = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res  = await productApi.getAll({ limit: '500' });
      const data = res.data?.data ?? res.data ?? [];
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setFetchError('Failed to load inventory. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      p.name.toLowerCase().includes(q) ||
      (p.sku       ?? '').toLowerCase().includes(q) ||
      (p.warehouse ?? '').toLowerCase().includes(q);
    const matchTab =
      activeTab === 'All Stock'    ? true :
      activeTab === 'Low Stock'    ? p.stock > 0 && p.stock <= p.lowStockThreshold :
      activeTab === 'Out of Stock' ? p.stock <= 0 : true;
    return matchSearch && matchTab;
  });

  const lowStockCount  = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outOfStock     = products.filter((p) => p.stock <= 0).length;
  const totalValue     = products.reduce((s, p) => s + p.sellingPrice * p.stock, 0);

  const handleExport = () => {
    if (filtered.length === 0) return;
    const headers = ['Product', 'SKU', 'Warehouse', 'Current Stock', 'Low Stock Threshold', 'Unit', 'Selling Price', 'Stock Value'];
    const rows = filtered.map((p) => [
      p.name, p.sku ?? '', p.warehouse ?? '', p.stock,
      p.lowStockThreshold, p.unit ?? 'units',
      p.sellingPrice.toFixed(2),
      (p.sellingPrice * p.stock).toFixed(2),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'inventory-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Inventory</h1>
          <p className="text-sm text-muted-foreground">Manage warehouse stock and transfers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600"
            onClick={() => filtered.length > 0 && setAdjusting(filtered[0])}>
            <Plus size={16} className="mr-2" /> Stock Entry
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Total Products</p>
          <p className="text-xl font-bold">{products.length}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Stock Value</p>
          <p className="text-xl font-bold">{formatCurrency(totalValue)}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Low Stock</p>
          <p className={`text-xl font-bold ${lowStockCount > 0 ? 'text-orange-500' : 'text-green-500'}`}>{lowStockCount}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Out of Stock</p>
          <p className={`text-xl font-bold ${outOfStock > 0 ? 'text-red-500' : 'text-green-500'}`}>{outOfStock}</p>
        </CardContent></Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {TABS.map((tab) => (
          <Button key={tab} variant={activeTab === tab ? 'default' : 'outline'} size="sm"
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 ${activeTab === tab ? 'bg-adyapan hover:bg-adyapan-600' : ''}`}>
            {tab}
          </Button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">
              <Package size={18} className="inline mr-2" />
              Stock Overview ({filtered.length})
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
              <Loader2 size={18} className="animate-spin" /> Loading inventory…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchProducts}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <Package size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No products found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Product</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">SKU</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Warehouse</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Stock Value</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Current Stock</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, index) => (
                    <motion.tr key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.03 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 text-sm font-medium">{item.name}</td>
                      <td className="py-3 text-sm font-mono">{item.sku ?? '—'}</td>
                      <td className="py-3 text-sm">{item.warehouse ?? '—'}</td>
                      <td className="py-3 text-sm">{formatCurrency(item.sellingPrice * item.stock)}</td>
                      <td className="py-3">
                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.stock <= 0
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : item.stock <= item.lowStockThreshold
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        }`}>
                          {item.stock <= 0 ? 'Out of stock' : `${item.stock} ${item.unit ?? 'units'}`}
                        </span>
                      </td>
                      <td className="py-3">
                        <Button variant="ghost" size="sm" className="h-8"
                          onClick={() => setAdjusting(item)}>
                          <ArrowUpDown size={14} className="mr-1" /> Adjust
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {adjusting && (
        <StockEntryModal
          product={adjusting}
          onClose={() => setAdjusting(null)}
          onSaved={fetchProducts}
        />
      )}
    </div>
  );
}
