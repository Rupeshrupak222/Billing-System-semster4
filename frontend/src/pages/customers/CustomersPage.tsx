import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, Upload, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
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
          <h1 className="text-xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500">Manage your customer database</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 border-gray-200 text-gray-600 hover:border-[#F4620F] hover:text-[#F4620F] text-sm">
            <Upload size={15} className="mr-2" />
            Import
          </Button>
          <Button variant="outline" className="h-9 border-gray-200 text-gray-600 hover:border-[#F4620F] hover:text-[#F4620F] text-sm">
            <Download size={15} className="mr-2" />
            Export
          </Button>
          <Button
            className="h-9 text-sm font-semibold text-white"
            style={{ background: '#F4620F' }}
            onClick={() => { setSelectedCustomer(null); setShowForm(true); }}
          >
            <Plus size={15} className="mr-2" />
            Add Customer
          </Button>
        </div>
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 px-5 py-4">
          <span className="text-sm font-semibold text-gray-700">All Customers ({filteredCustomers.length})</span>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-[#F4620F]"
            />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">Customer</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">Contact</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">GST</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">Outstanding</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">Orders</th>
                  <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer, index) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-gray-100 last:border-0 hover:bg-orange-50/30 transition-colors"
                  >
                    <td className="px-5 py-3.5 text-[13px]">
                      <p className="font-medium text-gray-900">{customer.name}</p>
                      <p className="text-xs text-gray-400">{customer.company}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[13px]">
                      <p className="text-gray-700">{customer.email}</p>
                      <p className="text-xs text-gray-400">{customer.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] font-mono text-gray-700">{customer.gst}</td>
                    <td className="px-5 py-3.5 text-[13px]">
                      <span className={`font-semibold ${customer.outstanding > 0 ? 'text-orange-500' : 'text-green-500'}`}>
                        {formatCurrency(customer.outstanding)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-700">{customer.totalOrders}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[#F4620F]">
                          <Eye size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-[#F4620F]" onClick={() => handleEdit(customer)}>
                          <Edit size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-600">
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
