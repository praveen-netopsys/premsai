import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { useBookingStore } from '@/store/bookingStore';
import { formatINR } from '@/utils/format';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { checkoutItems, clearCheckout } = useBookingStore();

  const [guestName, setGuestName] = useState(user?.fullName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [quotation, setQuotation] = useState<any>(null);
  const [paymentChannel, setPaymentChannel] = useState<'SEAESTA_GATEWAY' | 'UPI' | 'DIRECT_PARTNER'>('SEAESTA_GATEWAY');
  const [paymentRef, setPaymentRef] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const generateQuote = async (discountCode?: string) => {
    if (!checkoutItems.length) return;
    try {
      const res = await api.post('/bookings/quotations', {
        items: checkoutItems.map((i) => ({
          itemType: i.itemType,
          roomTypeId: i.roomTypeId,
          packageId: i.packageId,
          transportId: i.transportId,
          experienceId: i.experienceId,
          checkInDate: i.checkInDate,
          checkOutDate: i.checkOutDate,
          quantity: i.quantity,
          adults: i.adults,
          children: i.children,
          mealPlanCode: i.mealPlanCode,
          metadata: i.metadata,
        })),
        discountCode,
      });
      setQuotation(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    generateQuote();
  }, [checkoutItems]);

  if (!checkoutItems.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-navy-800">Your Trip Cart is Empty</h1>
        <p className="text-sm text-ink-light mt-2">Explore our curated stays or holiday packages to begin.</p>
        <Link
          to="/stays"
          className="inline-block mt-6 px-6 py-3 rounded-xl bg-navy-700 text-white text-sm font-semibold"
        >
          Browse Stays
        </Link>
      </div>
    );
  }

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to complete your reservation');
      navigate('/login?redirect=/checkout');
      return;
    }

    setSubmitting(true);
    try {
      const bookingRes = await api.post('/bookings', {
        quotationId: quotation?.id,
        items: checkoutItems.map((i) => ({
          itemType: i.itemType,
          roomTypeId: i.roomTypeId,
          packageId: i.packageId,
          transportId: i.transportId,
          experienceId: i.experienceId,
          checkInDate: i.checkInDate,
          checkOutDate: i.checkOutDate,
          quantity: i.quantity,
          adults: i.adults,
          children: i.children,
          mealPlanCode: i.mealPlanCode,
          metadata: i.metadata,
        })),
        guestName,
        guestEmail,
        guestPhone,
        specialRequests,
        paymentChannel,
      });

      const booking = bookingRes.data.data;

      await api.post('/payments', {
        bookingId: booking.id,
        amount: Number(booking.totalAmount),
        channel: paymentChannel,
        gatewayRef:
          paymentChannel === 'SEAESTA_GATEWAY'
            ? `SIM_TXN_${Date.now()}`
            : paymentRef || `REF_${Date.now()}`,
        idempotencyKey: `idem_${booking.id}`,
      });

      clearCheckout();
      toast.success(`Booking ${booking.bookingCode} confirmed!`);
      navigate('/my-trips');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">Secure Checkout</p>
        <h1 className="font-display text-3xl font-bold text-navy-800 mt-1">Complete Your Reservation</h1>
      </div>

      <form onSubmit={handleConfirmBooking} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Guest Details */}
          <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200 space-y-4">
            <h2 className="font-display text-xl font-bold text-navy-800">Primary Guest Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Special Requests (Optional)</label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Early check-in, airport pickup timing, dietary preferences..."
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200 space-y-4">
            <h2 className="font-display text-xl font-bold text-navy-800 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-teal-600" /> Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'SEAESTA_GATEWAY', label: 'Instant Online Pay', desc: 'Card / Netbanking' },
                { id: 'UPI', label: 'UPI / QR Transfer', desc: 'Pending Verification' },
                { id: 'DIRECT_PARTNER', label: 'Direct Partner Pay', desc: 'Submit UTR Reference' },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPaymentChannel(m.id as any)}
                  className={`p-4 rounded-xl border-2 text-left transition ${
                    paymentChannel === m.id
                      ? 'border-teal-600 bg-teal-50/50'
                      : 'border-sand-200 hover:border-sand-400'
                  }`}
                >
                  <p className="font-semibold text-sm text-navy-800">{m.label}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{m.desc}</p>
                </button>
              ))}
            </div>

            {paymentChannel !== 'SEAESTA_GATEWAY' && (
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">
                  Transaction / UTR Reference Number
                </label>
                <input
                  type="text"
                  required
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="Enter UPI / Bank UTR reference"
                  className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
            )}
          </div>
        </div>

        {/* Quotation Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl p-6 shadow-elevated border border-sand-200 space-y-5">
            <h3 className="font-display text-xl font-bold text-navy-800">Trip Summary</h3>
            <div className="space-y-3">
              {checkoutItems.map((item, idx) => (
                <div key={idx} className="flex gap-3 pb-3 border-b border-sand-100">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} className="h-14 w-14 rounded-xl object-cover shrink-0" />
                  )}
                  <div className="text-xs">
                    <p className="font-semibold text-navy-800">{item.title}</p>
                    <p className="text-ink-muted">{item.subtitle}</p>
                    <p className="text-teal-700 font-semibold mt-1">{formatINR(item.estimatedTotal)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code (try SEAESTA10)"
                className="flex-1 border border-sand-300 rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => generateQuote(promoCode)}
                className="px-3 py-2 rounded-xl bg-sand-200 text-navy-800 text-xs font-semibold hover:bg-sand-300"
              >
                Apply
              </button>
            </div>

            <div className="bg-sand-100 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-light">Subtotal</span>
                <span className="font-semibold">{formatINR(quotation?.subtotal ?? checkoutItems[0].estimatedTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-light">Taxes & GST</span>
                <span className="font-semibold">{formatINR(quotation?.taxAmount ?? 0)}</span>
              </div>
              {Number(quotation?.discountAmount || 0) > 0 && (
                <div className="flex justify-between text-teal-700">
                  <span>Promo Discount</span>
                  <span>-{formatINR(quotation.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-sand-300 text-base font-bold text-navy-800">
                <span>Total Payable</span>
                <span>{formatINR(quotation?.totalAmount ?? checkoutItems[0].estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-soft"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Processing Reservation...' : 'Confirm & Pay'}
            </button>

            <div className="flex items-center gap-2 text-[11px] text-ink-muted justify-center">
              <ShieldCheck className="h-4 w-4 text-teal-600" />
              <span>Protected by Seaesta Verified Booking Guarantee</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
