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
    const inv = invoice;
    const itemsHtml = inv.items.map((item, idx) =>
      '<tr><td>' + (idx+1) + '</td><td>' + item.description + '</td><td style="text-align:center">' + item.quantity +
      '</td><td style="text-align:right">' + formatCurrency(item.price) + '</td><td style="text-align:center">' +
      item.gstPercent + '%</td><td style="text-align:right">' + formatCurrency(item.gstAmount) +
      '</td><td style="text-align:right"><strong>' + formatCurrency(item.total) + '</strong></td></tr>'
    ).join('');
    const discountRow = inv.discount > 0 ? '<div class="tot-row tot-discount"><span>Discount</span><span>- ' + formatCurrency(inv.discount) + '</span></div>' : '';
    const shippingRow = inv.shipping > 0 ? '<div class="tot-row"><span>Shipping</span><span>' + formatCurrency(inv.shipping) + '</span></div>' : '';
    const dueDateRow  = inv.dueDate ? '<p>Due: <strong>' + formatDate(inv.dueDate) + '</strong></p>' : '';
    const companyRow  = inv.customer.company ? '<p>' + inv.customer.company + '</p>' : '';
    const addressRow  = inv.customer.address  ? '<p>' + inv.customer.address + (inv.customer.city ? ', ' + inv.customer.city : '') + '</p>' : '';
    const phoneRow    = inv.customer.phone    ? '<p>Phone: ' + inv.customer.phone + '</p>' : '';
    const emailRow    = inv.customer.email    ? '<p>Email: ' + inv.customer.email + '</p>' : '';
    const gstRow      = inv.customer.gst      ? '<p>GSTIN: ' + inv.customer.gst + '</p>' : '';
    const notesSection = (inv.notes || inv.terms) ? '<div class="notes-row">' + (inv.notes ? '<div><h5>Notes</h5><p>' + inv.notes + '</p></div>' : '<div></div>') + (inv.terms ? '<div><h5>Terms &amp; Conditions</h5><p>' + inv.terms + '</p></div>' : '') + '</div>' : '';

    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>Invoice ' + inv.invoiceNumber + '</title><style>' +
      '*{margin:0;padding:0;box-sizing:border-box}body{font-family:"Segoe UI",Tahoma,sans-serif;background:#fff;padding:30px;color:#1f2937}' +
      '.page{max-width:820px;margin:0 auto;background:#fff;overflow:hidden}' +
      '.hbar{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;padding:24px 40px;display:flex;justify-content:space-between;align-items:center}' +
      '.hbar .co{font-size:22px;font-weight:700;color:#fff !important}.hbar .sub{font-size:11px;color:#fed7aa !important;margin-top:3px}' +
      '.hbar .itype{font-size:18px;font-weight:700;color:#fff !important;text-align:right}.hbar .inum{font-size:12px;color:#fed7aa !important;text-align:right;margin-top:2px}' +
      '.body{padding:36px 40px}.bill-row{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-bottom:28px}' +
      '.bs h4{font-size:10px;text-transform:uppercase;color:#6b7280;font-weight:600;margin-bottom:8px}.bs p{font-size:13px;line-height:1.7;color:#374151}' +
      '.badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;text-transform:uppercase;margin-top:6px;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.bpending{background:#fef9c3 !important;color:#854d0e !important}.bpaid{background:#dcfce7 !important;color:#166534 !important}.boverdue{background:#fee2e2 !important;color:#991b1b !important}.bdraft{background:#f3f4f6 !important;color:#374151 !important}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:28px}thead tr{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      'th{padding:10px 14px;text-align:left;font-size:11px;text-transform:uppercase;color:#fff !important;font-weight:600}' +
      'td{padding:10px 14px;font-size:13px;color:#374151;border-bottom:1px solid #f3f4f6}tr:nth-child(even) td{background:#f9fafb !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.tw{display:flex;justify-content:flex-end;margin-bottom:28px}.totals{width:300px;background:#f9fafb !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;border-radius:8px;padding:16px 20px}' +
      '.tot-row{display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#6b7280}.tot-row span:last-child{color:#1f2937}' +
      '.tot-discount span:last-child{color:#16a34a !important}.tot-final{display:flex;justify-content:space-between;padding:10px 0 0;margin-top:6px;border-top:2px solid #f97316 !important;font-size:16px;font-weight:700;color:#f97316 !important}' +
      '.notes-row{display:grid;grid-template-columns:1fr 1fr;gap:30px;padding:20px 0;border-top:1px solid #e5e7eb;margin-bottom:20px}' +
      '.notes-row h5{font-size:11px;text-transform:uppercase;color:#6b7280;font-weight:600;margin-bottom:4px}.notes-row p{font-size:12px;color:#6b7280;line-height:1.6}' +
      '.frow{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #e5e7eb;padding-top:16px}.frow p{font-size:11px;color:#9ca3af}' +
      '.sig{text-align:right}.sline{border-top:1px solid #d1d5db;width:160px;margin-bottom:4px}.sig p{font-size:11px;color:#6b7280}.coname{font-size:13px;font-weight:600;color:#f97316 !important;margin-top:2px}' +
      '@media print{body{padding:10px}.page{box-shadow:none}*{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}}' +
      '</style></head><body>' +
      '<div class="page"><div class="hbar"><div><div class="co">Adyapan Pvt Ltd</div><div class="sub">Billing Management System</div></div>' +
      '<div><div class="itype">' + inv.type.replace(/_/g, ' ') + '</div><div class="inum">' + inv.invoiceNumber + '</div></div></div>' +
      '<div class="body"><div class="bill-row"><div class="bs"><h4>Bill To</h4><p><strong>' + inv.customer.name + '</strong></p>' +
      companyRow + addressRow + phoneRow + emailRow + gstRow + '<span class="badge b' + inv.status.toLowerCase() + '">' + inv.status + '</span></div>' +
      '<div class="bs" style="text-align:right"><h4>Invoice Details</h4><p>Date: <strong>' + formatDate(inv.createdAt) + '</strong></p>' + dueDateRow + '</div></div>' +
      '<table><thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Rate</th><th>GST%</th><th>GST Amt</th><th style="text-align:right">Total</th></tr></thead><tbody>' + itemsHtml + '</tbody></table>' +
      '<div class="tw"><div class="totals"><div class="tot-row"><span>Subtotal</span><span>' + formatCurrency(inv.subtotal) + '</span></div>' +
      '<div class="tot-row"><span>CGST</span><span>' + formatCurrency(inv.gstAmount/2) + '</span></div>' +
      '<div class="tot-row"><span>SGST</span><span>' + formatCurrency(inv.gstAmount/2) + '</span></div>' +
      discountRow + shippingRow + '<div class="tot-final"><span>Grand Total</span><span>' + formatCurrency(inv.total) + '</span></div></div></div>' +
      notesSection +
      '<div class="frow"><p>Thank you for your business!</p><div class="sig"><div class="sline"></div><p>Authorized Signature</p><p class="coname">Adyapan Pvt Ltd</p></div></div>' +
      '</div></div></body></html>';

    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 250);
  };

  const handleDownload = () => {
    const inv = invoice;
    const itemsHtml = inv.items.map((item, idx) =>
      '<tr><td>' + (idx+1) + '</td><td>' + item.description + '</td><td style="text-align:center">' + item.quantity +
      '</td><td style="text-align:right">' + formatCurrency(item.price) + '</td><td style="text-align:center">' +
      item.gstPercent + '%</td><td style="text-align:right">' + formatCurrency(item.gstAmount) +
      '</td><td style="text-align:right"><strong>' + formatCurrency(item.total) + '</strong></td></tr>'
    ).join('');
    const discountRow = inv.discount > 0 ? '<div class="tot-row tot-discount"><span>Discount</span><span>- ' + formatCurrency(inv.discount) + '</span></div>' : '';
    const shippingRow = inv.shipping > 0 ? '<div class="tot-row"><span>Shipping</span><span>' + formatCurrency(inv.shipping) + '</span></div>' : '';
    const dueDateRow  = inv.dueDate ? '<p>Due: <strong>' + formatDate(inv.dueDate) + '</strong></p>' : '';
    const companyRow  = inv.customer.company ? '<p>' + inv.customer.company + '</p>' : '';
    const addressRow  = inv.customer.address  ? '<p>' + inv.customer.address + (inv.customer.city ? ', ' + inv.customer.city : '') + '</p>' : '';
    const gstRow      = inv.customer.gst      ? '<p>GSTIN: ' + inv.customer.gst + '</p>' : '';
    const phoneRow    = inv.customer.phone    ? '<p>Phone: ' + inv.customer.phone + '</p>' : '';
    const notesSection = (inv.notes || inv.terms) ? '<div class="notes-row">' + (inv.notes ? '<div><h5>Notes</h5><p>' + inv.notes + '</p></div>' : '<div></div>') + (inv.terms ? '<div><h5>Terms &amp; Conditions</h5><p>' + inv.terms + '</p></div>' : '') + '</div>' : '';

    const html = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>Invoice ' + inv.invoiceNumber + '</title><style>' +
      '*{margin:0;padding:0;box-sizing:border-box}body{font-family:"Segoe UI",Tahoma,sans-serif;background:#f3f4f6;padding:30px;color:#1f2937}' +
      '.page{max-width:820px;margin:0 auto;background:#fff;border-radius:8px;box-shadow:0 4px 24px rgba(0,0,0,.10);overflow:hidden}' +
      '.hbar{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;padding:24px 40px;display:flex;justify-content:space-between;align-items:center}' +
      '.hbar .co{font-size:22px;font-weight:700;color:#fff !important}.hbar .sub{font-size:11px;color:#fed7aa !important;margin-top:3px}' +
      '.hbar .itype{font-size:18px;font-weight:700;color:#fff !important;text-align:right}.hbar .inum{font-size:12px;color:#fed7aa !important;text-align:right;margin-top:2px}' +
      '.body{padding:36px 40px}.bill-row{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-bottom:28px}' +
      '.bs h4{font-size:10px;text-transform:uppercase;color:#6b7280;font-weight:600;margin-bottom:8px}.bs p{font-size:13px;line-height:1.7;color:#374151}' +
      '.badge{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;text-transform:uppercase;margin-top:6px;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.bpending{background:#fef9c3 !important;color:#854d0e !important}.bpaid{background:#dcfce7 !important;color:#166534 !important}.boverdue{background:#fee2e2 !important;color:#991b1b !important}.bdraft{background:#f3f4f6 !important;color:#374151 !important}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:28px}thead tr{background:#f97316 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      'th{padding:10px 14px;text-align:left;font-size:11px;text-transform:uppercase;color:#fff !important;font-weight:600}' +
      'td{padding:10px 14px;font-size:13px;color:#374151;border-bottom:1px solid #f3f4f6}tr:nth-child(even) td{background:#f9fafb !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.tw{display:flex;justify-content:flex-end;margin-bottom:28px}.totals{width:300px;background:#f9fafb !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;border-radius:8px;padding:16px 20px}' +
      '.tot-row{display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#6b7280}.tot-row span:last-child{color:#1f2937}' +
      '.tot-discount span:last-child{color:#16a34a !important}.tot-final{display:flex;justify-content:space-between;padding:10px 0 0;margin-top:6px;border-top:2px solid #f97316 !important;font-size:16px;font-weight:700;color:#f97316 !important}' +
      '.notes-row{display:grid;grid-template-columns:1fr 1fr;gap:30px;padding:20px 0;border-top:1px solid #e5e7eb;margin-bottom:20px}' +
      '.notes-row h5{font-size:11px;text-transform:uppercase;color:#6b7280;font-weight:600;margin-bottom:4px}.notes-row p{font-size:12px;color:#6b7280;line-height:1.6}' +
      '.frow{display:flex;justify-content:space-between;align-items:flex-end;border-top:1px solid #e5e7eb;padding-top:16px}.frow p{font-size:11px;color:#9ca3af}' +
      '.sig{text-align:right}.sline{border-top:1px solid #d1d5db;width:160px;margin-bottom:4px}.sig p{font-size:11px;color:#6b7280}.coname{font-size:13px;font-weight:600;color:#f97316 !important;margin-top:2px}' +
      '@media print{body{padding:10px;background:#fff}.page{box-shadow:none}*{-webkit-print-color-adjust:exact !important;print-color-adjust:exact !important}}' +
      '</style></head><body>' +
      '<div class="page"><div class="hbar"><div><div class="co">Adyapan Pvt Ltd</div><div class="sub">Billing Management System</div></div>' +
      '<div><div class="itype">' + inv.type.replace(/_/g, ' ') + '</div><div class="inum">' + inv.invoiceNumber + '</div></div></div>' +
      '<div class="body"><div class="bill-row"><div class="bs"><h4>Bill To</h4><p><strong>' + inv.customer.name + '</strong></p>' +
      companyRow + addressRow + phoneRow + (inv.customer.email ? '<p>Email: ' + inv.customer.email + '</p>' : '') + gstRow + '<span class="badge b' + inv.status.toLowerCase() + '">' + inv.status + '</span></div>' +
      '<div class="bs" style="text-align:right"><h4>Invoice Details</h4><p>Date: <strong>' + formatDate(inv.createdAt) + '</strong></p>' + dueDateRow + '</div></div>' +
      '<table><thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Rate</th><th>GST%</th><th>GST Amt</th><th style="text-align:right">Total</th></tr></thead><tbody>' + itemsHtml + '</tbody></table>' +
      '<div class="tw"><div class="totals"><div class="tot-row"><span>Subtotal</span><span>' + formatCurrency(inv.subtotal) + '</span></div>' +
      '<div class="tot-row"><span>CGST</span><span>' + formatCurrency(inv.gstAmount/2) + '</span></div>' +
      '<div class="tot-row"><span>SGST</span><span>' + formatCurrency(inv.gstAmount/2) + '</span></div>' +
      discountRow + shippingRow + '<div class="tot-final"><span>Grand Total</span><span>' + formatCurrency(inv.total) + '</span></div></div></div>' +
      notesSection +
      '<div class="frow"><p>Thank you for your business!</p><div class="sig"><div class="sline"></div><p>Authorized Signature</p><p class="coname">Adyapan Pvt Ltd</p></div></div>' +
      '</div></div></body></html>';

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = inv.invoiceNumber + '.html'; link.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    const text = 'Invoice: ' + invoice.invoiceNumber + '\nCustomer: ' + invoice.customer.name + '\nAmount: ' + formatCurrency(invoice.total) + '\nStatus: ' + invoice.status;
    if (navigator.share) { navigator.share({ title: 'Invoice ' + invoice.invoiceNumber, text }); }
    else { navigator.clipboard.writeText(text); }
  };

  const subtotal = invoice.subtotal;
  const cgst     = invoice.gstAmount / 2;
  const sgst     = invoice.gstAmount / 2;

  const statusClass: Record<string, string> = {
    PAID: 'bg-green-100 text-green-800', PENDING: 'bg-yellow-100 text-yellow-800',
    OVERDUE: 'bg-red-100 text-red-800',  DRAFT: 'bg-gray-100 text-gray-800', CANCELLED: 'bg-red-100 text-red-800',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-4xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
          <h2 className="text-lg font-semibold">Invoice Preview</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare}><Share2 size={14} className="mr-2" /> Share</Button>
            <Button variant="outline" size="sm" onClick={handleDownload}><Download size={14} className="mr-2" /> Download</Button>
            <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={handlePrint}><Printer size={14} className="mr-2" /> Print</Button>
            <button onClick={onClose} className="ml-2 p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground"><X size={20} /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <div ref={printRef}>
            <div className="border rounded-lg overflow-hidden bg-white text-gray-900">
              {/* Orange Header Bar */}
              <div className="bg-[#f97316] px-10 py-6 flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-white">Adyapan Pvt Ltd</h1>
                  <p className="text-xs text-orange-100 mt-1">Billing Management System</p>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-white">{invoice.type.replace(/_/g, ' ')}</h2>
                  <p className="text-sm text-orange-100 mt-1">{invoice.invoiceNumber}</p>
                </div>
              </div>

              {/* Body Content */}
              <div className="p-8">
                <div className="grid grid-cols-2 gap-8 mb-8">
                  <div>
                    <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Bill To</h4>
                    <p className="text-sm font-semibold">{invoice.customer.name}</p>
                    {invoice.customer.company && <p className="text-sm text-gray-600">{invoice.customer.company}</p>}
                    {invoice.customer.address  && <p className="text-sm text-gray-600">{invoice.customer.address}{invoice.customer.city ? `, ${invoice.customer.city}` : ''}</p>}
                    {invoice.customer.phone    && <p className="text-sm text-gray-600">Phone: {invoice.customer.phone}</p>}
                    {invoice.customer.email    && <p className="text-sm text-gray-600">Email: {invoice.customer.email}</p>}
                    {invoice.customer.gst      && <p className="text-sm text-gray-600">GSTIN: {invoice.customer.gst}</p>}
                    <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase ${statusClass[invoice.status] ?? 'bg-gray-100 text-gray-800'}`}>
                      {invoice.status.toLowerCase()}
                    </span>
                  </div>
                  <div className="text-right">
                    <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Invoice Details</h4>
                    <p className="text-sm"><span className="text-gray-500">Date: </span>{formatDate(invoice.createdAt)}</p>
                    {invoice.dueDate && <p className="text-sm"><span className="text-gray-500">Due: </span>{formatDate(invoice.dueDate)}</p>}
                  </div>
                </div>
                <table className="w-full mb-8 border-collapse">
                  <thead>
                    <tr className="bg-[#f97316] text-white">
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
                <div className="flex justify-end">
                  <div className="w-72 space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">Subtotal:</span><span>{formatCurrency(subtotal)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">CGST:</span><span>{formatCurrency(cgst)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">SGST:</span><span>{formatCurrency(sgst)}</span></div>
                    {invoice.discount > 0 && <div className="flex justify-between text-green-600"><span>Discount:</span><span>- {formatCurrency(invoice.discount)}</span></div>}
                    {invoice.shipping > 0 && <div className="flex justify-between"><span className="text-gray-500">Shipping:</span><span>{formatCurrency(invoice.shipping)}</span></div>}
                    <div className="flex justify-between font-bold text-base border-t-2 border-[#f97316] pt-2 text-[#f97316]">
                      <span>Grand Total:</span><span>{formatCurrency(invoice.total)}</span>
                    </div>
                  </div>
                </div>
                {(invoice.notes || invoice.terms) && (
                  <div className="mt-10 pt-5 border-t border-gray-200 grid grid-cols-2 gap-6">
                    {invoice.notes && <div><p className="text-xs font-semibold text-gray-500 mb-1">Notes</p><p className="text-xs text-gray-400">{invoice.notes}</p></div>}
                    {invoice.terms && <div><p className="text-xs font-semibold text-gray-500 mb-1">Terms & Conditions</p><p className="text-xs text-gray-400">{invoice.terms}</p></div>}
                  </div>
                )}
                <div className="mt-8 pt-5 border-t border-gray-200 flex justify-between items-end">
                  <p className="text-xs text-gray-400">Thank you for your business!</p>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 mb-8">Authorized Signature</p>
                    <p className="text-sm font-semibold text-[#f97316]">Adyapan Pvt Ltd</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

