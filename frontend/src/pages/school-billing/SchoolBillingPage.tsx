import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, GraduationCap, Receipt, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface StudentFee {
  id: string;
  studentName: string;
  class: string;
  rollNo: string;
  feeType: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue' | 'partial';
  paidAmount: number;
}

const mockFees: StudentFee[] = [
  { id: '1', studentName: 'Aarav Sharma', class: '10-A', rollNo: '101', feeType: 'Tuition Fee', amount: 15000, dueDate: '2024-03-15', status: 'paid', paidAmount: 15000 },
  { id: '2', studentName: 'Priya Patel', class: '9-B', rollNo: '205', feeType: 'Transport Fee', amount: 5000, dueDate: '2024-03-10', status: 'pending', paidAmount: 0 },
  { id: '3', studentName: 'Rohan Gupta', class: '12-A', rollNo: '302', feeType: 'Hostel Fee', amount: 25000, dueDate: '2024-03-01', status: 'overdue', paidAmount: 0 },
  { id: '4', studentName: 'Ananya Singh', class: '8-C', rollNo: '150', feeType: 'Exam Fee', amount: 2500, dueDate: '2024-03-20', status: 'paid', paidAmount: 2500 },
  { id: '5', studentName: 'Vikash Kumar', class: '11-B', rollNo: '280', feeType: 'Tuition Fee', amount: 15000, dueDate: '2024-03-15', status: 'partial', paidAmount: 8000 },
];

const statusColors: Record<string, string> = {
  paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  overdue: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  partial: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
};

const feeTypes = ['All', 'Tuition Fee', 'Transport Fee', 'Hostel Fee', 'Exam Fee', 'Admission Fee', 'Books', 'Uniform'];

export default function SchoolBillingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFeeType, setSelectedFeeType] = useState('All');

  const filteredFees = mockFees.filter((f) => {
    const matchesSearch =
      f.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.rollNo.includes(searchQuery) ||
      f.class.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedFeeType === 'All' || f.feeType === selectedFeeType;
    return matchesSearch && matchesType;
  });

  const totalCollected = mockFees.reduce((sum, f) => sum + f.paidAmount, 0);
  const totalPending = mockFees.reduce((sum, f) => sum + (f.amount - f.paidAmount), 0);
  const overdueCount = mockFees.filter((f) => f.status === 'overdue').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">School Billing</h1>
          <p className="text-muted-foreground">Student fee management and receipts</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download size={16} className="mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-adyapan hover:bg-adyapan-600">
            <Plus size={16} className="mr-2" />
            Collect Fee
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <GraduationCap size={18} className="text-adyapan" />
              <p className="text-sm text-muted-foreground">Total Students</p>
            </div>
            <p className="text-xl font-bold mt-1">1,245</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Receipt size={18} className="text-green-500" />
              <p className="text-sm text-muted-foreground">Collected</p>
            </div>
            <p className="text-xl font-bold text-green-600 mt-1">{formatCurrency(totalCollected)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="text-orange-500" />
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
            <p className="text-xl font-bold text-orange-500 mt-1">{formatCurrency(totalPending)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="text-red-500" />
              <p className="text-sm text-muted-foreground">Overdue</p>
            </div>
            <p className="text-xl font-bold text-red-500 mt-1">{overdueCount} students</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {feeTypes.map((type) => (
          <Button
            key={type}
            variant={selectedFeeType === type ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedFeeType(type)}
            className={selectedFeeType === type ? 'bg-adyapan hover:bg-adyapan-600' : ''}
          >
            {type}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-lg">Student Fee Records</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, roll no..."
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
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Student</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Class</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Fee Type</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Amount</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Paid</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Due Date</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 text-xs font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFees.map((fee, index) => (
                  <motion.tr
                    key={fee.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3">
                      <p className="text-sm font-medium">{fee.studentName}</p>
                      <p className="text-xs text-muted-foreground">Roll: {fee.rollNo}</p>
                    </td>
                    <td className="py-3 text-sm">{fee.class}</td>
                    <td className="py-3 text-sm">{fee.feeType}</td>
                    <td className="py-3 text-sm font-semibold">{formatCurrency(fee.amount)}</td>
                    <td className="py-3 text-sm text-green-600">{formatCurrency(fee.paidAmount)}</td>
                    <td className="py-3 text-sm text-muted-foreground">{formatDate(fee.dueDate)}</td>
                    <td className="py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[fee.status]}`}>
                        {fee.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <Button variant="ghost" size="sm" className="h-8 text-xs">
                        {fee.status === 'paid' ? 'Receipt' : 'Collect'}
                      </Button>
                    </td>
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
