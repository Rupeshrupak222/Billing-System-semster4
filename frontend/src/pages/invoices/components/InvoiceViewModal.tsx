import { useRef } from 'react';
import { X, Printer, Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Invoice } from '../InvoicesPage';

interface Props {
  invoice: Invoice;
  onClose: () => void;
}

export default function InvoiceViewModal({ invoice, onClose }: Props) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = printRef.current;
    if (!content) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><title>${invoice.invoiceNumber}</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:'Segoe UI',sans-serif;padding:20px;color:#1f2937}
        .wrap{max-width:800px;margin:0 auto;border:1px solid #e5e7eb;padding:40px}
        .hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:30px;border-bottom:3px solid #1e40af;padding-bottom:20px}
        .co{font-size:22px;font-weight:700;color:#1e40af}
        .sub{font-size:12px;color:#6b7280;margin-top:4px}
        .inv-ttl{font-size:26px;font-weight:700;color:#1e40af;text-align:right}
        .grid2{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-bottom:30px}
        .sec h4{font-size:11px;text-transform:uppercase;color:#6b7280;margin-bottom:6px;font-weight:600}
        .sec p{font-size:13px;line-height:1.6}
        table{width:100%;border-collapse:collapse;margin-bottom:30px}
        thead tr{background:#1e40af;color:#fff}
        th{padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase}
        td{padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px}
        tr:nth-child(even) td{background:#f9fafb}
        .totals{display:flex;justify-content:flex-end}
        .tot-wrap{width:280px}
        .tot-row{display:flex;justify-content:space-between;padding:5px 0;font-size:13px}
        .tot-final{font-weight:700;font-size:16px;border-top:2px solid #1e40af;padding-top:8px;color:#1e40af}
        .footer{margin-top:40px;padding-top:20px;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between}
        .footer p{font-size:11px;color:#6b7280}
        @media print{body{padding:0}.wrap{border:none;padding:20px}}
      </style></head><body>${content.innerHTML}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 250);
  };

  const handleShare = () => {
    const text = `Invoice: ${invoice.invoiceNumber}\nCustomer: ${invoice.customer.name}\nAmount: ${formatCurrency(invoice.total)}\nStatus: ${invoice.status}`;
    if (navigator.share) {
      navigator.share({ title: `Invoice ${invoice.invoiceNumber}`, text });
    } else {
      navigator.clipboard.writeText(text);
    }
  };

  const subtotal  = invoice.subtotal;
  const totalGst  = invoice.gstAmount;
  const cgst      = totalGst / 2;
  const sgst      = totalGst / 2;

  const statusClass: Record<string, string> = {
    PAID:      'bg-green-100 text-green-800',
    PENDING:   'bg-yellow-100 text-yellow-800',
    OVERDUE:   'bg-red-100 text-red-800',
    DRAFT:     'bg-gray-100 text-gray-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-4xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">

        {/* Modal header */}
        <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
          <h2 className="text-lg font-semibold">Invoice Preview</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 size={14} className="mr-2" /> Share
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Download size={14} className="mr-2" /> Download
            </Button>
            <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={handlePrint}>
              <Printer size={14} className="mr-2" /> Print
            </Button>
            <button onClick={onClose} className="ml-2 p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Invoice content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div ref={printRef}>
            <div className="wrap border rounded-lg p-8 bg-white text-gray-900">

              {/* Header */}
              <div className="hdr flex justify-between items-start mb-8 pb-5 border-b-[3px] border-[#1e40af]">
                <div>
                  <h1 className="co text-2xl font-bold text-[#1e40af]">Adyapan Technologies</h1>
                  <p className="sub text-xs text-gray-500 mt-1">Billing Management System</p>
                </div>
                <div className="text-right">
                  <h2 className="inv-ttl text-2xl font-bold text-[#1e40af]">
                    {invoice.type.replace(/_/g, ' ')}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">{invoice.invoiceNumber}</p>
                  <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase ${statusClass[invoice.status] ?? 'bg-gray-100 text-gray-800'}`}>
                    {invoice.status.toLowerCase()}
                  </span>
                </div>
              </div>

              {/* Bill To + Details */}
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Bill To</h4>
                  <p className="text-sm font-semibold">{invoice.customer.name}</p>
                  {invoice.customer.company && <p className="text-sm text-gray-600">{invoice.customer.company}</p>}
                  {invoice.customer.address  && <p className="text-sm text-gray-600">{invoice.customer.address}{invoice.customer.city ? `, ${invoice.customer.city}` : ''}</p>}
                  {invoice.customer.gst      && <p className="text-sm text-gray-600">GSTIN: {invoice.customer.gst}</p>}
                  {invoice.customer.phone    && <p className="text-sm text-gray-600">Phone: {invoice.customer.phone}</p>}
                </div>
                <div className="text-right">
                  <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Invoice Details</h4>
                  <p className="text-sm"><span className="text-gray-500">Date: </span>{formatDate(invoice.createdAt)}</p>
                  {invoice.dueDate && <p className="text-sm"><span className="text-gray-500">Due: </span>{formatDate(invoice.dueDate)}</p>}
                </div>
              </div>

              {/* Items table */}
              <table className="w-full mb-8 border-collapse">
                <thead>
                  <tr className="bg-[#1e40af] text-white">
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase">#</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Description</th>
                    <th className="px-3 py-2 text-center text-xs font-semibold uppercase">Qty</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase">Rate</th>
                    <th className="px-3 py-2 text-center text-xs font-semibold uppercase">GST%</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase">GST Amt</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, idx) => (
                    <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-3 py-2 text-sm border-b border-gray-200">{idx + 1}</td>
                      <td className="px-3 py-2 text-sm font-medium border-b border-gray-200">{item.description}</td>
                      <td className="px-3 py-2 text-sm text-center border-b border-gray-200">{item.quantity}</td>
                      <td className="px-3 py-2 text-sm text-right border-b border-gray-200">{formatCurrency(item.price)}</td>
                      <td className="px-3 py-2 text-sm text-center border-b border-gray-200">{item.gstPercent}%</td>
                      <td className="px-3 py-2 text-sm text-right border-b border-gray-200">{formatCurrency(item.gstAmount)}</td>
                      <td className="px-3 py-2 text-sm text-right font-medium border-b border-gray-200">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-72 space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Subtotal:</span><span>{formatCurrency(subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">CGST:</span><span>{formatCurrency(cgst)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">SGST:</span><span>{formatCurrency(sgst)}</span></div>
                  {invoice.discount > 0 && (
                    <div className="flex justify-between text-green-600"><span>Discount:</span><span>- {formatCurrency(invoice.discount)}</span></div>
                  )}
                  {invoice.shipping > 0 && (
                    <div className="flex justify-between"><span className="text-gray-500">Shipping:</span><span>{formatCurrency(invoice.shipping)}</span></div>
                  )}
                  <div className="flex justify-between font-bold text-base border-t-2 border-[#1e40af] pt-2 text-[#1e40af]">
                    <span>Grand Total:</span><span>{formatCurrency(invoice.total)}</span>
                  </div>
                </div>
              </div>

              {/* Notes + Terms */}
              {(invoice.notes || invoice.terms) && (
                <div className="mt-10 pt-5 border-t border-gray-200 grid grid-cols-2 gap-6">
                  {invoice.notes && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-1">Notes</p>
                      <p className="text-xs text-gray-400">{invoice.notes}</p>
                    </div>
                  )}
                  {invoice.terms && (
                    <div>
                      <p className="text-xs font-semibold text-gray-500 mb-1">Terms & Conditions</p>
                      <p className="text-xs text-gray-400">{invoice.terms}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Footer */}
              <div className="mt-8 pt-5 border-t border-gray-200 flex justify-between items-end">
                <p className="text-xs text-gray-400">Thank you for your business!</p>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-8">Authorized Signature</p>
                  <p className="text-sm font-semibold text-[#1e40af]">Adyapan Technologies</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
