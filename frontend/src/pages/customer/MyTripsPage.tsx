import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Download, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate, formatINR } from '@/utils/format';
import type { Booking } from '@/types';

export function MyTripsPage() {
  const queryClient = useQueryClient();

  const { data: bookings } = useQuery<Booking[]>({
    queryKey: ['my-trips'],
    queryFn: async () => (await api.get('/bookings/my-trips')).data.data,
  });

  const { data: enquiries } = useQuery({
    queryKey: ['my-enquiries'],
    queryFn: async () => (await api.get('/enquiries/my')).data.data,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/bookings/${id}/status`, { status: 'CANCELLED', reason: 'Cancelled by customer' }),
    onSuccess: () => {
      toast.success('Booking cancelled');
      queryClient.invalidateQueries({ queryKey: ['my-trips'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleDownloadInvoice = (b: Booking) => {
    const content = [
      `SEAESTA STAYS AND HOLIDAYS LLP — TAX INVOICE`,
      `Booking Code: ${b.bookingCode}`,
      `Guest: ${b.guestName} (${b.guestEmail})`,
      `Status: ${b.status} | Payment: ${b.paymentStatus}`,
      `Items:`,
      ...b.items.map((i) => ` - ${i.title} x${i.quantity}: ${formatINR(i.totalPrice)}`),
      `Subtotal: ${formatINR(b.subtotal)}`,
      `Taxes: ${formatINR(b.taxAmount)}`,
      `Total Paid/Payable: ${formatINR(b.totalAmount)}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b.bookingCode}-invoice.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">Traveler Dashboard</p>
        <h1 className="font-display text-3xl font-bold text-navy-800 mt-1">My Trips & Reservations</h1>
      </div>

      {bookings && !bookings.length ? (
        <EmptyState
          title="No trips booked yet"
          description="Discover our Andhra Pradesh stays and curated holiday packages to plan your next getaway."
          action={
            <Link to="/stays" className="px-5 py-2.5 rounded-xl bg-navy-700 text-white text-sm font-semibold">
              Explore Stays
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {(bookings || []).map((b) => (
            <div key={b.id} className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-sand-100">
                <div>
                  <span className="text-xs font-mono font-bold text-teal-700">{b.bookingCode}</span>
                  <p className="text-xs text-ink-muted mt-0.5">Booked on {formatDate(b.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={b.status} />
                  <StatusBadge status={b.paymentStatus} />
                </div>
              </div>

              <div className="py-4 space-y-3">
                {b.items.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-600">
                        {item.itemType}
                      </span>
                      <h3 className="font-semibold text-navy-800">{item.title}</h3>
                      {item.checkInDate && (
                        <p className="text-xs text-ink-light flex items-center gap-1 mt-0.5">
                          <Calendar className="h-3.5 w-3.5 text-teal-600" />
                          {formatDate(item.checkInDate)} {item.checkOutDate ? `→ ${formatDate(item.checkOutDate)}` : ''}
                        </p>
                      )}
                    </div>
                    <p className="font-semibold text-navy-800">{formatINR(item.totalPrice)}</p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-sand-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-ink-muted">Total Amount: </span>
                  <span className="text-lg font-bold text-navy-800">{formatINR(b.totalAmount)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleDownloadInvoice(b)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sand-300 text-xs font-semibold text-navy-700 hover:bg-sand-100"
                  >
                    <Download className="h-3.5 w-3.5" /> Invoice
                  </button>
                  {b.status !== 'CANCELLED' && b.status !== 'COMPLETED' && (
                    <button
                      onClick={() => cancelMutation.mutate(b.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel Trip
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Custom & Event Enquiries Tracking */}
      {enquiries?.length > 0 && (
        <div className="mt-14 space-y-4">
          <h2 className="font-display text-2xl font-bold text-navy-800">My Custom & Event Enquiries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enquiries.map((e: any) => (
              <div key={e.id} className="bg-white rounded-2xl p-5 shadow-soft border border-sand-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-teal-700">{e.enquiryCode}</span>
                  <StatusBadge status={e.status} />
                </div>
                <p className="font-semibold text-sm text-navy-800">
                  {e.serviceCategory} {e.destination ? `• ${e.destination}` : ''}
                </p>
                <p className="text-xs text-ink-light line-clamp-2">{e.requirements}</p>
                {e.quotedAmount && (
                  <p className="text-xs font-bold text-teal-700">
                    Quotation: {formatINR(e.quotedAmount)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
