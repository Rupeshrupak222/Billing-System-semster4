import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Grid, List, Edit, Trash2, Loader2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { productApi } from '@/lib/api';
import { ConfirmDeleteModal } from '@/components/ui/confirm-delete-modal';
import ProductFormModal from './components/ProductFormModal';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Product {
  id: string;
  name: string;
  sku?: string;
  category?: string;
  hsnCode?: string;
  gstPercent: number;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  lowStockThreshold: number;
  unit?: string;
  description?: string;
  brand?: string;
  warehouse?: string;
}

export default function ProductsPage() {
  const [products, setProducts]       = useState<Product[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode]       = useState<'list' | 'grid'>('list');
  const [showForm, setShowForm]       = useState(false);
  const [selected, setSelected]       = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res  = await productApi.getAll({ limit: '200' });
      const data = res.data?.data ?? res.data ?? [];
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setFetchError('Failed to load products. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.sku      ?? '').toLowerCase().includes(q) ||
      (p.category ?? '').toLowerCase().includes(q) ||
      (p.brand    ?? '').toLowerCase().includes(q)
    );
  });

  const handleEdit = (p: Product) => { setSelected(p); setShowForm(true); };

  const handleDelete = async (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await productApi.delete(deleteConfirmId);
      setProducts((prev) => prev.filter((p) => p.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete product.');
      setDeleteConfirmId(null);
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    const headers = ['Name', 'SKU', 'Category', 'Brand', 'HSN', 'GST%', 'Purchase Price', 'Selling Price', 'Stock', 'Unit'];
    const rows = filtered.map((p) => [
      p.name, p.sku ?? '', p.category ?? '', p.brand ?? '', p.hsnCode ?? '',
      p.gstPercent, p.purchasePrice, p.sellingPrice, p.stock, p.unit ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `products-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const lowStockCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-muted-foreground">Manage your product catalogue</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Button
            size="sm"
            className="bg-adyapan hover:bg-adyapan-600"
            onClick={() => { setSelected(null); setShowForm(true); }}
          >
            <Plus size={16} className="mr-2" /> Add Product
          </Button>
        </div>
      </div>

      {/* Stats */}
      {!loading && products.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Products</p>
            <p className="text-xl font-bold">{products.length}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Catalogue Value</p>
            <p className="text-xl font-bold">{formatCurrency(products.reduce((s, p) => s + p.sellingPrice * p.stock, 0))}</p>
          </CardContent></Card>
          <Card><CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Low Stock Items</p>
            <p className={`text-xl font-bold ${lowStockCount > 0 ? 'text-red-500' : 'text-green-500'}`}>{lowStockCount}</p>
          </CardContent></Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">All Products ({filtered.length})</CardTitle>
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
                <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9"
                  onClick={() => setViewMode('list')}><List size={16} /></Button>
                <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" className="h-9 w-9"
                  onClick={() => setViewMode('grid')}><Grid size={16} /></Button>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading products…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchProducts}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <Package size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No products yet.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600"
                onClick={() => { setSelected(null); setShowForm(true); }}>
                <Plus size={14} className="mr-1" /> Add your first product
              </Button>
            </div>
          ) : viewMode === 'list' ? (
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
                  {filtered.map((product, index) => (
                    <motion.tr key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.04 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3">
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">GST: {product.gstPercent}%{product.brand ? ` · ${product.brand}` : ''}</p>
                      </td>
                      <td className="py-3 text-sm font-mono">{product.sku ?? '—'}</td>
                      <td className="py-3 text-sm">{product.category ?? '—'}</td>
                      <td className="py-3 text-sm font-mono">{product.hsnCode ?? '—'}</td>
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
                          {product.stock} {product.unit ?? 'units'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(product)}>
                            <Edit size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(product.id)}>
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
              {filtered.map((product) => (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku ?? '—'} · {product.category ?? '—'}</p>
                      </div>
                      {product.stock <= product.lowStockThreshold && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 shrink-0 ml-2">Low</span>
                      )}
                    </div>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-lg font-bold">{formatCurrency(product.sellingPrice)}</p>
                      <p className="text-sm text-muted-foreground">{product.stock} {product.unit ?? 'units'}</p>
                    </div>
                    <div className="mt-2 flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(product)}>
                        <Edit size={13} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(product.id)}>
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {showForm && (
        <ProductFormModal
          product={selected}
          onClose={() => setShowForm(false)}
          onSaved={fetchProducts}
        />
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteConfirmId}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
}
