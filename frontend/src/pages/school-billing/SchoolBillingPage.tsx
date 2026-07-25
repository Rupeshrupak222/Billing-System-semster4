import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Download, GraduationCap, Receipt, AlertCircle, Share2, Printer } from 'lucide-react';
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
  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showCollectForm, setShowCollectForm] = useState(false);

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
                      <button 
                        onClick={() => {
                          setSelectedFee(fee);
                          if (fee.status === 'paid') {
                            setShowReceipt(true);
                          } else {
                            setShowCollectForm(true);
                          }
                        }}
                        className="text-[12px] font-semibold text-orange-600 hover:text-orange-800 dark:hover:text-orange-400 transition">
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

      {/* Receipt Modal */}
      {showReceipt && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">
            <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
              <h2 className="text-lg font-semibold">Fee Receipt</h2>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => {
                  const text = `Fee Receipt\nStudent: ${selectedFee.studentName}\nRoll No: ${selectedFee.rollNo}\nFee: ${selectedFee.feeType}\nAmount: ${formatCurrency(selectedFee.paidAmount)}`;
                  if (navigator.share) {
                    navigator.share({ title: 'Fee Receipt', text });
                  } else {
                    navigator.clipboard.writeText(text);
                    alert('Receipt details copied to clipboard!');
                  }
                }}>
                  <Share2 size={14} className="mr-2" /> Share
                </Button>
                <Button variant="outline" size="sm" onClick={() => {
                  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Receipt-${selectedFee.id}</title><style>
                    *{margin:0;padding:0;box-sizing:border-box}body{font-family:"Segoe UI",sans-serif;background:#f3f4f6;padding:30px}
                    .page{max-width:700px;margin:0 auto;background:#fff;border-radius:8px;box-shadow:0 4px 24px rgba(0,0,0,.1);overflow:hidden}
                    .hbar{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;padding:20px 32px;display:flex;justify-content:space-between;align-items:center}
                    .hbar .co{font-size:20px;font-weight:700;color:#fff !important}.hbar .sub{font-size:11px;color:#fed7aa !important;margin-top:2px}
                    .hbar .rtype{font-size:18px;font-weight:700;color:#fff !important;text-align:right}.hbar .rnum{font-size:11px;color:#fed7aa !important;text-align:right;margin-top:2px}
                    .body{padding:32px}.row{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px}
                    .sec h4{font-size:10px;text-transform:uppercase;color:#6b7280;font-weight:600;margin-bottom:8px}.sec p{font-size:13px;line-height:1.6;color:#374151}
                    table{width:100%;border-collapse:collapse;margin-bottom:24px}thead tr{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
                    th{padding:10px 16px;text-align:left;font-size:11px;text-transform:uppercase;color:#fff !important;font-weight:600}
                    td{padding:12px 16px;font-size:13px;color:#374151;border-bottom:1px solid #f3f4f6}
                    .tot{display:flex;justify-content:flex-end;margin-bottom:24px}.tot-box{width:250px}
                    .tot-final{display:flex;justify-content:space-between;padding:8px 0 0;border-top:2px solid #f97316 !important;font-size:16px;font-weight:700;color:#f97316 !important}
                    .frow{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #e5e7eb;padding-top:16px}
                    .frow p{font-size:11px;color:#9ca3af}.sig{text-align:right}.sline{border-top:1px solid #d1d5db;width:150px;margin-bottom:4px}
                    .sig p{font-size:11px;color:#6b7280}.coname{font-size:13px;font-weight:600;color:#f97316 !important;margin-top:2px}
                    @media print{body{padding:10px;background:#fff}.page{box-shadow:none}*{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}}
                  </style></head><body>
                    <div class="page">
                      <div class="hbar">
                        <div><div class="co">Adyapan Pvt Ltd</div><div class="sub">School Fee Receipt</div></div>
                        <div><div class="rtype">RECEIPT</div><div class="rnum">#${selectedFee.id.padStart(6, '0')}</div></div>
                      </div>
                      <div class="body">
                        <div class="row">
                          <div class="sec"><h4>Student Details</h4><p><strong>${selectedFee.studentName}</strong></p><p>Roll No: ${selectedFee.rollNo}</p><p>Class: ${selectedFee.class}</p></div>
                          <div class="sec" style="text-align:right"><h4>Payment Details</h4><p>Date: <strong>${formatDate(selectedFee.dueDate)}</strong></p><p>Fee Type: ${selectedFee.feeType}</p></div>
                        </div>
                        <table><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
                        <tbody><tr><td>${selectedFee.feeType}</td><td style="text-align:right"><strong>${formatCurrency(selectedFee.paidAmount)}</strong></td></tr></tbody></table>
                        <div class="tot"><div class="tot-box"><div class="tot-final"><span>Total Paid:</span><span>${formatCurrency(selectedFee.paidAmount)}</span></div></div></div>
                        <div class="frow"><p>Thank you for your payment!</p><div class="sig"><div class="sline"></div><p>Authorized Signature</p><p class="coname">Adyapan Pvt Ltd</p></div></div>
                      </div>
                    </div>
                  </body></html>`;
                  const blob = new Blob([html], { type: 'text/html' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = `Receipt-${selectedFee.id}-${selectedFee.studentName.replace(/\s+/g, '-')}.html`;
                  link.click();
                  URL.revokeObjectURL(url);
                }}>
                  <Download size={14} className="mr-2" /> Download
                </Button>
                <Button size="sm" className="bg-orange-600 hover:bg-orange-700" onClick={() => {
                  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Receipt-${selectedFee.id}</title><style>
                    *{margin:0;padding:0;box-sizing:border-box}body{font-family:"Segoe UI",sans-serif;background:#fff;padding:30px}
                    .page{max-width:700px;margin:0 auto;background:#fff;overflow:hidden}
                    .hbar{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;padding:20px 32px;display:flex;justify-content:space-between;align-items:center}
                    .hbar .co{font-size:20px;font-weight:700;color:#fff !important}.hbar .sub{font-size:11px;color:#fed7aa !important;margin-top:2px}
                    .hbar .rtype{font-size:18px;font-weight:700;color:#fff !important;text-align:right}.hbar .rnum{font-size:11px;color:#fed7aa !important;text-align:right;margin-top:2px}
                    .body{padding:32px}.row{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:24px}
                    .sec h4{font-size:10px;text-transform:uppercase;color:#6b7280;font-weight:600;margin-bottom:8px}.sec p{font-size:13px;line-height:1.6;color:#374151}
                    table{width:100%;border-collapse:collapse;margin-bottom:24px}thead tr{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
                    th{padding:10px 16px;text-align:left;font-size:11px;text-transform:uppercase;color:#fff !important;font-weight:600}
                    td{padding:12px 16px;font-size:13px;color:#374151;border-bottom:1px solid #f3f4f6}
                    .tot{display:flex;justify-content:flex-end;margin-bottom:24px}.tot-box{width:250px}
                    .tot-final{display:flex;justify-content:space-between;padding:8px 0 0;border-top:2px solid #f97316 !important;font-size:16px;font-weight:700;color:#f97316 !important}
                    .frow{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #e5e7eb;padding-top:16px}
                    .frow p{font-size:11px;color:#9ca3af}.sig{text-align:right}.sline{border-top:1px solid #d1d5db;width:150px;margin-bottom:4px}
                    .sig p{font-size:11px;color:#6b7280}.coname{font-size:13px;font-weight:600;color:#f97316 !important;margin-top:2px}
                    @media print{body{padding:10px}.page{box-shadow:none}*{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}}
                  </style></head><body>
                    <div class="page">
                      <div class="hbar">
                        <div><div class="co">Adyapan Pvt Ltd</div><div class="sub">School Fee Receipt</div></div>
                        <div><div class="rtype">RECEIPT</div><div class="rnum">#${selectedFee.id.padStart(6, '0')}</div></div>
                      </div>
                      <div class="body">
                        <div class="row">
                          <div class="sec"><h4>Student Details</h4><p><strong>${selectedFee.studentName}</strong></p><p>Roll No: ${selectedFee.rollNo}</p><p>Class: ${selectedFee.class}</p></div>
                          <div class="sec" style="text-align:right"><h4>Payment Details</h4><p>Date: <strong>${formatDate(selectedFee.dueDate)}</strong></p><p>Fee Type: ${selectedFee.feeType}</p></div>
                        </div>
                        <table><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
                        <tbody><tr><td>${selectedFee.feeType}</td><td style="text-align:right"><strong>${formatCurrency(selectedFee.paidAmount)}</strong></td></tr></tbody></table>
                        <div class="tot"><div class="tot-box"><div class="tot-final"><span>Total Paid:</span><span>${formatCurrency(selectedFee.paidAmount)}</span></div></div></div>
                        <div class="frow"><p>Thank you for your payment!</p><div class="sig"><div class="sline"></div><p>Authorized Signature</p><p class="coname">Adyapan Pvt Ltd</p></div></div>
                      </div>
                    </div>
                  </body></html>`;
                  const win = window.open('', '_blank');
                  if (!win) return;
                  win.document.write(html);
                  win.document.close();
                  win.focus();
                  setTimeout(() => { win.print(); win.close(); }, 250);
                }}>
                  <Printer size={14} className="mr-2" /> Print
                </Button>
                <button onClick={() => setShowReceipt(false)} className="ml-2 p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground">✕</button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="border rounded-lg overflow-hidden bg-white text-gray-900">
                {/* Orange Header */}
                <div className="bg-[#f97316] px-8 py-5 flex justify-between items-center">
                  <div>
                    <h1 className="text-xl font-bold text-white">Adyapan Pvt Ltd</h1>
                    <p className="text-xs text-orange-100 mt-1">School Fee Receipt</p>
                  </div>
                  <div className="text-right">
                    <h2 className="text-xl font-bold text-white">RECEIPT</h2>
                    <p className="text-xs text-orange-100 mt-1">#{selectedFee.id.padStart(6, '0')}</p>
                  </div>
                </div>

                {/* Body */}
                <div className="p-8">
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                      <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Student Details</h4>
                      <p className="text-sm font-semibold">{selectedFee.studentName}</p>
                      <p className="text-sm text-gray-600">Roll No: {selectedFee.rollNo}</p>
                      <p className="text-sm text-gray-600">Class: {selectedFee.class}</p>
                    </div>
                    <div className="text-right">
                      <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Payment Details</h4>
                      <p className="text-sm"><span className="text-gray-500">Date: </span>{formatDate(selectedFee.dueDate)}</p>
                      <p className="text-sm"><span className="text-gray-500">Fee Type: </span>{selectedFee.feeType}</p>
                    </div>
                  </div>

                  <table className="w-full mb-6 border-collapse">
                    <thead>
                      <tr className="bg-[#f97316] text-white">
                        <th className="px-4 py-2 text-left text-xs font-semibold uppercase">Description</th>
                        <th className="px-4 py-2 text-right text-xs font-semibold uppercase">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-200">
                        <td className="px-4 py-3 text-sm">{selectedFee.feeType}</td>
                        <td className="px-4 py-3 text-sm text-right font-semibold">{formatCurrency(selectedFee.paidAmount)}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="flex justify-end mb-6">
                    <div className="w-64">
                      <div className="flex justify-between font-bold text-base border-t-2 border-[#f97316] pt-2 text-[#f97316]">
                        <span>Total Paid:</span>
                        <span>{formatCurrency(selectedFee.paidAmount)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4 flex justify-between items-end">
                    <p className="text-xs text-gray-400">Thank you for your payment!</p>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-6">Authorized Signature</p>
                      <p className="text-sm font-semibold text-[#f97316]">Adyapan Pvt Ltd</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collect Fee Modal (Placeholder) */}
      {showCollectForm && selectedFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg bg-background shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-semibold">Collect Fee</h2>
              <button onClick={() => setShowCollectForm(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm font-semibold text-foreground">{selectedFee.studentName}</p>
                <p className="text-xs text-muted-foreground">Roll: {selectedFee.rollNo} • Class: {selectedFee.class}</p>
              </div>
              <div className="border-t pt-4">
                <p className="text-sm text-muted-foreground">Fee Type</p>
                <p className="text-base font-semibold text-foreground">{selectedFee.feeType}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Amount Due</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(selectedFee.amount - selectedFee.paidAmount)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Amount to Collect</label>
                <Input type="number" placeholder="Enter amount" className="mt-1" defaultValue={selectedFee.amount - selectedFee.paidAmount} />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Payment Method</label>
                <select className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                  <option>Cash</option>
                  <option>Card</option>
                  <option>UPI</option>
                  <option>Bank Transfer</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t">
              <Button variant="outline" onClick={() => setShowCollectForm(false)} className="flex-1">Cancel</Button>
              <Button onClick={() => { alert('Payment collection feature coming soon!'); setShowCollectForm(false); }} className="flex-1 bg-orange-600 hover:bg-orange-700">Collect Payment</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
