import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Upload, MoreHorizontal, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import CustomerFormModal from './components/CustomerFormModal';

interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  gst: string;
  outstanding: number;
  totalOrders: number;
}

const mockCustomers: Customer[] = [
  { id: '1', name: 'Rajesh Kumar', company: 'Rajesh Enterprises', email: 'rajesh@enterprise.com', phone: '9876543210', gst: '29ABCDE1234F1Z5', outstanding: 45000, totalOrders: 45 },
  { id: '2', name: 'Priya Sharma', company: 'Sharma Trading Co.', email: 'priya@sharmatrading.com', phone: '9876543211', gst: '29FGHIJ5678K2L6', outstanding: 28000, totalOrders: 38 },
  { id: '3', name: 'Amit Patel', company: 'Patel Industries', email: 'amit@patelindustries.com', phone: '9876543212', gst: '29MNOPQ9012R3S7', outstanding: 0, totalOrders: 32 },
  { id: '4', name: 'Sunita Gupta', company: 'Gupta Electronics', email: 'sunita@guptaelec.com', phone: '9876543213', gst: '29TUVWX3456Y4Z8', outstanding: 12000, totalOrders: 28 },
  { id: '5', name: 'Vikram Singh', company: 'Kumar & Sons', email: 'vikram@kumarandsons.com', phone: '9876543214', gst: '29ABCDE7890F5G9', outstanding: 67000, totalOrders: 25 },
];

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const filteredCustomers = mockCustomers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-muted-foreground">Manage your customer database</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Upload size={16} className="mr-2" />
            Import
          </Button>
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={() => { setSelectedCustomer(null); setShowForm(true); }}>
            <Plus size={16} className="mr-2" />
            Add Customer
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">All Customers ({filteredCustomers.length})</CardTitle>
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
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Customer</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Contact</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">GST</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Outstanding</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Orders</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer, index) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3">
                      <p className="text-sm font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.company}</p>
                    </td>
                    <td className="py-3">
                      <p className="text-sm">{customer.email}</p>
                      <p className="text-xs text-muted-foreground">{customer.phone}</p>
                    </td>
                    <td className="py-3 text-sm font-mono">{customer.gst}</td>
                    <td className="py-3">
                      <span className={`text-sm font-semibold ${customer.outstanding > 0 ? 'text-orange-500' : 'text-green-500'}`}>
                        {formatCurrency(customer.outstanding)}
                      </span>
                    </td>
                    <td className="py-3 text-sm">{customer.totalOrders}</td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(customer)}>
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
        </CardContent>
      </Card>

      {showForm && (
        <CustomerFormModal
          customer={selectedCustomer}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
