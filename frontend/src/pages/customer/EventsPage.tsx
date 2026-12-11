import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, MapPin, PartyPopper, Users } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { formatINR } from '@/utils/format';

export function EventsPage() {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [eventType, setEventType] = useState('Destination Wedding');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('Visakhapatnam');
  const [expectedGuests, setExpectedGuests] = useState(120);
  const [budgetRange, setBudgetRange] = useState('₹3L – ₹6L');
  const [requiredServices, setRequiredServices] = useState<string[]>(['Venue', 'Accommodation', 'Catering']);
  const [requirements, setRequirements] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['event-categories'],
    queryFn: async () => (await api.get('/events/categories')).data.data,
  });

  const { data: venues } = useQuery({
    queryKey: ['event-venues'],
    queryFn: async () => (await api.get('/events/venues')).data.data,
  });

  const { data: packages } = useQuery({
    queryKey: ['event-packages'],
    queryFn: async () => (await api.get('/events/packages')).data.data,
  });

  const enquiryMutation = useMutation({
    mutationFn: () =>
      api.post('/events/enquiries', {
        customerName,
        customerEmail,
        customerPhone,
        eventType,
        eventDate: eventDate || undefined,
        location,
        expectedGuests,
        budgetRange,
        requiredServices,
        requirements,
      }),
    onSuccess: (res) => {
      toast.success(`Event enquiry ${res.data.data.enquiryCode} received! Our events team will reach out.`);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setRequirements('');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleService = (srv: string) => {
    setRequiredServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative -mt-20 pt-32 pb-20 bg-navy-900 text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1800&q=80"
          alt="Events and Celebrations"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-gold-300 text-xs font-semibold uppercase tracking-widest mb-4">
            <PartyPopper className="h-3.5 w-3.5" /> Events & Celebrations
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold max-w-3xl mx-auto">
            Make Every Occasion Unforgettable.
          </h1>
          <p className="mt-4 text-sand-100/90 max-w-2xl mx-auto text-sm sm:text-base">
            Beachfront destination weddings, corporate conferences, milestone anniversaries, and private villa gatherings — curated end-to-end by Seaesta.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Event Categories */}
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-800 mb-6">Celebration Categories</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(categories || []).map((cat: any) => (
              <div
                key={cat.id}
                onClick={() => setEventType(cat.name)}
                className="cursor-pointer group relative h-60 rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated transition"
              >
                <img
                  src={cat.coverImageUrl}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/25 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <h3 className="font-display text-xl font-bold">{cat.name}</h3>
                  <p className="text-xs text-sand-100/85 mt-1">{cat.tagline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Venues, Packages & Enquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy-800 mb-5">Featured Event Venues</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {(venues || []).map((v: any) => (
                  <div key={v.id} className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200">
                    <img src={v.coverImageUrl} alt={v.name} loading="lazy" className="h-44 w-full object-cover" />
                    <div className="p-5">
                      <span className="text-[11px] font-semibold uppercase text-teal-600">{v.venueType.replace('_', ' ')}</span>
                      <h3 className="font-display text-lg font-bold text-navy-800 mt-0.5">{v.name}</h3>
                      <p className="text-xs text-ink-muted flex items-center gap-1 mt-1">
                        <MapPin className="h-3.5 w-3.5 text-teal-600" /> {v.location}
                      </p>
                      <p className="text-xs text-ink-light mt-2">{v.description}</p>
                      <div className="mt-3 flex items-center justify-between text-xs pt-3 border-t border-sand-100">
                        <span className="flex items-center gap-1 text-navy-700 font-medium">
                          <Users className="h-3.5 w-3.5 text-teal-600" /> {v.capacityMin}–{v.capacityMax} Guests
                        </span>
                        {v.startingPrice && (
                          <span className="font-bold text-navy-800">From {formatINR(v.startingPrice)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-navy-800 mb-5">Curated Event Packages</h2>
              <div className="space-y-4">
                {(packages || []).map((pkg: any) => (
                  <div key={pkg.id} className="bg-white rounded-2xl p-5 shadow-soft border border-sand-200 flex flex-col sm:flex-row gap-5">
                    <img src={pkg.coverImageUrl} alt={pkg.title} loading="lazy" className="sm:w-48 h-40 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-semibold uppercase text-teal-600">{pkg.category?.name}</span>
                        <h3 className="font-display text-lg font-bold text-navy-800">{pkg.title}</h3>
                        <p className="text-xs text-ink-light mt-1">{pkg.description}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {pkg.stayIncluded && (
                            <span className="inline-flex items-center gap-1 text-[11px] bg-teal-50 text-teal-700 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3 w-3" /> Guest Stays Included
                            </span>
                          )}
                          {pkg.transportIncluded && (
                            <span className="inline-flex items-center gap-1 text-[11px] bg-teal-50 text-teal-700 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="h-3 w-3" /> Transfers Included
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-base font-bold text-navy-800">
                          Starting {formatINR(pkg.startingPrice)} ({pkg.guestCapacity} guests)
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Event Enquiry Form */}
          <div className="lg:col-span-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                enquiryMutation.mutate();
              }}
              className="sticky top-24 bg-white rounded-2xl p-6 shadow-elevated border border-sand-200 space-y-4"
            >
              <h3 className="font-display text-xl font-bold text-navy-800">Plan Your Event</h3>
              <p className="text-xs text-ink-light">Share your occasion details and receive a tailored venue, stay & hospitality proposal.</p>

              <input
                type="text"
                required
                placeholder="Your Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-ink-muted mb-1">Event Type</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs"
                  >
                    <option>Destination Wedding</option>
                    <option>Corporate Event / Conference</option>
                    <option>Birthday / Anniversary</option>
                    <option>Family Gathering</option>
                    <option>Cultural / Private Party</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-ink-muted mb-1">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Preferred Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="border border-sand-300 rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  min={10}
                  placeholder="Guests"
                  value={expectedGuests}
                  onChange={(e) => setExpectedGuests(Number(e.target.value))}
                  className="border border-sand-300 rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1">Budget Range</label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs"
                >
                  <option>Under ₹1.5L</option>
                  <option>₹1.5L – ₹3L</option>
                  <option>₹3L – ₹6L</option>
                  <option>₹6L – ₹15L</option>
                  <option>₹15L+</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-ink-muted mb-1.5">Required Services</label>
                <div className="flex flex-wrap gap-1.5">
                  {['Venue', 'Decoration', 'Catering', 'Accommodation', 'Transport', 'Photography'].map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => toggleService(s)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                        requiredServices.includes(s)
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-sand-100 text-ink-light border-sand-300'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                placeholder="Tell us about your celebration vision..."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
              />

              <button
                type="submit"
                disabled={enquiryMutation.isPending}
                className="w-full py-3 rounded-xl bg-navy-700 hover:bg-teal-600 text-white font-semibold text-sm transition"
              >
                {enquiryMutation.isPending ? 'Submitting...' : 'Request Event Proposal'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
