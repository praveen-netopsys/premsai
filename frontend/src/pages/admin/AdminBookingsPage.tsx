import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, CheckCircle, XCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';
import type { Booking } from '@/types';

export function AdminBookingsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<Booking | null>(null);
  const queryClient = useQueryClient();

  const { data: bookings } = useQuery<Booking[]>({
    queryKey: ['admin-bookings', search, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      params.set('limit', '50');
      return (await api.get(`/bookings?${params.toString()}`)).data.data;
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: string; reason?: string }) =>
      api.patch(`/bookings/${id}/status`, { status, reason }),
    onSuccess: () => {
      toast.success('Booking status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      setSelected(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-3.5 py-2 w-full sm:w-80">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking code, guest name or email..."
            className="bg-transparent text-sm w-full focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-navy-800"
        >
          <option value="">All Statuses</option>
          {['PENDING', 'CONFIRMED', 'PARTIALLY_CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Guest</th>
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Booking Status</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {(bookings || []).map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-mono font-bold text-teal-700">{b.bookingCode}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-navy-800">{b.guestName}</p>
                    <p className="text-slate-400">{b.guestEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate">{b.items?.[0]?.title}</td>
                  <td className="px-5 py-3.5 font-bold text-navy-800">{formatINR(b.totalAmount)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.status} /></td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.paymentStatus} /></td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelected(b)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-800"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {b.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => statusMutation.mutate({ id: b.id, status: 'CONFIRMED', reason: 'Approved by Admin' })}
                            className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700"
                            title="Confirm"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => statusMutation.mutate({ id: b.id, status: 'REJECTED', reason: 'Unavailable' })}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                            title="Reject"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-elevated max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-teal-700">{selected.bookingCode}</span>
                <h3 className="text-lg font-bold text-navy-800">{selected.guestName}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="text-xs font-semibold text-slate-500 hover:text-navy-800">
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl">
              <div><strong>Email:</strong> {selected.guestEmail}</div>
              <div><strong>Phone:</strong> {selected.guestPhone}</div>
              <div><strong>Status:</strong> <StatusBadge status={selected.status} /></div>
              <div><strong>Payment:</strong> <StatusBadge status={selected.paymentStatus} /></div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-slate-500">Booking Items</h4>
              {selected.items.map((i) => (
                <div key={i.id} className="p-3 rounded-xl border border-slate-200 flex justify-between text-xs">
                  <div>
                    <p className="font-semibold text-navy-800">{i.title}</p>
                    <p className="text-slate-500">
                      {i.itemType} • Qty {i.quantity} • {i.checkInDate ? formatDate(i.checkInDate) : 'Flexible'}
                    </p>
                  </div>
                  <span className="font-bold text-navy-800">{formatINR(i.totalPrice)}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
              {['CONFIRMED', 'COMPLETED', 'CANCELLED'].map((nextStatus) => (
                <button
                  key={nextStatus}
                  onClick={() => statusMutation.mutate({ id: selected.id, status: nextStatus })}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-navy-700 text-white hover:bg-teal-600 transition"
                >
                  Mark {nextStatus}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
