import { X, Printer, Download, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Invoice } from '../InvoicesPage';

interface InvoiceViewModalProps {
  invoice: Invoice;
  onClose: () => void;
}

export default function InvoiceViewModal({ invoice, onClose }: InvoiceViewModalProps) {

  const getInvoiceHTML = () => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${invoice.number}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #1f2937; }
          .invoice-container { max-width: 800px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; border-bottom: 3px solid #1e40af; padding-bottom: 20px; }
          .header-left { }
          .header-right { text-align: right; }
          .company-name { font-size: 24px; font-weight: bold; color: #1e40af; }
          .company-details { font-size: 12px; color: #6b7280; margin-top: 5px; line-height: 1.6; }
          .invoice-title { font-size: 28px; font-weight: bold; color: #1e40af; }
          .invoice-number { font-size: 14px; color: #6b7280; margin-top: 4px; }
          .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-top: 8px; }
          .status-paid { background: #dcfce7; color: #166534; }
          .status-pending { background: #fef9c3; color: #854d0e; }
          .status-overdue { background: #fee2e2; color: #991b1b; }
          .status-draft { background: #f3f4f6; color: #374151; }
          .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
          .detail-section { }
          .detail-section.right { text-align: right; }
          .detail-label { font-size: 12px; text-transform: uppercase; color: #6b7280; margin-bottom: 8px; font-weight: 600; }
          .detail-section p { font-size: 14px; line-height: 1.6; }
          .detail-section .name { font-weight: 600; }
          .text-gray { color: #6b7280; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          .items-table th { background-color: #1e40af; color: white; padding: 10px 12px; text-align: left; font-size: 12px; text-transform: uppercase; font-weight: 600; }
          .items-table th.center { text-align: center; }
          .items-table th.right { text-align: right; }
          .items-table td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
          .items-table td.center { text-align: center; }
          .items-table td.right { text-align: right; }
          .items-table td.bold { font-weight: 600; }
          .items-table tr:nth-child(even) { background-color: #f9fafb; }
          .totals { display: flex; justify-content: flex-end; }
          .totals-table { width: 280px; }
          .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; }
          .totals-row .label { color: #6b7280; }
          .totals-grand { display: flex; justify-content: space-between; padding: 10px 0; font-size: 16px; font-weight: bold; border-top: 2px solid #1e40af; margin-top: 8px; color: #1e40af; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: flex-end; }
          .footer-left p { font-size: 11px; color: #6b7280; line-height: 1.6; }
          .footer-right { text-align: right; }
          .footer-right .sig { font-size: 12px; color: #6b7280; margin-bottom: 30px; }
          .footer-right .company { font-size: 14px; font-weight: 600; color: #1e40af; }
          @media print { body { padding: 0; } .invoice-container { border: none; padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="invoice-container">
          <div class="header">
            <div class="header-left">
              <div class="company-name">Adyapan Edutech Pvt Ltd</div>
              <div class="company-details">
                Sattva Magnus, Sabza Colony, Toli Chowki, Hyderabad, Telangana 500008<br/>
                GSTIN: 36ABCDE1234F1Z5<br/>
                Phone: +91 8179124566 | Email: support@adyapan.com
              </div>
            </div>
            <div class="header-right">
              <div class="invoice-title">${invoice.type.toUpperCase()}</div>
              <div class="invoice-number">${invoice.number}</div>
              <span class="status-badge status-${invoice.status}">${invoice.status}</span>
            </div>
          </div>

          <div class="details-grid">
            <div class="detail-section">
              <div class="detail-label">Bill To</div>
              <p class="name">${invoice.customer}</p>
              <p>${invoice.customerAddress || ''}</p>
              <p>GSTIN: ${invoice.customerGst || ''}</p>
              <p>Phone: ${invoice.customerPhone || ''}</p>
            </div>
            <div class="detail-section right">
              <div class="detail-label">Invoice Details</div>
              <p><span class="text-gray">Date:</span> ${formatDate(invoice.date)}</p>
              <p><span class="text-gray">Due Date:</span> ${formatDate(invoice.dueDate)}</p>
              <p><span class="text-gray">Place of Supply:</span> Telangana (36)</p>
            </div>
          </div>

          <table class="items-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Item</th>
                <th class="center">Qty</th>
                <th class="right">Rate</th>
                <th class="center">GST %</th>
                <th class="right">GST Amt</th>
                <th class="right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsWithCalc.map((item, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td class="bold">${item.name}</td>
                  <td class="center">${item.qty}</td>
                  <td class="right">${formatCurrency(item.price)}</td>
                  <td class="center">${item.gstPercent}%</td>
                  <td class="right">${formatCurrency(item.gstAmount)}</td>
                  <td class="right bold">${formatCurrency(item.total)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="totals-table">
              <div class="totals-row">
                <span class="label">Subtotal:</span>
                <span>${formatCurrency(subtotal)}</span>
              </div>
              <div class="totals-row">
                <span class="label">CGST (9%):</span>
                <span>${formatCurrency(cgst)}</span>
              </div>
              <div class="totals-row">
                <span class="label">SGST (9%):</span>
                <span>${formatCurrency(sgst)}</span>
              </div>
              <div class="totals-grand">
                <span>Grand Total:</span>
                <span>${formatCurrency(grandTotal)}</span>
              </div>
            </div>
          </div>

          <div class="footer">
            <div class="footer-left">
              <p>Terms & Conditions:</p>
              <p>Payment is due within 30 days of invoice date.</p>
              <p>Thank you for your business!</p>
            </div>
            <div class="footer-right">
              <p class="sig">Authorized Signature</p>
              <p class="company">Adyapan Edutech Pvt Ltd</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handlePrint = () => {
    const html = getInvoiceHTML();
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 300);
  };

  const handleDownload = () => {
    const html = getInvoiceHTML();
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    // For download, trigger print as "Save as PDF"
    setTimeout(() => {
      printWindow.print();
    }, 300);
  };

  const handleShare = () => {
    const text = `Invoice: ${invoice.number}\nCustomer: ${invoice.customer}\nAmount: ${formatCurrency(invoice.total)}\nDate: ${formatDate(invoice.date)}\nStatus: ${invoice.status}`;

    if (navigator.share) {
      navigator.share({ title: `Invoice ${invoice.number}`, text });
    } else {
      navigator.clipboard.writeText(text);
      alert('Invoice details copied to clipboard!');
    }
  };

  // Calculate item-level details
  const itemsWithCalc = invoice.items.map((item) => {
    const amount = item.qty * item.price;
    const gstAmount = (amount * item.gstPercent) / 100;
    return { ...item, amount, gstAmount, total: amount + gstAmount };
  });

  const subtotal = itemsWithCalc.reduce((sum, item) => sum + item.amount, 0);
  const totalGst = itemsWithCalc.reduce((sum, item) => sum + item.gstAmount, 0);
  const cgst = totalGst / 2;
  const sgst = totalGst / 2;
  const grandTotal = subtotal + totalGst;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-4xl rounded-lg bg-background shadow-xl max-h-[95vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Invoice Preview</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 size={14} className="mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download size={14} className="mr-2" />
              Download
            </Button>
            <Button size="sm" className="bg-adyapan hover:bg-adyapan-600" onClick={handlePrint}>
              <Printer size={14} className="mr-2" />
              Print
            </Button>
            <button onClick={onClose} className="ml-2 p-1 hover:bg-muted rounded">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div>
            <div className="invoice-container border rounded-lg p-8 bg-white text-gray-900">
              {/* Header */}
              <div className="flex justify-between items-start mb-8 pb-5 border-b-[3px] border-[#1e40af]">
                <div>
                  <h1 className="text-2xl font-bold text-[#1e40af]">Adyapan Edutech Pvt Ltd</h1>
                  <p className="text-xs text-gray-500 mt-1">Sattva Magnus, Sabza Colony, Toli Chowki, Hyderabad, Telangana 500008</p>
                  <p className="text-xs text-gray-500">GSTIN: 36ABCDE1234F1Z5</p>
                  <p className="text-xs text-gray-500">Phone: +91 8179124566 | Email: support@adyapan.com</p>
                </div>
                <div className="text-right">
                  <h2 className="text-2xl font-bold text-[#1e40af]">{invoice.type.toUpperCase()}</h2>
                  <p className="text-sm text-gray-500 mt-1">{invoice.number}</p>
                  <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase
                    ${invoice.status === 'paid' ? 'bg-green-100 text-green-800' : ''}
                    ${invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                    ${invoice.status === 'overdue' ? 'bg-red-100 text-red-800' : ''}
                    ${invoice.status === 'draft' ? 'bg-gray-100 text-gray-800' : ''}
                  `}>
                    {invoice.status}
                  </span>
                </div>
              </div>

              {/* Bill To & Details */}
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Bill To</h4>
                  <p className="text-sm font-semibold">{invoice.customer}</p>
                  <p className="text-sm text-gray-600">{invoice.customerAddress}</p>
                  <p className="text-sm text-gray-600">GSTIN: {invoice.customerGst}</p>
                  <p className="text-sm text-gray-600">Phone: {invoice.customerPhone}</p>
                </div>
                <div className="text-right">
                  <h4 className="text-xs uppercase text-gray-500 font-semibold mb-2">Invoice Details</h4>
                  <p className="text-sm"><span className="text-gray-500">Date:</span> {formatDate(invoice.date)}</p>
                  <p className="text-sm"><span className="text-gray-500">Due Date:</span> {formatDate(invoice.dueDate)}</p>
                  <p className="text-sm"><span className="text-gray-500">Place of Supply:</span> Telangana (36)</p>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full mb-8 border-collapse">
                <thead>
                  <tr className="bg-[#1e40af] text-white">
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase">#</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase">Item</th>
                    <th className="px-3 py-2 text-center text-xs font-semibold uppercase">Qty</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase">Rate</th>
                    <th className="px-3 py-2 text-center text-xs font-semibold uppercase">GST %</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase">GST Amt</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {itemsWithCalc.map((item, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-3 py-2 text-sm border-b border-gray-200">{idx + 1}</td>
                      <td className="px-3 py-2 text-sm font-medium border-b border-gray-200">{item.name}</td>
                      <td className="px-3 py-2 text-sm text-center border-b border-gray-200">{item.qty}</td>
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
                <div className="w-72">
                  <div className="flex justify-between py-1 text-sm">
                    <span className="text-gray-500">Subtotal:</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-sm">
                    <span className="text-gray-500">CGST (9%):</span>
                    <span>{formatCurrency(cgst)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-sm">
                    <span className="text-gray-500">SGST (9%):</span>
                    <span>{formatCurrency(sgst)}</span>
                  </div>
                  <div className="flex justify-between py-2 text-base font-bold border-t-2 border-[#1e40af] mt-2 text-[#1e40af]">
                    <span>Grand Total:</span>
                    <span>{formatCurrency(grandTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-10 pt-5 border-t border-gray-200 flex justify-between items-end">
                <div>
                  <p className="text-xs text-gray-500">Terms & Conditions:</p>
                  <p className="text-xs text-gray-400">Payment is due within 30 days of invoice date.</p>
                  <p className="text-xs text-gray-400 mt-1">Thank you for your business!</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 mb-8">Authorized Signature</p>
                  <p className="text-sm font-semibold text-[#1e40af]">Adyapan Edutech Pvt Ltd</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
