import toast from 'react-hot-toast';
import { escapeHtml } from '../../../../utils/sanitize';
import type { AdminOrderDetailDto } from '../../../../services/adminOrderService';

export function printPackingSlip(order: AdminOrderDetailDto): void {
  const printWindow = window.open('', '_blank', 'width=850,height=900');
  if (!printWindow) {
    toast.error('Unable to open print preview. Please check popup permissions.');
    return;
  }

  // Prevent the popup window from holding a reference back to the admin opener
  printWindow.opener = null;

  const e = escapeHtml;
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Packing Slip - ${e(order.invoiceNumber)}</title>
        <style>
          * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
          body { padding: 30px; color: #111827; line-height: 1.5; font-size: 13px; }
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #e5e7eb; padding-bottom: 16px; margin-bottom: 24px; }
          .title { font-size: 22px; font-weight: 800; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; }
          .subtitle { font-size: 12px; color: #6b7280; font-weight: 500; }
          .badge { display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
          .badge-home { background: #fff7ed; color: #c2410c; border: 1px solid #fed7aa; }
          .badge-school { background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
          .card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; }
          .card-title { font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
          th { background: #f3f4f6; text-align: left; padding: 10px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #4b5563; border-bottom: 2px solid #e5e7eb; }
          td { padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 12px; }
          .check-col { width: 40px; text-align: center; }
          .check-box { width: 18px; height: 18px; border: 2px solid #9ca3af; border-radius: 3px; display: inline-block; }
          .signatures { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 24px; margin-top: 40px; border-top: 1px dashed #d1d5db; padding-top: 24px; }
          .sig-line { border-top: 1px solid #111827; margin-top: 36px; padding-top: 6px; font-size: 11px; font-weight: 600; color: #4b5563; text-align: center; }
          @media print {
            body { padding: 0; }
            @page { margin: 1.5cm; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">Warehouse Packing Slip</div>
            <div class="subtitle">Order Fulfillment & Dispatch Manifest</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 16px; font-weight: 800;">${e(order.invoiceNumber)}</div>
            <div class="subtitle">Date: ${e(new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}</div>
            <div style="margin-top: 6px;">
              <span class="badge ${order.isHomeDelivery ? 'badge-home' : 'badge-school'}">
                ${order.isHomeDelivery ? '🏠 Home Delivery' : '🏫 Classroom Handover'}
              </span>
            </div>
          </div>
        </div>

        <div class="grid">
          <div class="card">
            <div class="card-title">Recipient & Delivery Info</div>
            <div style="font-weight: 700; font-size: 14px;">${e(order.customerName)}</div>
            <div>Phone: <strong>${e(order.mobile)}</strong></div>
            <div>Email: ${e(order.email)}</div>
            <div style="margin-top: 6px; color: #374151;">
              ${e(order.addressLine1)}${order.addressLine2 ? ', ' + e(order.addressLine2) : ''}<br/>
              ${e(order.city)} - ${e(order.pincode)}, ${e(order.customerStateName || '')}
            </div>
          </div>

          <div class="card">
            <div class="card-title">Student & Academic Details</div>
            <div>Grade / Class: <strong>${e(order.gradeName || 'N/A')}</strong></div>
            <div>Total Package Items: <strong>${order.items.reduce((acc, it) => acc + it.quantity, 0)} units</strong></div>
            <div>Payment Status: <strong>${e(order.paymentStatus)}</strong></div>
            <div style="margin-top: 6px; font-size: 11px; color: #6b7280;">Order Status: <strong>${e(order.status)}</strong></div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th class="check-col">Packed</th>
              <th>#</th>
              <th>Item Description</th>
              <th>Type</th>
              <th>HSN</th>
              <th style="text-align: right;">Quantity</th>
            </tr>
          </thead>
          <tbody>
            ${order.items
              .map(
                (item, i) => `
              <tr>
                <td class="check-col"><div class="check-box"></div></td>
                <td>${i + 1}</td>
                <td><strong>${e(item.itemName)}</strong></td>
                <td>${item.isKitItem ? 'School Kit' : 'Extra Item'}</td>
                <td>${e(item.hsnCode || '—')}</td>
                <td style="text-align: right; font-weight: 800; font-size: 13px;">${e(item.quantity)}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="signatures">
          <div><div class="sig-line">Picked By (Warehouse)</div></div>
          <div><div class="sig-line">Packed & Verified By</div></div>
          <div><div class="sig-line">Dispatched / Handover Signature</div></div>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
