import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  paidTo: string;
  method: string;
}

const mockExpenses: Expense[] = [
  { id: '1', category: 'Rent', description: 'Office rent for March', amount: 25000, date: '2024-03-01', paidTo: 'Landlord', method: 'Bank Transfer' },
  { id: '2', category: 'Salary', description: 'Staff salary - March', amount: 180000, date: '2024-03-05', paidTo: 'Employees', method: 'Bank Transfer' },
  { id: '3', category: 'Internet', description: 'Broadband bill', amount: 2500, date: '2024-03-10', paidTo: 'ISP Provider', method: 'UPI' },
  { id: '4', category: 'Electricity', description: 'Electricity bill', amount: 8500, date: '2024-03-12', paidTo: 'BESCOM', method: 'Online' },
  { id: '5', category: 'Marketing', description: 'Google Ads campaign', amount: 15000, date: '2024-03-14', paidTo: 'Google', method: 'Card' },
];

const categories = ['All', 'Salary', 'Rent', 'Marketing', 'Internet', 'Electricity', 'Fuel', 'Maintenance', 'Misc'];

export default function ExpensesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredExpenses = mockExpenses.filter((e) => {
    const matchesSearch =
      e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.paidTo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || e.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Expenses</h1>
          <p className="text-muted-foreground">Track business expenses</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600">
            <Plus size={16} className="mr-2" />
            Add Expense
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Total Expenses (Filtered)</p>
          <p className="text-2xl font-bold text-destructive">{formatCurrency(totalExpenses)}</p>
        </CardContent>
      </Card>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={selectedCategory === cat ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(cat)}
            className={selectedCategory === cat ? 'bg-adyapan hover:bg-adyapan-600' : ''}
          >
            {cat}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">Expense Records</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search expenses..."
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
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Category</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Description</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Paid To</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Method</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((expense, index) => (
                  <motion.tr
                    key={expense.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3">
                      <span className="inline-flex rounded-full bg-adyapan/10 px-2 py-0.5 text-xs font-medium text-adyapan">
                        {expense.category}
                      </span>
                    </td>
                    <td className="py-3 text-sm">{expense.description}</td>
                    <td className="py-3 text-sm">{expense.paidTo}</td>
                    <td className="py-3 text-sm font-semibold">{formatCurrency(expense.amount)}</td>
                    <td className="py-3 text-sm">{expense.method}</td>
                    <td className="py-3 text-sm text-muted-foreground">{formatDate(expense.date)}</td>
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
