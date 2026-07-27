import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X, Download } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { reportApi } from '@/lib/api';

interface ReportViewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reportName: string;
  reportType: string;
}

export default function ReportViewModal({ open, onOpenChange, reportName, reportType }: ReportViewModalProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    fetchReportData();
  }, [open, reportType]);

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      let response;
      switch (reportType) {
        case 'sales':
          response = await reportApi.getSales();
          break;
        case 'purchases':
          response = await reportApi.getPurchases();
          break;
        case 'gst':
          response = await reportApi.getGst({ month: String(new Date().getMonth() + 1), year: String(new Date().getFullYear()) });
          break;
        case 'profit-loss':
          response = await reportApi.getProfitLoss();
          break;
        case 'balance-sheet':
          response = await reportApi.getBalanceSheet();
          break;
        case 'customer-ledger':
          response = await reportApi.getCustomerLedger();
          break;
        default:
          setError('Unknown report type');
          return;
      }
      setData(response.data.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!data) return;
    const rows: string[] = [];
    const esc = (val: unknown) => '"' + String(val).replace(/"/g, '""') + '"';

    rows.push(`Report: ${reportName}`);
    rows.push(`Generated: ${new Date().toLocaleString()}`);
    rows.push('');

    if (reportType === 'sales' && data.invoices) {
      rows.push('Invoice #,Customer,Date,Status,Total,GST');
      data.invoices.forEach((inv: any) => {
        rows.push([
          esc(inv.invoiceNumber),
          esc(inv.customer?.name || ''),
          esc(new Date(inv.createdAt).toLocaleDateString()),
          esc(inv.status),
          inv.total,
          inv.gstAmount,
        ].join(','));
      });
    } else if (reportType === 'purchases' && data.purchases) {
      rows.push('PO #,Supplier,Date,Status,Total');
      data.purchases.forEach((p: any) => {
        rows.push([
          esc(p.purchaseNumber || ''),
          esc(p.supplier?.name || ''),
          esc(new Date(p.date).toLocaleDateString()),
          esc(p.status),
          p.total,
        ].join(','));
      });
    } else if (reportType === 'customer-ledger' && Array.isArray(data)) {
      rows.push('Customer,Total Invoiced,Total Paid,Outstanding');
      data.forEach((c: any) => {
        rows.push([
          esc(c.name),
          c.ledger?.totalInvoiced || 0,
          c.ledger?.totalPaid || 0,
          c.ledger?.outstanding || 0,
        ].join(','));
      });
    } else {
      rows.push('Key,Value');
      Object.entries(data).forEach(([key, val]) => {
        if (typeof val !== 'object') {
          rows.push([esc(key), esc(val)].join(','));
        }
      });
    }

    const csv = rows.join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportType}-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderSummaryCards = (items: { label: string; value: string | number; color?: string }[]) => (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm">
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">{item.label}</p>
          <p className={`text-lg font-bold ${item.color || 'text-gray-900 dark:text-gray-100'}`}>
            {typeof item.value === 'number' ? formatCurrency(item.value) : item.value}
          </p>
        </div>
      ))}
    </div>
  );

  const renderTable = (columns: string[], rows: any[], renderRow: (row: any, i: number) => any[]) => (
    <div className="overflow-x-auto rounded-lg border border-gray-100 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800/50">
          <tr>
            {columns.map((col) => (
              <th key={col} className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              {renderRow(row, i).map((cell, j) => (
                <td key={j} className="px-4 py-2.5 text-gray-700 dark:text-gray-300">{cell}</td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400 dark:text-gray-500">
                No data found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 dark:border-violet-900/40 border-t-violet-600" />
        </div>
      );
    }

    if (error) {
      return (
          <div className="rounded-lg border border-red-100 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 px-4 py-6 text-center">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={fetchReportData}>
            Retry
          </Button>
        </div>
      );
    }

    if (!data) {
      return (
        <div className="py-8 text-center text-sm text-gray-400 dark:text-gray-500">
          No data available
        </div>
      );
    }

    switch (reportType) {
      // ── SALES REPORT ──
      case 'sales':
        return (
          <div>
            {renderSummaryCards([
              { label: 'Total Sales', value: data.summary?.totalSales || 0, color: 'text-green-600' },
              { label: 'Total GST', value: data.summary?.totalGst || 0 },
              { label: 'Total Invoices', value: data.invoices?.length || 0 },
            ])}
            {renderTable(
              ['Invoice #', 'Customer', 'Date', 'Status', 'Total', 'GST'],
              data.invoices || [],
              (inv: any) => [
                inv.invoiceNumber,
                inv.customer?.name || '-',
                new Date(inv.createdAt).toLocaleDateString(),
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  inv.status === 'PAID' ? 'bg-green-50 text-green-700' :
                  inv.status === 'PARTIAL' ? 'bg-yellow-50 text-yellow-700' :
                  inv.status === 'OVERDUE' ? 'bg-red-50 text-red-700' :
                  'bg-gray-50 text-gray-600'
                }`}>{inv.status}</span>,
                formatCurrency(inv.total),
                formatCurrency(inv.gstAmount),
              ]
            )}
          </div>
        );

      // ── PURCHASE REPORT ──
      case 'purchases':
        return (
          <div>
            {renderSummaryCards([
              { label: 'Total Purchases', value: data.summary?.totalPurchases || 0, color: 'text-red-600' },
              { label: 'Total Orders', value: data.summary?.totalCount || 0 },
              { label: 'Suppliers', value: data.supplierWise?.length || 0 },
            ])}
            {data.statusBreakdown && data.statusBreakdown.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {data.statusBreakdown.map((s: any) => (
                  <span key={s.status} className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-3 py-1 text-xs text-gray-600">
                    {s.status}: {formatCurrency(s._sum.total || 0)} ({s._count} orders)
                  </span>
                ))}
              </div>
            )}
            {renderTable(
              ['PO #', 'Supplier', 'Date', 'Status', 'Total'],
              data.purchases || [],
              (p: any) => [
                p.purchaseNumber || '-',
                p.supplier?.name || '-',
                new Date(p.date).toLocaleDateString(),
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  p.status === 'COMPLETED' ? 'bg-green-50 text-green-700' :
                  p.status === 'PENDING' ? 'bg-yellow-50 text-yellow-700' :
                  p.status === 'CANCELLED' ? 'bg-red-50 text-red-700' :
                  'bg-gray-50 text-gray-600'
                }`}>{p.status}</span>,
                formatCurrency(p.total),
              ]
            )}
          </div>
        );

      // ── GST REPORT ──
      case 'gst':
        return (
          <div>
            {renderSummaryCards([
              { label: 'Total CGST', value: data.summary?.totalCgst || 0 },
              { label: 'Total SGST', value: data.summary?.totalSgst || 0 },
              { label: 'Total IGST', value: data.summary?.totalIgst || 0 },
              { label: 'Total GST', value: data.summary?.totalGst || 0, color: 'text-violet-600' },
            ])}
            {renderTable(
              ['Invoice #', 'Customer', 'GSTIN', 'Date', 'Taxable', 'GST'],
              data.invoices || [],
              (inv: any) => [
                inv.invoiceNumber,
                inv.customer?.name || '-',
                inv.customer?.gst || '-',
                new Date(inv.createdAt).toLocaleDateString(),
                formatCurrency(inv.subtotal),
                formatCurrency(inv.gstAmount),
              ]
            )}
          </div>
        );

      // ── PROFIT & LOSS ──
      case 'profit-loss':
        return (
          <div>
            {renderSummaryCards([
              { label: 'Revenue', value: data.revenue || 0, color: 'text-green-600' },
              { label: 'Expenses', value: data.expenses || 0, color: 'text-red-600' },
              { label: 'Net Profit', value: data.netProfit || 0, color: (data.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600' },
              { label: 'Profit Margin', value: `${data.profitMargin || 0}%` },
            ])}
          <div className="rounded-lg border border-gray-100 dark:border-gray-700 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Revenue</span>
                <span className="text-sm font-semibold text-green-600">{formatCurrency(data.revenue || 0)}</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 mb-4">
                <div className="h-2 rounded-full bg-green-500" style={{ width: '100%' }} />
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Expenses</span>
                <span className="text-sm font-semibold text-red-600">{formatCurrency(data.expenses || 0)}</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 mb-4">
                <div className="h-2 rounded-full bg-red-500" style={{ width: `${data.revenue > 0 ? ((data.expenses || 0) / data.revenue) * 100 : 0}%` }} />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">Net Profit</span>
                <span className={`text-sm font-bold ${(data.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(data.netProfit || 0)}
                </span>
              </div>
            </div>
          </div>
        );

      // ── BALANCE SHEET ──
      case 'balance-sheet':
        return (
          <div>
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3">Assets</h3>
            {renderSummaryCards([
              { label: 'Customer Outstanding', value: data.assets?.customerOutstanding || 0 },
              { label: 'Stock Value (Cost)', value: data.assets?.stockValue || 0 },
              { label: 'Stock Value (Selling)', value: data.assets?.stockSellingValue || 0 },
              { label: 'Total Assets', value: data.assets?.totalAssets || 0, color: 'text-green-600' },
            ])}
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3 mt-6">Liabilities</h3>
            {renderSummaryCards([
              { label: 'Supplier Outstanding', value: data.liabilities?.supplierOutstanding || 0 },
              { label: 'Total Liabilities', value: data.liabilities?.totalLiabilities || 0, color: 'text-red-600' },
              { label: 'Equity', value: data.equity || 0, color: 'text-violet-600' },
            ])}
            <div className="mt-6 rounded-lg border border-gray-100 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">Balance Sheet Equation</span>
              </div>
              <div className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                <span className="font-medium">Assets</span> ({formatCurrency(data.assets?.totalAssets || 0)}) 
                {' = '}
                <span className="font-medium">Liabilities</span> ({formatCurrency(data.liabilities?.totalLiabilities || 0)}) 
                {' + '}
                <span className="font-medium">Equity</span> ({formatCurrency(data.equity || 0)})
              </div>
            </div>
          </div>
        );

      // ── CUSTOMER LEDGER ──
      case 'customer-ledger':
        return (
          <div>
            {renderSummaryCards([
              { label: 'Total Customers', value: Array.isArray(data) ? data.length : 0 },
              { label: 'Total Outstanding', value: Array.isArray(data) ? data.reduce((s: number, c: any) => s + (c.ledger?.outstanding || 0), 0) : 0, color: 'text-red-600' },
              { label: 'Total Invoiced', value: Array.isArray(data) ? data.reduce((s: number, c: any) => s + (c.ledger?.totalInvoiced || 0), 0) : 0 },
            ])}
            {renderTable(
              ['Customer', 'Company', 'Phone', 'Invoices', 'Payments', 'Total Invoiced', 'Total Paid', 'Outstanding'],
              Array.isArray(data) ? data : [],
              (c: any) => [
                <span className="font-medium text-gray-900 dark:text-gray-100">{c.name}</span>,
                c.company || '-',
                c.phone || '-',
                c._count?.invoices || 0,
                c._count?.payments || 0,
                formatCurrency(c.ledger?.totalInvoiced || 0),
                formatCurrency(c.ledger?.totalPaid || 0),
                <span className={`font-medium ${(c.ledger?.outstanding || 0) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {formatCurrency(c.ledger?.outstanding || 0)}
                </span>,
              ]
            )}
          </div>
        );

      default:
        return (
          <div className="py-8 text-center text-sm text-gray-400 dark:text-gray-500">
            Report view not available for this type
          </div>
        );
    }
  };

  if (!open) return null;

  return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative z-10 mx-auto w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900 px-6 py-4 rounded-t-2xl">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{reportName}</h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">Real-time data from database</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 border-gray-200 text-gray-600 text-xs hover:border-violet-400 hover:text-violet-600"
              onClick={handleExportCSV}
              disabled={!data || loading}
            >
              <Download size={14} className="mr-1" /> Export
            </Button>
            <button
              onClick={() => onOpenChange(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-gray-300 dark:hover:border-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-5">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
