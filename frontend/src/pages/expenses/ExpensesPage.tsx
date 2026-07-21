import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Expense { id: string; category: string; description: string; amount: number; date: string; paidTo: string; method: string; }
const mockExpenses: Expense[] = [
  { id: '1', category: 'Rent',        description: 'Office rent for March',  amount: 25000,  date: '2024-03-01', paidTo: 'Landlord',    method: 'Bank Transfer' },
  { id: '2', category: 'Salary',      description: 'Staff salary - March',   amount: 180000, date: '2024-03-05', paidTo: 'Employees',   method: 'Bank Transfer' },
  { id: '3', category: 'Internet',    description: 'Broadband bill',         amount: 2500,   date: '2024-03-10', paidTo: 'ISP Provider', method: 'UPI' },
  { id: '4', category: 'Electricity', description: 'Electricity bill',       amount: 8500,   date: '2024-03-12', paidTo: 'BESCOM',      method: 'Online' },
  { id: '5', category: 'Marketing',   description: 'Google Ads campaign',    amount: 15000,  date: '2024-03-14', paidTo: 'Google',      method: 'Card' },
];
const categories = ['All', 'Salary', 'Rent', 'Marketing', 'Internet', 'Electricity', 'Fuel', 'Maintenance', 'Misc'];

export default function ExpensesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = mockExpenses.filter((e) => {
    const matchSearch = e.description.toLowerCase().includes(searchQuery.toLowerCase()) || e.paidTo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = selectedCategory === 'All' || e.category === selectedCategory;
    return matchSearch && matchCat;
  });
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Expenses</h1>
          <p className="text-sm text-gray-500">Track business expenses</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 border-gray-200 text-gray-600 text-sm hover:border-violet-400 hover:text-violet-600">
            <Download size={14} className="mr-1.5" /> Export
          </Button>
          <Button className="h-9 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700">
            <Plus size={14} className="mr-1.5" /> Add Expense
          </Button>
        </div>
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <CardContent className="p-4">
          <p className="text-xs text-gray-400 mb-1">Total Expenses (Filtered)</p>
          <p className="text-2xl font-bold text-red-500">{formatCurrency(total)}</p>
        </CardContent>
      </Card>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
              selectedCategory === cat ? 'bg-violet-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-violet-400 hover:text-violet-600'
            }`}>{cat}</button>
        ))}
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
          <span className="text-sm font-semibold text-gray-700">Expense Records</span>
          <div className="relative w-52">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search expenses..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-sm border-gray-200 bg-gray-50 focus-visible:ring-violet-400" />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Category', 'Description', 'Paid To', 'Amount', 'Method', 'Date'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((e, i) => (
                  <motion.tr key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-gray-100 last:border-0 hover:bg-violet-50/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">{e.category}</span>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-700">{e.description}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-600">{e.paidTo}</td>
                    <td className="px-5 py-3.5 text-[13px] font-bold text-gray-900">{formatCurrency(e.amount)}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-600">{e.method}</td>
                    <td className="px-5 py-3.5 text-[13px] text-gray-400">{formatDate(e.date)}</td>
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
