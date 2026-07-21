import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Upload, Edit, Trash2, Eye, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { customerApi } from '@/lib/api';
import CustomerFormModal from './components/CustomerFormModal';

interface Customer {
  id: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  gst?: string;
  outstanding: number;
}

export default function CustomersPage() {
  const [customers, setCustomers]     = useState<Customer[]>([]);
  const [loading, setLoading]         = useState(true);
  const [fetchError, setFetchError]   = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm]       = useState(false);
  const [selected, setSelected]       = useState<Customer | null>(null);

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

  const handleEdit = (c: Customer) => { setSelected(c); setShowForm(true); };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this customer?')) return;
    try {
      await customerApi.delete(id);
      setCustomers((prev) => prev.filter((c) => c.id !== id));
    } catch {
      alert('Failed to delete customer.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-muted-foreground">Manage your customer database</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Upload size={16} className="mr-2" /> Import
          </Button>
          <Button variant="outline" size="sm">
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
              <Button
                size="sm"
                className="bg-adyapan hover:bg-adyapan-600"
                onClick={() => { setSelected(null); setShowForm(true); }}
              >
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
                    <motion.tr
                      key={customer.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.04 }}
                      className="border-b last:border-0 hover:bg-muted/50"
                    >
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
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(customer)}>
                            <Edit size={14} />
                          </Button>
                          <Button
                            variant="ghost" size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(customer.id)}
                          >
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
        <CustomerFormModal
          customer={selected}
          onClose={() => setShowForm(false)}
          onSaved={fetchCustomers}
        />
      )}
    </div>
  );
}
