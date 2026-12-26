import React from 'react';
import { Sparkles, AlertTriangle } from 'lucide-react';
import Button from '../../../../components/shared/Button';
import HasPermission from '../../../../components/shared/HasPermission';
import type { OrderStatus } from '../../../../types';
import type { AdminOrderDetailDto } from '../../../../services/adminOrderService';

interface OrderStatusSidebarProps {
  order: AdminOrderDetailDto;
  isTerminalState: boolean;
  canFulfill: boolean;
  canRefund: boolean;
  allowedTransitions: OrderStatus[];
  selectedStatus: OrderStatus | '';
  onSelectedStatusChange: (status: OrderStatus) => void;
  statusNoteText: string;
  onStatusNoteTextChange: (value: string) => void;
  refundReason: string;
  onRefundReasonChange: (value: string) => void;
  onUpdateStatus: (e: React.FormEvent) => void;
  isUpdatingStatus: boolean;
  onFlagStockOut: () => void;
  isFlaggingStockOut: boolean;
  renderStatusBadge: (status: OrderStatus) => React.ReactNode;
}

export default function OrderStatusSidebar({
  order,
  isTerminalState,
  canFulfill,
  canRefund,
  allowedTransitions,
  selectedStatus,
  onSelectedStatusChange,
  statusNoteText,
  onStatusNoteTextChange,
  refundReason,
  onRefundReasonChange,
  onUpdateStatus,
  isUpdatingStatus,
  onFlagStockOut,
  isFlaggingStockOut,
  renderStatusBadge,
}: OrderStatusSidebarProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl shadow-soft border border-gray-150 p-6 space-y-4">
        <h2 className="text-xs font-black text-gray-900 tracking-widest uppercase">Update Order Status</h2>

        <div className="flex justify-between items-center bg-gray-50 border border-gray-100 rounded-2xl p-4">
          <span className="text-xs font-bold text-gray-500">Current Status</span>
          {renderStatusBadge(order.status)}
        </div>

        {isTerminalState ? (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-4 text-center text-xs font-bold flex items-center justify-center gap-1.5">
            <Sparkles className="h-4 w-4 text-emerald-600" /> Order is complete. No further updates.
          </div>
        ) : !canFulfill && !canRefund ? (
          <div className="bg-amber-50/70 border border-amber-200 text-amber-800 rounded-2xl p-4 text-center text-xs font-bold">
            🔒 Status updates are restricted for your account (requires <code>orders:fulfill</code> or{' '}
            <code>orders:refund</code> permission).
          </div>
        ) : (
          <form onSubmit={onUpdateStatus} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-gray-400 uppercase font-black tracking-widest pl-1">
                New Status
              </label>
              <select
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-himgiri-primary/20 focus:border-himgiri-primary transition-all"
                value={selectedStatus}
                onChange={(e) => onSelectedStatusChange(e.target.value as OrderStatus)}
                required
              >
                <option value="">Select Next Status...</option>
                {allowedTransitions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {selectedStatus === 'Refunded' ? (
              <div className="space-y-1 animate-in slide-in-from-top-1 duration-200">
                <label className="text-[10px] text-gray-400 uppercase font-black tracking-widest pl-1">
                  Refund Reason *
                </label>
                <textarea
                  placeholder="Reason for order refund..."
                  value={refundReason}
                  onChange={(e) => onRefundReasonChange(e.target.value)}
                  className="w-full px-4 py-3 bg-red-50/10 border border-red-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-himgiri-primary/10 focus:bg-white focus:border-himgiri-primary transition-all min-h-[60px]"
                  required
                />
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase font-black tracking-widest pl-1">
                  Status Note (Optional)
                </label>
                <textarea
                  placeholder="Add an optional comment for this status change..."
                  value={statusNoteText}
                  onChange={(e) => onStatusNoteTextChange(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-himgiri-primary/10 focus:bg-white focus:border-himgiri-primary transition-all min-h-[60px]"
                />
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isUpdatingStatus}
              disabled={!selectedStatus}
              className="w-full rounded-xl font-bold"
            >
              Update Status
            </Button>
          </form>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-soft border border-gray-150 p-6 space-y-4">
        <h2 className="text-xs font-black text-gray-900 tracking-widest uppercase">Order Info</h2>

        <div className="text-xs divide-y divide-gray-100 font-bold text-gray-600">
          <div className="flex justify-between py-2.5">
            <span className="text-gray-400">Invoice Number</span>
            <span className="text-gray-900">{order.invoiceNumber}</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-gray-400">Payment Reference</span>
            <span className="text-gray-950 font-black">{order.jodoPaymentId || 'Simulator / Cash'}</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-gray-400">Supply Type</span>
            <span className="text-gray-900">{order.supplyType || '—'}</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-gray-400">Place of Supply</span>
            <span className="text-gray-900">{order.placeOfSupply || '—'}</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-gray-400">Seller GSTIN</span>
            <span className="text-gray-900">
              {!order.sellerGstin ||
              order.sellerGstin.includes('PENDING') ||
              order.sellerGstin.includes('GSTIN_')
                ? 'Pending'
                : order.sellerGstin}
            </span>
          </div>
          {order.customerGstin && (
            <div className="flex justify-between py-2.5">
              <span className="text-gray-400">Customer GSTIN</span>
              <span className="text-gray-900">{order.customerGstin}</span>
            </div>
          )}
        </div>
      </div>

      {(!isTerminalState ||
        order.status === 'Confirmed' ||
        order.status === 'Packed' ||
        order.status === 'Dispatched') && (
        <div className="bg-white rounded-3xl shadow-soft border border-gray-150 p-6 space-y-4">
          <h2 className="text-xs font-black text-gray-900 tracking-widest uppercase">Quick Actions</h2>
          <div className="space-y-2">
            <HasPermission code="orders:fulfill">
              {order.status !== 'StockOut' &&
                order.status !== 'Delivered' &&
                order.status !== 'Refunded' && (
                  <Button
                    variant="warning"
                    size="md"
                    icon={AlertTriangle}
                    isLoading={isFlaggingStockOut}
                    onClick={onFlagStockOut}
                    className="w-full rounded-xl font-bold bg-amber-500 hover:bg-amber-600"
                  >
                    Flag Stock Out
                  </Button>
                )}
            </HasPermission>
          </div>
        </div>
      )}
    </div>
  );
}
