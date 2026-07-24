import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, GraduationCap, Receipt, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/utils';

interface StudentFee {
  id: string; studentName: string; class: string; rollNo: string;
  feeType: string; amount: number; dueDate: string;
  status: 'paid' | 'pending' | 'overdue' | 'partial'; paidAmount: number;
}
const mockFees: StudentFee[] = [
  { id: '1', studentName: 'Aarav Sharma',  class: '10-A', rollNo: '101', feeType: 'Tuition Fee',  amount: 15000, dueDate: '2024-03-15', status: 'paid',    paidAmount: 15000 },
  { id: '2', studentName: 'Priya Patel',   class: '9-B',  rollNo: '205', feeType: 'Transport Fee', amount: 5000,  dueDate: '2024-03-10', status: 'pending', paidAmount: 0     },
  { id: '3', studentName: 'Rohan Gupta',   class: '12-A', rollNo: '302', feeType: 'Hostel Fee',   amount: 25000, dueDate: '2024-03-01', status: 'overdue', paidAmount: 0     },
  { id: '4', studentName: 'Ananya Singh',  class: '8-C',  rollNo: '150', feeType: 'Exam Fee',     amount: 2500,  dueDate: '2024-03-20', status: 'paid',    paidAmount: 2500  },
  { id: '5', studentName: 'Vikash Kumar',  class: '11-B', rollNo: '280', feeType: 'Tuition Fee',  amount: 15000, dueDate: '2024-03-15', status: 'partial', paidAmount: 8000  },
];
const statusCls: Record<string, string> = {
  paid: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  pending: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  overdue: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  partial: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
};
const feeTypes = ['All', 'Tuition Fee', 'Transport Fee', 'Hostel Fee', 'Exam Fee', 'Admission Fee', 'Books', 'Uniform'];

export default function SchoolBillingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFeeType, setSelectedFeeType] = useState('All');

  const filtered = mockFees.filter((f) => {
    const matchSearch = f.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || f.rollNo.includes(searchQuery) || f.class.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = selectedFeeType === 'All' || f.feeType === selectedFeeType;
    return matchSearch && matchType;
  });
  const totalCollected = mockFees.reduce((s, f) => s + f.paidAmount, 0);
  const totalPending   = mockFees.reduce((s, f) => s + (f.amount - f.paidAmount), 0);
  const overdueCount   = mockFees.filter((f) => f.status === 'overdue').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">School Billing</h1>
          <p className="text-sm text-muted-foreground">Student fee management and receipts</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9 border-border text-foreground text-sm hover:border-orange-400 hover:text-orange-600"><Download size={14} className="mr-1.5" />Export</Button>
          <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Plus size={14} className="mr-1.5" />Collect Fee</Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Students', value: '1,245',                  icon: GraduationCap, cls: 'text-foreground',   icoCls: 'text-orange-500' },
          { label: 'Collected',      value: formatCurrency(totalCollected), icon: Receipt,        cls: 'text-green-600 dark:text-green-400',  icoCls: 'text-green-500' },
          { label: 'Pending',        value: formatCurrency(totalPending),   icon: AlertCircle,    cls: 'text-yellow-600 dark:text-yellow-400', icoCls: 'text-yellow-500' },
          { label: 'Overdue',        value: `${overdueCount} students`, icon: AlertCircle,    cls: 'text-red-500 dark:text-red-400',    icoCls: 'text-red-500' },
        ].map((s) => (
          <Card key={s.label} className="border-border bg-card shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <s.icon size={15} className={s.icoCls} />
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
              <p className={`text-xl font-bold ${s.cls}`}>{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {feeTypes.map((type) => (
          <button key={type} onClick={() => setSelectedFeeType(type)}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
              selectedFeeType === type ? 'bg-orange-600 text-white' : 'bg-card border border-border text-foreground hover:border-orange-400 hover:text-orange-600'
            }`}>{type}</button>
        ))}
      </div>

      <Card className="border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <span className="text-sm font-semibold text-foreground">Student Fee Records</span>
          <div className="relative w-56">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name, roll no..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-sm border-border bg-background focus-visible:ring-orange-400" />
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {['Student', 'Class', 'Fee Type', 'Amount', 'Paid', 'Due Date', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((fee, i) => (
                  <motion.tr key={fee.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                    className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="text-[13px] font-semibold text-foreground">{fee.studentName}</p>
                      <p className="text-[11px] text-muted-foreground">Roll: {fee.rollNo}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-foreground">{fee.class}</td>
                    <td className="px-5 py-3.5 text-[13px] text-foreground">{fee.feeType}</td>
                    <td className="px-5 py-3.5 text-[13px] font-bold text-foreground">{formatCurrency(fee.amount)}</td>
                    <td className="px-5 py-3.5 text-[13px] font-semibold text-green-600 dark:text-green-400">{formatCurrency(fee.paidAmount)}</td>
                    <td className="px-5 py-3.5 text-[13px] text-muted-foreground">{formatDate(fee.dueDate)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusCls[fee.status]}`}>{fee.status}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <button className="text-[12px] font-semibold text-orange-600 hover:text-orange-800 dark:hover:text-orange-400 transition">
                        {fee.status === 'paid' ? 'Receipt' : 'Collect'}
                      </button>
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
