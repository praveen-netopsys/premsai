import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check, MapPin, X } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useBookingStore } from '@/store/bookingStore';
import { formatINR } from '@/utils/format';
import type { HolidayPackage } from '@/types';

export function PackageDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { setCheckoutItems } = useBookingStore();

  const [travellers, setTravellers] = useState(2);
  const [startDate, setStartDate] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [tier, setTier] = useState<'STANDARD' | 'DELUXE' | 'LUXURY'>('DELUXE');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [quotePreview, setQuotePreview] = useState<any>(null);
  const [quoting, setQuoting] = useState(false);

  const { data: pkg, isLoading } = useQuery<HolidayPackage>({
    queryKey: ['package', slug],
    queryFn: async () => (await api.get(`/packages/${slug}`)).data.data,
  });

  const handlePreviewQuote = async () => {
    if (!pkg) return;
    setQuoting(true);
    try {
      const res = await api.post('/packages/quote-preview', {
        packageId: pkg.id,
        travellers,
        startDate,
        accommodationTier: tier,
        selectedComponentIds: selectedAddons,
      });
      setQuotePreview(res.data.data);
      toast.success('Quotation preview updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setQuoting(false);
    }
  };

  const handleBookPackage = () => {
    if (!pkg) return;
    const total = quotePreview?.subtotal || Number(pkg.startingPrice) * travellers;
    setCheckoutItems([
      {
        itemType: 'PACKAGE',
        title: pkg.name,
        subtitle: `${pkg.durationDays}D/${pkg.durationNights}N • ${tier} Tier`,
        imageUrl: pkg.coverImageUrl,
        packageId: pkg.id,
        checkInDate: startDate,
        quantity: 1,
        adults: travellers,
        children: 0,
        estimatedTotal: total,
        metadata: { accommodationTier: tier, selectedComponentIds: selectedAddons },
      },
    ]);
    navigate('/checkout');
  };

  if (isLoading) return <div className="max-w-7xl mx-auto px-4 py-16 text-center">Loading package...</div>;
  if (!pkg) return <div className="max-w-7xl mx-auto px-4 py-16 text-center">Package not found.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="relative h-80 rounded-3xl overflow-hidden mb-10">
        <img src={pkg.coverImageUrl} alt={pkg.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-navy-900/30 to-transparent" />
        <div className="absolute bottom-8 left-8 right-8 text-white">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-300">
            <MapPin className="h-3.5 w-3.5" /> {pkg.destination?.name} • {pkg.durationDays} Days / {pkg.durationNights} Nights
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">{pkg.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Itinerary */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-sand-200">
            <h2 className="font-display text-2xl font-bold text-navy-800 mb-6">Day-by-Day Itinerary</h2>
            <div className="space-y-6">
              {pkg.itineraries?.map((day) => (
                <div key={day.id} className="flex gap-4">
                  <div className="h-9 w-9 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    D{day.dayNumber}
                  </div>
                  <div className="flex-1 pb-5 border-b border-sand-100 last:border-0">
                    <h3 className="font-semibold text-navy-800">{day.title}</h3>
                    <p className="text-sm text-ink-light mt-1">{day.description}</p>
                    <div className="flex gap-4 mt-2 text-xs text-teal-700 font-medium">
                      {day.meals && <span>Meals: {day.meals}</span>}
                      {day.stayInfo && <span>Stay: {day.stayInfo}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Inclusions & Exclusions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200">
              <h3 className="font-semibold text-navy-800 mb-3">Inclusions</h3>
              <ul className="space-y-2 text-sm text-ink-light">
                {(pkg.inclusions || []).map((inc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200">
              <h3 className="font-semibold text-navy-800 mb-3">Exclusions</h3>
              <ul className="space-y-2 text-sm text-ink-light">
                {(pkg.exclusions || []).map((exc, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <X className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Customizer & Quotation Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl p-6 shadow-elevated border border-sand-200 space-y-5">
            <div>
              <span className="text-xs text-ink-muted">Starting from</span>
              <p className="text-2xl font-bold text-navy-800">
                {formatINR(pkg.startingPrice)} <span className="text-xs font-normal text-ink-muted">/ person</span>
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Travel Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-sand-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">Travellers</label>
                  <select
                    value={travellers}
                    onChange={(e) => setTravellers(Number(e.target.value))}
                    className="w-full border border-sand-300 rounded-xl px-3 py-2 text-sm"
                  >
                    {[1, 2, 3, 4, 6, 8].map((n) => (
                      <option key={n} value={n}>{n} Travellers</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">Stay Tier</label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as any)}
                    className="w-full border border-sand-300 rounded-xl px-3 py-2 text-sm"
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="DELUXE">Deluxe (+25%)</option>
                    <option value="LUXURY">Luxury (+65%)</option>
                  </select>
                </div>
              </div>

              {pkg.components && pkg.components.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-2">Optional Upgrades</label>
                  <div className="space-y-2">
                    {pkg.components.map((c) => (
                      <label key={c.id} className="flex items-center justify-between text-xs bg-sand-100 p-2.5 rounded-xl cursor-pointer">
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedAddons.includes(c.id)}
                            onChange={(e) =>
                              setSelectedAddons((prev) =>
                                e.target.checked ? [...prev, c.id] : prev.filter((id) => id !== c.id)
                              )
                            }
                          />
                          {c.title}
                        </span>
                        <span className="font-semibold text-navy-800">+{formatINR(c.unitPrice)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handlePreviewQuote}
              disabled={quoting}
              className="w-full py-2.5 rounded-xl border border-teal-600 text-teal-700 font-semibold text-sm hover:bg-teal-50 transition"
            >
              {quoting ? 'Calculating...' : 'Generate Quotation Preview'}
            </button>

            {quotePreview && (
              <div className="bg-sand-100 rounded-xl p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Base Package ({travellers}x)</span>
                  <span className="font-semibold">{formatINR(quotePreview.baseSubtotal)}</span>
                </div>
                {quotePreview.addonsTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Upgrades</span>
                    <span className="font-semibold">{formatINR(quotePreview.addonsTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST ({quotePreview.taxRatePercent}%)</span>
                  <span className="font-semibold">{formatINR(quotePreview.taxAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-sand-300 text-sm font-bold text-navy-800">
                  <span>Total Quotation</span>
                  <span>{formatINR(quotePreview.totalAmount)}</span>
                </div>
              </div>
            )}

            <button
              onClick={handleBookPackage}
              className="w-full py-3.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white font-semibold text-sm transition"
            >
              Proceed to Book Package
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
