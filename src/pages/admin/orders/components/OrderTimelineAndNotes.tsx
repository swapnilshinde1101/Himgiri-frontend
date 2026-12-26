import React from 'react';
import { Plus } from 'lucide-react';
import Button from '../../../../components/shared/Button';
import HasPermission from '../../../../components/shared/HasPermission';
import type { OrderStatus } from '../../../../types';
import type { AdminOrderDetailDto } from '../../../../services/adminOrderService';

interface OrderTimelineAndNotesProps {
  order: AdminOrderDetailDto;
  noteText: string;
  onNoteTextChange: (value: string) => void;
  onAddNote: (e: React.FormEvent) => void;
  isAddingNote: boolean;
}

const TIMELINE_COLORS: Record<OrderStatus, string> = {
  Pending: 'bg-gray-400 border-gray-200',
  Confirmed: 'bg-blue-500 border-blue-200',
  Packed: 'bg-orange-500 border-orange-200',
  Dispatched: 'bg-purple-500 border-purple-200',
  Delivered: 'bg-green-500 border-green-200',
  StockOut: 'bg-amber-500 border-amber-200',
  Refunded: 'bg-red-500 border-red-200',
};

export default function OrderTimelineAndNotes({
  order,
  noteText,
  onNoteTextChange,
  onAddNote,
  isAddingNote,
}: OrderTimelineAndNotesProps) {
  return (
    <>
      <div className="bg-white rounded-3xl shadow-soft border border-gray-150 p-6 space-y-6">
        <h2 className="text-sm font-black text-gray-900 tracking-widest uppercase pb-3 border-b border-gray-100">
          Order Timeline
        </h2>

        <div className="relative pl-6 border-l-2 border-gray-100 ml-4 space-y-6">
          {order.statusHistories.map((hist, idx) => {
            const colorClass = TIMELINE_COLORS[hist.toStatus as OrderStatus] || 'bg-gray-500';
            return (
              <div key={idx} className="relative">
                <span
                  className={`absolute -left-9 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white ring-4 ring-white ${colorClass}`}
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-gray-900">{hist.toStatus}</span>
                    <span className="text-[10px] text-gray-400 font-bold">
                      {new Date(hist.createdAt).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-500 font-semibold">
                    Action by: <span className="font-bold text-gray-700">{hist.changedBy}</span>
                  </div>
                  {hist.note && (
                    <div className="text-xs text-gray-500 italic mt-1 bg-gray-50/50 px-3 py-1.5 border border-gray-100 rounded-lg max-w-prose">
                      {hist.note}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-soft border border-gray-150 p-6 space-y-4">
        <h2 className="text-sm font-black text-gray-900 tracking-widest uppercase pb-3 border-b border-gray-100">
          Admin Notes
        </h2>

        {order.adminNotes ? (
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {order.adminNotes
              .split('\n')
              .filter(Boolean)
              .map((noteLine, idx) => {
                const match = noteLine.match(/^\[(.*?) - (.*?)\] (.*)$/);
                if (match) {
                  const [, creator, timestamp, content] = match;
                  return (
                    <div
                      key={idx}
                      className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs font-medium space-y-1"
                    >
                      <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        <span>{creator}</span>
                        <span>{timestamp}</span>
                      </div>
                      <p className="text-gray-700 text-xs font-semibold">{content}</p>
                    </div>
                  );
                }
                return (
                  <div
                    key={idx}
                    className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs font-semibold text-gray-700"
                  >
                    {noteLine}
                  </div>
                );
              })}
          </div>
        ) : (
          <p className="text-xs font-bold text-gray-400 italic py-2 pl-1">
            No admin notes added to this order yet.
          </p>
        )}

        <HasPermission
          code="orders:notes"
          fallback={
            <p className="text-xs text-gray-400 italic pt-3 border-t border-gray-100">
              Adding internal fulfillment notes is restricted for your account.
            </p>
          }
        >
          <form onSubmit={onAddNote} className="space-y-3 pt-3 border-t border-gray-100">
            <textarea
              placeholder="Add an internal note..."
              value={noteText}
              onChange={(e) => onNoteTextChange(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-4 focus:ring-himgiri-primary/10 focus:bg-white focus:border-himgiri-primary transition-all min-h-[80px]"
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                icon={Plus}
                isLoading={isAddingNote}
                disabled={!noteText.trim()}
                className="rounded-xl font-bold"
              >
                Add Note
              </Button>
            </div>
          </form>
        </HasPermission>
      </div>
    </>
  );
}
