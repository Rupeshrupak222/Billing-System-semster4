import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Upload, Edit, Trash2, Eye, Loader2, Users, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/utils';
import { customerApi } from '@/lib/api';
import { ConfirmDeleteModal } from '@/components/ui/confirm-delete-modal';
import CustomerFormModal from './components/CustomerFormModal';
import CustomerViewModal from './components/CustomerViewModal';

interface Customer {
  id: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  gst?: string;
  outstanding: number;
}

// ── CSV helpers ───────────────────────────────────────────────
const CSV_HEADERS = ['Name', 'Company', 'Email', 'Phone', 'GST', 'PAN', 'Address', 'City', 'State', 'Pincode'];

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.replace(/^"|"$/g, '').trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const values = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|(?<=,)$|^(?=,))/g) ?? [];
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = (values[i] ?? '').replace(/^"|"$/g, '').trim();
    });
    return row;
  }).filter((r) => r['name'] || r['Name']);
}

// ── Import Modal ──────────────────────────────────────────────
function ImportModal({ onClose, onImported }: { onClose: () => void; onImported: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows]         = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState('');
  const [importing, setImporting] = useState(false);
  const [results, setResults]   = useState<{ success: number; failed: number } | null>(null);
  const [error, setError]       = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.csv')) { setError('Please upload a .csv file.'); return; }
    setFileName(file.name);
    setError('');
    setResults(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseCSV(text);
      if (parsed.length === 0) { setError('No valid rows found. Make sure the CSV has a "Name" column.'); return; }
      setRows(parsed);
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (rows.length === 0) return;
    setImporting(true);
    let success = 0;
    let failed  = 0;
    for (const row of rows) {
      try {
        await customerApi.create({
          name:    row['name']    || row['Name']    || '',
          company: row['company'] || row['Company'] || undefined,
          email:   row['email']   || row['Email']   || undefined,
          phone:   row['phone']   || row['Phone']   || undefined,
          gst:     row['gst']     || row['GST']     || undefined,
          address: row['address'] || row['Address'] || undefined,
          city:    row['city']    || row['City']    || undefined,
          state:   row['state']   || row['State']   || undefined,
          pincode: row['pincode'] || row['Pincode'] || undefined,
        });
        success++;
      } catch { failed++; }
      // TODO: Log the error for debugging purposes
    }
    // Consider showing a more detailed error message for failed rows if possible
    setResults({ success, failed });
    setImporting(false);
    if (success > 0) onImported();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-lg bg-background shadow-xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">Import Customers</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
        </div>

        <div className="px-6 py-4 space-y-4">
          {/* Template download */}
          <div className="rounded-md bg-muted/50 p-3 text-sm space-y-1">
            <p className="font-medium">CSV Format</p>
            <p className="text-xs text-muted-foreground">Required column: <strong>Name</strong>. Optional: Company, Email, Phone, GST, Address, City, State, Pincode</p>
            <button
              className="text-xs text-adyapan hover:underline mt-1"
              onClick={() => {
                const csv = CSV_HEADERS.join(',') + '\nSample Customer,Sample Co,sample@email.com,9876543210,29ABCDE1234F1Z5,123 MG Road,Bangalore,Karnataka,560001';
                const blob = new Blob([csv], { type: 'text/csv' });
                const url  = URL.createObjectURL(blob);
                const a    = document.createElement('a');
                a.href = url; a.download = 'customers-template.csv'; a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Download template CSV
            </button>
          </div>

          {/* File picker */}
          <div className="space-y-2">
            <Label>Select CSV File</Label>
            <div
              className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-input p-6 cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={24} className="text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                {fileName ? fileName : 'Click to select a .csv file'}
              </p>
            </div>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
          </div>

          {/* Preview */}
          {rows.length > 0 && !results && (
            <div className="rounded-md border p-3 space-y-1">
              <p className="text-sm font-medium">{rows.length} customer{rows.length !== 1 ? 's' : ''} ready to import</p>
              <div className="max-h-32 overflow-y-auto space-y-0.5">
                {rows.slice(0, 8).map((r, i) => (
                  <p key={i} className="text-xs text-muted-foreground">
                    {r['name'] || r['Name']}{r['company'] || r['Company'] ? ' · ' + (r['company'] || r['Company']) : ''}
                  </p>
                ))}
                {rows.length > 8 && <p className="text-xs text-muted-foreground">…and {rows.length - 8} more</p>}
              </div>
            </div>
          )}

          {/* Results */}
          {results && (
            <div className="rounded-md border p-3 space-y-1">
              {results.success > 0 && (
                <div className="flex items-center gap-2 text-green-600 text-sm">
                  <CheckCircle size={14} /> {results.success} customer{results.success !== 1 ? 's' : ''} imported successfully
                </div>
              )}
              {results.failed > 0 && (
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle size={14} /> {results.failed} row{results.failed !== 1 ? 's' : ''} failed (duplicate email or missing name)
                </div>
              )}
            </div>
          )}

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <div className="flex gap-3 px-6 py-4 border-t">
          <Button variant="outline" onClick={onClose} className="flex-1" disabled={importing}>
            {results ? 'Close' : 'Cancel'}
          </Button>
          {!results && (
            <Button
              className="flex-1 bg-adyapan hover:bg-adyapan-600"
              onClick={handleImport}
              disabled={rows.length === 0 || importing}
            >
              {importing ? <><Loader2 size={14} className="mr-2 animate-spin" />Importing…</> : `Import ${rows.length > 0 ? rows.length + ' ' : ''}Customers`}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function CustomersPage() {
  const [customers, setCustomers]     = useState<Customer[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm]       = useState(false);
  const [showImport, setShowImport]   = useState(false);
  const [selected, setSelected]       = useState<Customer | null>(null);
  const [viewCustomerId, setViewCustomerId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const res  = await customerApi.getAll({ limit: '200' });
      const data = res.data?.data ?? res.data ?? [];
      setCustomers(Array.isArray(data) ? data : []);
    } catch {
      setFetchError('Failed to load customers. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const filtered = customers.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.company ?? '').toLowerCase().includes(q) ||
      (c.email   ?? '').toLowerCase().includes(q) ||
      (c.phone   ?? '').toLowerCase().includes(q)
    );
  });

  const handleEdit   = (c: Customer) => { setSelected(c); setShowForm(true); };

  const handleDelete = async (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await customerApi.delete(deleteConfirmId);
      setCustomers((prev) => prev.filter((c) => c.id !== deleteConfirmId));
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete customer.');
      setDeleteConfirmId(null);
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    const headers = ['Name', 'Company', 'Email', 'Phone', 'GST', 'Outstanding'];
    const rows = filtered.map((c) => [
      c.name, c.company ?? '', c.email ?? '', c.phone ?? '', c.gst ?? '', c.outstanding.toFixed(2),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'customers-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Customers</h1>
          <p className="text-sm text-muted-foreground">Manage your customer database</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowImport(true)}>
            <Upload size={16} className="mr-2" /> Import
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
            <Download size={16} className="mr-2" /> Export
          </Button>
          <Button
            size="sm"
            className="bg-adyapan hover:bg-adyapan-600"
            onClick={() => { setSelected(null); setShowForm(true); }}
          >
            <Plus size={16} className="mr-2" /> Add Customer
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">All Customers ({filtered.length})</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search customers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-16 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" /> Loading customers…
            </div>
          ) : fetchError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-destructive">{fetchError}</p>
              <Button variant="outline" size="sm" onClick={fetchCustomers}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-3">
              <Users size={40} className="mx-auto opacity-30" />
              <p className="text-sm">No customers yet.</p>
              <Button size="sm" className="bg-adyapan hover:bg-adyapan-600"
                onClick={() => { setSelected(null); setShowForm(true); }}>
                <Plus size={14} className="mr-1" /> Add your first customer
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Customer</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Contact</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">GST</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Outstanding</th>
                    <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((customer, index) => (
                    <motion.tr key={customer.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3">
                        <p className="text-sm font-medium">{customer.name}</p>
                        {customer.company && <p className="text-xs text-muted-foreground">{customer.company}</p>}
                      </td>
                      <td className="py-3">
                        {customer.email && <p className="text-sm">{customer.email}</p>}
                        {customer.phone && <p className="text-xs text-muted-foreground">{customer.phone}</p>}
                      </td>
                      <td className="py-3 text-sm font-mono">{customer.gst ?? '—'}</td>
                      <td className="py-3">
                        <span className={`text-sm font-semibold ${customer.outstanding > 0 ? 'text-orange-500' : 'text-green-500'}`}>
                          {formatCurrency(customer.outstanding)}
                        </span>
                      </td>
                      <td className="py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setViewCustomerId(customer.id)}>
                            <Eye size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(customer)}>
                            <Edit size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(customer.id)}>
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {showForm && (
        <CustomerFormModal customer={selected} onClose={() => setShowForm(false)} onSaved={fetchCustomers} />
      )}

      {showImport && (
        <ImportModal onClose={() => setShowImport(false)} onImported={fetchCustomers} />
      )}

      {viewCustomerId && (
        <CustomerViewModal customerId={viewCustomerId} onClose={() => setViewCustomerId(null)} />
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteConfirmId}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? This action cannot be undone."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirmId(null)}
      />
    </div>
  );
}
