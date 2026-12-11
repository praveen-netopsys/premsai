import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  BedDouble,
  Star,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Headphones,
  CheckCircle2,
  Clock,
  Briefcase,
  Car,
  Compass,
  PartyPopper,
  Sliders,
  Plane,
} from 'lucide-react';
import { api } from '@/services/api';
import { useBookingStore } from '@/store/bookingStore';
import { formatINR } from '@/utils/format';
import type { Destination, Property } from '@/types';

const HERO_SERVICE_TABS = [
  { id: 'packages', label: 'Holiday Packages', to: '/packages', icon: Briefcase },
  { id: 'stays', label: 'Stays & Resorts', to: '/stays', icon: BedDouble },
  { id: 'devotional', label: 'Devotional Tours', to: '/services/devotional', icon: Sparkles },
  { id: 'events', label: 'Events', to: '/services/events', icon: PartyPopper },
  { id: 'transport', label: 'Transport', to: '/transport', icon: Car },
  { id: 'experiences', label: 'Experiences', to: '/experiences', icon: Compass },
  { id: 'custom', label: 'Custom Trips', to: '/services/custom-planning', icon: Sliders },
];

const SOLUTION_STRIP_ITEMS = [
  { title: 'Stays & Accommodations', sub: '(Hotels, Resorts, Villas)', to: '/stays', icon: BedDouble },
  { title: 'Holiday Packages', sub: '(Custom & Standard)', to: '/packages', icon: Briefcase },
  { title: 'Devotional Tours', sub: '(Temple Packages)', to: '/services/devotional', icon: Sparkles },
  { title: 'Events', sub: '(Corporate & Private)', to: '/services/events', icon: PartyPopper },
  { title: 'Transport', sub: '(Cabs, Rentals)', to: '/transport', icon: Car },
  { title: 'Experiences', sub: '(Activities & Tours)', to: '/experiences', icon: Compass },
];

const CATEGORY_ROUTE_MAP: Record<string, string> = {
  stays: '/stays',
  'holiday-packages': '/packages',
  devotional: '/services/devotional',
  events: '/services/events',
  transport: '/transport',
  experiences: '/experiences',
  'custom-planning': '/services/custom-planning',
};

