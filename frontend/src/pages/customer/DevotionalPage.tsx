import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Calendar, CheckCircle2, Info, MapPin, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { formatINR } from '@/utils/format';

export function DevotionalPage() {
  const [selectedTempleId, setSelectedTempleId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [destination, setDestination] = useState('Tirupati — Tirumala');
  const [travelDate, setTravelDate] = useState('');
  const [guestsCount, setGuestsCount] = useState(4);
  const [requirements, setRequirements] = useState('');

  const { data: temples } = useQuery({
    queryKey: ['devotional-temples'],
    queryFn: async () => (await api.get('/devotional/temples')).data.data,
  });

  const { data: packages } = useQuery({
    queryKey: ['devotional-packages', selectedTempleId],
    queryFn: async () => {
      const params = selectedTempleId ? `?templeId=${selectedTempleId}` : '';
      return (await api.get(`/devotional/packages${params}`)).data.data;
    },
  });

  const enquiryMutation = useMutation({
    mutationFn: () =>
      api.post('/enquiries', {
        serviceCategory: 'DEVOTIONAL',
        customerName,
        customerEmail,
        customerPhone,
        destination,
        travelDate: travelDate || undefined,
        guestsCount,
        selectedModules: ['Temple Circuit', 'Satvik Stay', 'Private Cab'],
        requirements: requirements || `Devotional journey enquiry for ${destination}`,
      }),
    onSuccess: (res) => {
      toast.success(`Pilgrimage enquiry ${res.data.data.enquiryCode} submitted!`);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setRequirements('');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div>
      {/* Hero */}
      <section className="relative -mt-20 pt-32 pb-20 bg-navy-900 text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1800&q=80"
          alt="Devotional Journeys"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-gold-300 text-xs font-semibold uppercase tracking-widest mb-4">
            <Sparkles className="h-3.5 w-3.5" /> Devotional & Spiritual Tourism
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold max-w-3xl mx-auto">
            Journeys That Bring You Closer to What Matters.
          </h1>
          <p className="mt-4 text-sand-100/90 max-w-2xl mx-auto text-sm sm:text-base">
            Peaceful temple pilgrimages and family spiritual circuits across Tirupati, Srisailam, Simhachalam, Annavaram, and Vijayawada with comfortable stays and private transport.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Sacred Temple Destinations */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy-800">Sacred Temple Destinations</h2>
              <p className="text-xs text-ink-light mt-1">Select a destination to filter pilgrimage packages</p>
            </div>
            {selectedTempleId && (
              <button
                onClick={() => setSelectedTempleId('')}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Show All Temples
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(temples || []).map((t: any) => (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedTempleId(t.id === selectedTempleId ? '' : t.id);
                  setDestination(t.name);
                }}
                className={`text-left rounded-2xl overflow-hidden border-2 transition-all bg-white ${
                  selectedTempleId === t.id ? 'border-teal-600 shadow-card' : 'border-sand-200 hover:border-sand-400'
                }`}
              >
                <img src={t.coverImageUrl} alt={t.name} loading="lazy" className="h-32 w-full object-cover" />
                <div className="p-3.5">
                  <p className="text-[10px] font-semibold uppercase text-teal-600">{t.deity}</p>
                  <h3 className="font-semibold text-sm text-navy-800 mt-0.5 line-clamp-1">{t.name}</h3>
                  <p className="text-[11px] text-ink-muted mt-1 flex items-center gap-1">
                    <MapPin className="h-3 w-3 shrink-0" /> {t.location}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Curated Pilgrimage Packages */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="font-display text-2xl font-bold text-navy-800">Curated Pilgrimage Packages</h2>
            {(packages || []).map((pkg: any) => (
              <div
                key={pkg.id}
                className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200 flex flex-col sm:flex-row"
              >
                <img
                  src={pkg.coverImageUrl}
                  alt={pkg.title}
                  loading="lazy"
                  className="sm:w-60 h-52 sm:h-auto object-cover shrink-0"
                />
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-600">
                      {pkg.packageType.replace(/_/g, ' ')} • {pkg.durationDays}D / {pkg.durationNights}N
                    </span>
                    <h3 className="font-display text-xl font-bold text-navy-800 mt-1">{pkg.title}</h3>
                    <div className="mt-3 space-y-1 text-xs text-ink-light">
                      {pkg.stayIncluded && <p><strong>Stay:</strong> {pkg.stayIncluded}</p>}
                      {pkg.transportIncluded && <p><strong>Transport:</strong> {pkg.transportIncluded}</p>}
                    </div>
                    {Array.isArray(pkg.highlights) && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {pkg.highlights.map((h: string, i: number) => (
                          <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sand-100 text-[11px] text-navy-800">
                            <CheckCircle2 className="h-3 w-3 text-teal-600" /> {h}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-3 border-t border-sand-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-ink-muted block">Starting from</span>
                      <span className="text-xl font-bold text-navy-800">{formatINR(pkg.startingPrice)}</span>
                      <span className="text-xs text-ink-muted"> / person</span>
                    </div>
                    <button
                      onClick={() => setDestination(pkg.title)}
                      className="px-4 py-2.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold transition"
                    >
                      Enquire for Dates
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="bg-sand-100 border border-sand-300 rounded-2xl p-4 flex items-start gap-3 text-xs text-ink-light">
              <Info className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <p>
                <strong>Transparency Note:</strong> Seaesta arranges comfortable accommodation, airport/rail transfers, and private temple circuit vehicles. Official temple darshan tickets (where applicable) are booked directly by guests through respective temple portals.
              </p>
            </div>
          </div>

          {/* Pilgrimage Enquiry Form */}
          <div className="lg:col-span-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                enquiryMutation.mutate();
              }}
              className="sticky top-24 bg-white rounded-2xl p-6 shadow-elevated border border-sand-200 space-y-4"
            >
              <h3 className="font-display text-xl font-bold text-navy-800">Request Pilgrimage Plan</h3>
              <p className="text-xs text-ink-light">
                Tell us your preferred temple circuit and family size. We will prepare a custom stay + transport quotation.
              </p>
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone / WhatsApp Number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Temple / Circuit"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-ink-muted mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-muted mb-1">Travellers</label>
                  <input
                    type="number"
                    min={1}
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <textarea
                rows={3}
                placeholder="Senior citizen needs, Satvik meals, pickup city..."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={enquiryMutation.isPending}
                className="w-full py-3 rounded-xl bg-navy-700 hover:bg-teal-600 text-white font-semibold text-sm transition"
              >
                {enquiryMutation.isPending ? 'Submitting...' : 'Submit Devotional Enquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
