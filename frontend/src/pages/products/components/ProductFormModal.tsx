import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { productApi, CreateProductPayload } from '@/lib/api';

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

interface Props {
  product?: Product | null;
  onClose: () => void;
  onSaved: () => void;
}

const GST_RATES = [0, 5, 12, 18, 28];

export default function ProductFormModal({ product, onClose, onSaved }: Props) {
  const [name, setName]                       = useState(product?.name ?? '');
  const [sku, setSku]                         = useState(product?.sku ?? '');
  const [category, setCategory]               = useState(product?.category ?? '');
  const [brand, setBrand]                     = useState(product?.brand ?? '');
  const [hsnCode, setHsnCode]                 = useState(product?.hsnCode ?? '');
  const [gstPercent, setGstPercent]           = useState(product?.gstPercent ?? 18);
  const [purchasePrice, setPurchasePrice]     = useState(product?.purchasePrice ?? 0);
  const [sellingPrice, setSellingPrice]       = useState(product?.sellingPrice ?? 0);
  const [stock, setStock]                     = useState(product?.stock ?? 0);
  const [lowStockThreshold, setLowStock]      = useState(product?.lowStockThreshold ?? 10);
  const [unit, setUnit]                       = useState(product?.unit ?? 'pcs');
  const [description, setDescription]        = useState(product?.description ?? '');
  const [warehouse, setWarehouse]             = useState(product?.warehouse ?? '');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) { setError('Product name is required.'); return; }
    if (sellingPrice < 0) { setError('Selling price cannot be negative.'); return; }

    const payload: CreateProductPayload = {
      name,
      sku:               sku               || undefined,
      category:          category          || undefined,
      brand:             brand             || undefined,
      hsnCode:           hsnCode           || undefined,
      gstPercent,
      purchasePrice,
      sellingPrice,
      stock,
      lowStockThreshold,
      unit:              unit              || undefined,
      description:       description       || undefined,
      warehouse:         warehouse         || undefined,
    };

    try {
      setSubmitting(true);
      if (product) {
        await productApi.update(product.id, payload);
      } else {
        await productApi.create(payload);
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to save product. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
          <h2 className="text-lg font-semibold">{product ? 'Edit Product' : 'Add Product'}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">

            {/* Name + SKU */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Product Name *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Wireless Mouse" />
              </div>
              <div className="space-y-2">
                <Label>SKU</Label>
                <Input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. WM-001" />
              </div>
            </div>

            {/* Category + Brand */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Electronics" />
              </div>
              <div className="space-y-2">
                <Label>Brand</Label>
                <Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Logitech" />
              </div>
            </div>

            {/* HSN + GST */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>HSN Code</Label>
                <Input value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} placeholder="e.g. 8471" />
              </div>
              <div className="space-y-2">
                <Label>GST %</Label>
                <select
                  value={gstPercent}
                  onChange={(e) => setGstPercent(parseFloat(e.target.value))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {GST_RATES.map((r) => <option key={r} value={r}>{r}%</option>)}
                </select>
              </div>
            </div>

            {/* Purchase Price + Selling Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Purchase Price (₹)</Label>
                <Input
                  type="number" min={0} step="0.01"
                  value={purchasePrice || ''}
                  onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-2">
                <Label>Selling Price (₹)</Label>
                <Input
                  type="number" min={0} step="0.01"
                  value={sellingPrice || ''}
                  onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Stock + Low Stock Threshold */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Opening Stock</Label>
                <Input
                  type="number" min={0}
                  value={stock || ''}
                  onChange={(e) => setStock(parseInt(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label>Low Stock Alert</Label>
                <Input
                  type="number" min={0}
                  value={lowStockThreshold || ''}
                  onChange={(e) => setLowStock(parseInt(e.target.value) || 0)}
                  placeholder="10"
                />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="pcs / kg / ltr" />
              </div>
            </div>

            {/* Warehouse */}
            <div className="space-y-2">
              <Label>Warehouse</Label>
              <Input value={warehouse} onChange={(e) => setWarehouse(e.target.value)} placeholder="e.g. Main Warehouse" />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label>Description</Label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional product description..."
                rows={2}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
              />
            </div>

            {/* Margin preview */}
            {sellingPrice > 0 && purchasePrice > 0 && (
              <div className="rounded-md bg-muted/50 px-4 py-3 text-sm flex gap-6">
                <span className="text-muted-foreground">
                  Margin: <span className="font-semibold text-green-600">
                    ₹{(sellingPrice - purchasePrice).toFixed(2)}
                  </span>
                </span>
                <span className="text-muted-foreground">
                  Margin %: <span className="font-semibold text-green-600">
                    {(((sellingPrice - purchasePrice) / sellingPrice) * 100).toFixed(1)}%
                  </span>
                </span>
              </div>
            )}

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-3 px-6 py-4 border-t shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={submitting}>
              {submitting
                ? <><Loader2 size={14} className="mr-2 animate-spin" />Saving…</>
                : product ? 'Update Product' : 'Add Product'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