export function HomePage() {
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery } = useBookingStore();
  const [activeTab, setActiveTab] = useState('stays');
  const [destInput, setDestInput] = useState(searchQuery.destination);
  const [checkIn, setCheckIn] = useState(searchQuery.checkIn);
  const [checkOut, setCheckOut] = useState(searchQuery.checkOut);
  const [guests, setGuests] = useState(searchQuery.guests);

  const { data: cmsData } = useQuery({
    queryKey: ['cms-content'],
    queryFn: async () => (await api.get('/cms/content')).data.data,
  });

  const { data: sections } = useQuery({
    queryKey: ['cms-sections'],
    queryFn: async () => (await api.get('/cms/sections')).data.data,
  });

  const { data: serviceCategories } = useQuery({
    queryKey: ['home-service-categories'],
    queryFn: async () => (await api.get('/services/categories')).data.data,
  });

  const { data: destinations } = useQuery<Destination[]>({
    queryKey: ['home-destinations'],
    queryFn: async () => (await api.get('/destinations?featured=true&limit=5')).data.data,
  });

  const { data: properties } = useQuery<Property[]>({
    queryKey: ['home-properties'],
    queryFn: async () => (await api.get('/properties?featured=true&limit=4')).data.data,
  });

  const { data: devotionalPackages } = useQuery({
    queryKey: ['home-devotional'],
    queryFn: async () => (await api.get('/devotional/packages')).data.data,
  });

  const { data: eventPackages } = useQuery({
    queryKey: ['home-events'],
    queryFn: async () => (await api.get('/events/packages')).data.data,
  });

  const { data: experiences } = useQuery({
    queryKey: ['home-experiences'],
    queryFn: async () => (await api.get('/experiences?featured=true&limit=4')).data.data,
  });

  const isVisible = (key: string) => {
    if (!sections?.length) return true;
    const found = sections.find((s: any) => s.sectionKey === key);
    return found ? found.isVisible : true;
  };

  const hero = {
    headline: cmsData?.hero_banner?.content?.headline || 'Discover Your Next Escape',
    subheadline:
      cmsData?.hero_banner?.content?.subheadline ||
      'Stays. Holidays. Devotion. Events. And More...',
    backgroundImageUrl: '/images/hero-andhra.jpg',
  };

  const destImageMap: Record<string, string> = {
    'araku-valley': '/images/araku.jpg',
    visakhapatnam: '/images/vizag.jpg',
    lambasingi: '/images/lambasingi.jpg',
    tirupati: '/images/tirupati.jpg',
    rajahmundry: '/images/rajahmundry.jpg',
  };

  const stories = cmsData?.travel_stories?.content || [];
  const testimonials = cmsData?.testimonials?.content || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery({ destination: destInput, checkIn, checkOut, guests });
    const params = new URLSearchParams();
    if (destInput) params.set('search', destInput);
    params.set('guests', String(guests));
    const target = HERO_SERVICE_TABS.find((t) => t.id === activeTab)?.to || '/stays';
    navigate(`${target}${target === '/stays' ? `?${params.toString()}` : ''}`);
  };

  return (
    <div>
      {/* Section 1: Left-Aligned Scenic Hero with Service Pill Tabs & White Pill Search Bar */}
      <section className="relative pt-20 pb-8 min-h-[390px] lg:min-h-[420px] flex items-end overflow-hidden">
        <img
          src={hero.backgroundImageUrl}
          alt="Seaesta Escape"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900/85 via-navy-900/45 to-navy-900/20" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-xl text-left"
            >
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.08]">
                Discover Your <br />
                Next <span className="text-gold-300">Escape</span>
              </h1>
              <p className="mt-2 text-sm sm:text-base text-sand-100/95 font-medium">
                Stays. Holidays. Devotion. Events. And More...
              </p>
            </motion.div>

            <div className="hidden lg:block text-right pb-1">
              <p className="font-display italic text-xl text-white/90 drop-shadow">
                Explore <br /> Andhra Pradesh
              </p>
            </div>
          </div>

          {/* Service Pill Tabs Row */}
          <div className="mt-5 flex flex-wrap items-center gap-1.5">
            {HERO_SERVICE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'stays') navigate(tab.to);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium backdrop-blur-md transition border whitespace-nowrap ${
                    isActive
                      ? 'bg-navy-800/90 text-gold-300 border-gold-400/60 shadow-soft'
                      : 'bg-navy-900/55 text-white/90 border-white/15 hover:bg-navy-800/80'
                  }`}
                >
                  <Icon className="h-3 w-3 text-gold-300 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Clean White Pill Search Bar */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-2.5 bg-white rounded-2xl lg:rounded-full p-1.5 shadow-elevated border border-white/80"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-1.5 items-center">
              <div className="lg:col-span-4 flex items-center gap-2 px-3.5 py-2 lg:border-r border-sand-200">
                <MapPin className="h-4 w-4 text-ink-muted shrink-0" />
                <input
                  type="text"
                  value={destInput}
                  onChange={(e) => setDestInput(e.target.value)}
                  placeholder="Where do you want to go?"
                  className="w-full text-xs sm:text-sm font-medium text-navy-800 bg-transparent focus:outline-none placeholder:text-ink-muted"
                />
              </div>

              <div className="lg:col-span-2 flex items-center gap-2 px-3 py-2 lg:border-r border-sand-200">
                <Calendar className="h-4 w-4 text-ink-muted shrink-0" />
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full text-xs font-medium text-navy-800 bg-transparent focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2 flex items-center gap-2 px-3 py-2 lg:border-r border-sand-200">
                <Calendar className="h-4 w-4 text-ink-muted shrink-0" />
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full text-xs font-medium text-navy-800 bg-transparent focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2 flex items-center gap-1.5 px-3 py-2">
                <Users className="h-4 w-4 text-ink-muted shrink-0" />
                <select
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="text-xs sm:text-sm font-medium text-navy-800 bg-transparent focus:outline-none w-full"
                >
                  {[1, 2, 3, 4, 6, 8].map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-5 rounded-xl lg:rounded-full bg-gold-400 hover:bg-gold-300 text-navy-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition shadow-soft whitespace-nowrap"
                >
                  <Search className="h-3.5 w-3.5" /> Search
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      </section>

      {/* Section 2: Popular Destinations (Left Title Column + 5 Cards Row) */}
      {isVisible('destinations') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-3 space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-500">
                Popular Destinations
              </p>
              <h2 className="font-display text-2xl sm:text-[26px] font-bold text-navy-800 leading-tight">
                Explore Breathtaking Destinations
              </h2>
              <p className="text-xs text-ink-light leading-relaxed">
                From serene hills to spiritual towns, discover the best of Andhra Pradesh.
              </p>
              <Link
                to="/destinations"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-navy-800 hover:bg-teal-600 text-white text-xs font-semibold transition shadow-soft"
              >
                Explore All Destinations <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {(destinations || []).slice(0, 5).map((dest) => (
                <Link
                  key={dest.id}
                  to={`/destinations/${dest.slug}`}
                  className="group relative h-40 lg:h-44 rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated transition-all"
                >
                  <img
                    src={destImageMap[dest.slug] || dest.coverImageUrl}
                    alt={dest.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/15 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-1 text-white">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-xs flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 text-gold-300 shrink-0" />
                        {dest.name}
                      </h3>
                      <p className="text-[10px] text-sand-100/80 truncate mt-0.5">{dest.tagline}</p>
                    </div>
                    <span className="h-6 w-6 rounded-full bg-white text-navy-800 flex items-center justify-center shrink-0 group-hover:bg-gold-400 transition">
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Your Complete Travel Solutions Warm-Sand Banner */}
      {isVisible('services_bar') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="bg-sand-200/75 border border-sand-300 rounded-3xl p-4 sm:p-5 flex flex-col xl:flex-row items-center justify-between gap-4 relative overflow-hidden">
            <div className="xl:w-48 shrink-0 border-l-2 border-gold-400 pl-3.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-600">
                Your Complete Travel Solutions
              </p>
              <h2 className="font-display text-xl font-bold text-navy-800 mt-0.5">
                More Than Just a Trip!
              </h2>
              <p className="text-[11px] text-ink-light mt-0.5">
                Experience a world of possibilities with Seaesta
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 flex-1 w-full relative z-10">
              {SOLUTION_STRIP_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.to}
                    className="bg-white rounded-2xl p-3 text-center shadow-soft hover:shadow-card border border-sand-200 hover:border-teal-400 transition group flex flex-col items-center justify-center"
                  >
                    <Icon className="h-4 w-4 text-navy-700 group-hover:text-teal-600 mb-1.5 transition" />
                    <h3 className="text-[11px] font-bold text-navy-800 leading-tight">{item.title}</h3>
                    <p className="text-[10px] text-ink-muted mt-0.5">{item.sub}</p>
                  </Link>
                );
              })}
            </div>

            <div className="shrink-0 flex flex-col items-center gap-1 relative z-10">
              <svg className="hidden xl:block w-20 h-6 text-ink-muted/60" viewBox="0 0 100 32" fill="none">
                <path d="M2 24C25 28 55 8 88 12" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
              </svg>
              <Plane className="h-3.5 w-3.5 text-navy-700 hidden xl:block -mt-5 ml-16 mb-1 rotate-12" />
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-navy-800 hover:bg-teal-600 text-white text-xs font-semibold transition shadow-soft whitespace-nowrap"
              >
                Explore All Services <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Seaesta Scenic Full-Width Strip */}
      <section className="mt-8 relative overflow-hidden">
        <img
          src="/images/why-seaesta-bg.jpg"
          alt="Why Choose Seaesta"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-900/90 via-navy-800/75 to-navy-900/35" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col lg:flex-row items-center justify-between gap-6 text-white">
          <h2 className="font-display text-2xl sm:text-3xl font-bold shrink-0">
            Why Choose Seaesta?
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1 max-w-4xl">
            {[
              { icon: ShieldCheck, label: 'Verified Stays & Partners' },
              { icon: Sparkles, label: 'Curated Experiences' },
              { icon: Headphones, label: '24/7 Support' },
              { icon: CheckCircle2, label: 'Transparent Pricing' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-white/10 border border-gold-400/40 flex items-center justify-center shrink-0">
                  <item.icon className="h-4 w-4 text-gold-300" />
                </div>
                <span className="text-xs font-medium text-sand-100">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Complete Travel Solutions Visual Grid */}
      {isVisible('solutions_grid') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
                Your Complete Travel & Celebration Partner
              </p>
              <h2 className="font-display text-3xl font-bold text-navy-800 mt-1">
                Discover More. Experience More. Celebrate More.
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-navy-700 text-white text-xs font-semibold hover:bg-teal-600 transition w-fit"
            >
              Explore All Services <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(serviceCategories || []).slice(0, 6).map((cat: any) => (
              <Link
                key={cat.id}
                to={CATEGORY_ROUTE_MAP[cat.slug] || '/services'}
                className="group relative h-64 rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated transition-all"
              >
                <img
                  src={cat.coverImageUrl}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/35 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <h3 className="font-display text-2xl font-bold">{cat.name}</h3>
                  <p className="text-xs text-sand-100/85 mt-1 line-clamp-2">{cat.tagline}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-300 mt-3">
                    Discover <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 5: Featured Devotional Journeys */}
      {isVisible('devotional') && (
        <section className="bg-sand-200/70 mt-20 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
                  Devotional & Spiritual Tourism
                </p>
                <h2 className="font-display text-3xl font-bold text-navy-800 mt-1">
                  Journeys That Bring You Closer to What Matters.
                </h2>
              </div>
              <Link
                to="/services/devotional"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-navy-800"
              >
                Explore Temple Circuits <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {(devotionalPackages || []).slice(0, 2).map((dp: any) => (
                <Link
                  key={dp.id}
                  to="/services/devotional"
                  className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated border border-sand-200 flex flex-col sm:flex-row transition"
                >
                  <img
                    src={dp.coverImageUrl}
                    alt={dp.title}
                    loading="lazy"
                    className="sm:w-56 h-52 sm:h-auto object-cover shrink-0"
                  />
                  <div className="p-6 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-600">
                        {dp.durationDays}D / {dp.durationNights}N • {dp.temple?.name}
                      </span>
                      <h3 className="font-display text-xl font-bold text-navy-800 mt-1">{dp.title}</h3>
                      <p className="text-xs text-ink-light mt-2">{dp.stayIncluded}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-sand-100 flex items-center justify-between">
                      <span className="text-lg font-bold text-navy-800">
                        From {formatINR(dp.startingPrice)}
                      </span>
                      <span className="text-xs font-semibold text-teal-700">Plan Pilgrimage →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 6: Events & Celebrations */}
      {isVisible('events') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="relative rounded-3xl overflow-hidden bg-navy-800 text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                <PartyPopper className="h-4 w-4" /> Events & Celebrations
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Make Every Occasion Unforgettable.
              </h2>
              <p className="mt-3 text-sm text-sand-100/90 leading-relaxed">
                From beachfront destination weddings in Visakhapatnam to corporate leadership offsites in Araku Valley and milestone family anniversaries — Seaesta coordinates venues, decor, stays, and guest fleet seamlessly.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/services/events"
                  className="px-6 py-3 rounded-xl bg-gold-400 hover:bg-gold-300 text-navy-900 font-semibold text-sm transition"
                >
                  Plan Your Event
                </Link>
                <Link
                  to="/services/events"
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition"
                >
                  Explore Venues
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {(eventPackages || []).slice(0, 1).map((ep: any) => (
                <div key={ep.id} className="col-span-2 relative h-64 rounded-2xl overflow-hidden">
                  <img src={ep.coverImageUrl} alt={ep.title} loading="lazy" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="text-[10px] uppercase tracking-wider text-gold-300 font-semibold">
                      Featured Celebration Package
                    </span>
                    <h3 className="font-display text-lg font-bold">{ep.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 7: Featured Stays */}
      {isVisible('stays') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
                Handpicked Sanctuaries
              </p>
              <h2 className="font-display text-3xl font-bold text-navy-800 mt-1">
                Featured Stays & Villas
              </h2>
            </div>
            <Link
              to="/stays"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-navy-700"
            >
              Browse All Stays <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(properties || []).map((prop) => (
              <Link
                key={prop.id}
                to={`/stays/${prop.slug}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-card border border-sand-200 transition-all flex flex-col"
              >
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={prop.images?.[0]?.imageUrl}
                    alt={prop.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-navy-800">
                    {prop.category.replace('_', ' ')}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-ink-light mb-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-teal-600" />
                        {prop.destination?.name}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-navy-800">
                        <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                        {Number(prop.ratingAvg).toFixed(1)}
                      </span>
                    </div>
                    <h3 className="font-sans font-semibold text-base text-navy-800 line-clamp-1">
                      {prop.name}
                    </h3>
                    <p className="text-xs text-ink-light line-clamp-2 mt-1">{prop.shortDescription}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-sand-100 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-navy-800">{formatINR(prop.basePrice)}</span>
                      <span className="text-xs text-ink-muted"> / night</span>
                    </div>
                    <span className="text-xs font-semibold text-teal-600 group-hover:underline">
                      View Details
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 8: Curated Experiences */}
      {isVisible('experiences') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
                Adventure, Culture & Local Discovery
              </p>
              <h2 className="font-display text-3xl font-bold text-navy-800 mt-1">
                Curated Experiences
              </h2>
            </div>
            <Link
              to="/experiences"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600 hover:text-navy-700"
            >
              All Experiences <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(experiences || []).map((exp: any) => (
              <Link
                key={exp.id}
                to="/experiences"
                className="group bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200 hover:shadow-card transition"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={exp.coverImageUrl}
                    alt={exp.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/90 text-navy-800">
                    {exp.category.replace('_', ' ')}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-sm text-navy-800 line-clamp-2">{exp.title}</h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-ink-light">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-teal-600" /> {exp.durationHours} hrs
                    </span>
                    <span className="font-bold text-navy-800">{formatINR(exp.pricePerGuest)}/guest</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 9: Why Choose Seaesta */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="bg-navy-800 rounded-3xl p-8 sm:p-12 text-white">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              Why Choose Seaesta?
            </p>
            <h2 className="font-display text-3xl font-bold mt-2">
              Complete Travel & Hospitality Under One Roof
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: ShieldCheck, title: 'Complete Travel Solutions', desc: 'Stays, packages, devotional circuits, events & transport in one place.' },
              { icon: Sparkles, title: 'Customized Experiences', desc: 'Tailor-made itineraries designed around your family, group, or occasion.' },
              { icon: CheckCircle2, title: 'Transparent Pricing', desc: 'Clear quotations, real-time room inventory, and zero hidden charges.' },
              { icon: Headphones, title: 'Dedicated Assistance', desc: 'End-to-end trip coordination from our Visakhapatnam operations desk.' },
            ].map((item) => (
              <div key={item.title} className="bg-navy-700/60 p-5 rounded-2xl border border-navy-600/50">
                <item.icon className="h-6 w-6 text-gold-400 mb-3" />
                <h3 className="font-semibold text-sm">{item.title}</h3>
                <p className="text-xs text-navy-200 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: Inspiration & Stories */}
      {isVisible('stories') && stories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
              Inspiration & Stories
            </p>
            <h2 className="font-display text-3xl font-bold text-navy-800 mt-1">
              Travel Guides, Temple Trails & Event Ideas
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stories.map((st: any, idx: number) => (
              <div key={idx} className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200">
                <img src={st.imageUrl} alt={st.title} loading="lazy" className="h-48 w-full object-cover" />
                <div className="p-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                    {st.category}
                  </span>
                  <h3 className="font-display text-lg font-bold text-navy-800 mt-1">{st.title}</h3>
                  <p className="text-xs text-ink-light mt-2 leading-relaxed">{st.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 11: Custom Planning CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="bg-gradient-to-r from-teal-700 to-navy-800 rounded-3xl p-8 sm:p-14 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-elevated">
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              Custom Travel & Event Concierge
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
              Have Something Special in Mind?
            </h2>
            <p className="mt-3 text-sm text-sand-100/90">
              Tell us what you are planning—whether it is a family temple circuit with a resort stay, a destination wedding, or a corporate retreat. Let Seaesta bring it to life.
            </p>
          </div>
          <Link
            to="/services/custom-planning"
            className="shrink-0 px-7 py-4 rounded-full bg-gold-400 hover:bg-white text-navy-900 font-bold text-sm transition shadow-card"
          >
            Plan With Seaesta →
          </Link>
        </div>
      </section>

      {/* Guest Testimonials */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
              Guest Stories
            </p>
            <h2 className="font-display text-3xl font-bold text-navy-800 mt-1">
              Loved by Travelers Across India
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t: any, idx: number) => (
              <div key={idx} className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200">
                <div className="flex gap-1 text-gold-400 mb-3">
                  {Array.from({ length: t.rating || 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold-400" />
                  ))}
                </div>
                <p className="text-sm text-ink leading-relaxed italic">"{t.quote}"</p>
                <div className="mt-4 pt-3 border-t border-sand-100">
                  <p className="font-semibold text-sm text-navy-800">{t.name}</p>
                  <p className="text-xs text-ink-muted">{t.location}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
