import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import { api } from '@/services/api';
import { formatINR } from '@/utils/format';

const CATEGORY_ROUTE_MAP: Record<string, string> = {
  stays: '/stays',
  'holiday-packages': '/packages',
  devotional: '/services/devotional',
  events: '/services/events',
  transport: '/transport',
  experiences: '/experiences',
  'custom-planning': '/services/custom-planning',
};

export function ServicesPage() {
  const [selectedCat, setSelectedCat] = useState('');
  const [search, setSearch] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['service-categories'],
    queryFn: async () => (await api.get('/services/categories')).data.data,
  });

  const { data: services } = useQuery({
    queryKey: ['services-list', selectedCat, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCat) params.set('categorySlug', selectedCat);
      if (search) params.set('search', search);
      return (await api.get(`/services?${params.toString()}`)).data.data;
    },
  });

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative -mt-20 pt-32 pb-16 bg-navy-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-gold-300 text-xs font-semibold uppercase tracking-widest mb-4">
            <Sparkles className="h-3.5 w-3.5" /> Complete Travel & Lifestyle Partner
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">
            Discover More. Experience More. Celebrate More.
          </h1>
          <p className="mt-4 text-sand-100/85 max-w-2xl mx-auto text-sm sm:text-base">
            From peaceful coastal stays to sacred temple circuits, destination weddings, private cabs, and curated local adventures — explore everything Seaesta offers.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Service Categories Grid */}
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-800 mb-6">Explore by Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(categories || []).map((cat: any) => (
              <Link
                key={cat.id}
                to={CATEGORY_ROUTE_MAP[cat.slug] || `/services/${cat.slug}`}
                className="group relative h-64 rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated transition-all"
              >
                <img
                  src={cat.coverImageUrl}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/35 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <h3 className="font-display text-xl font-bold">{cat.name}</h3>
                  <p className="text-xs text-sand-100/85 mt-1 line-clamp-2">{cat.tagline}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-300 mt-3 group-hover:translate-x-1 transition-transform">
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Filter & Offerings */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl font-bold text-navy-800">Featured Service Offerings</h2>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 bg-white border border-sand-300 rounded-xl px-3.5 py-2">
                <Search className="h-4 w-4 text-teal-600" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search services..."
                  className="text-sm focus:outline-none w-44"
                />
              </div>
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="bg-white border border-sand-300 rounded-xl px-3.5 py-2 text-sm font-medium text-navy-800"
              >
                <option value="">All Categories</option>
                {(categories || []).map((c: any) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(services || []).map((srv: any) => (
                <div
                  key={srv.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200 flex flex-col sm:flex-row"
                >
                  <img
                    src={srv.coverImageUrl}
                    alt={srv.title}
                    loading="lazy"
                    className="sm:w-52 h-48 sm:h-auto object-cover shrink-0"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-600">
                        {srv.category?.name}
                      </span>
                      <h3 className="font-display text-xl font-bold text-navy-800 mt-1">{srv.title}</h3>
                      <p className="text-xs text-ink-light mt-2">{srv.shortDesc}</p>
                      {srv.offerings?.length > 0 && (
                        <ul className="mt-3 space-y-1 text-xs text-navy-700">
                          {srv.offerings.map((o: any) => (
                            <li key={o.id} className="flex justify-between">
                              <span>• {o.title}</span>
                              {o.price && <span className="font-semibold">{formatINR(o.price)}</span>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="mt-4 pt-3 border-t border-sand-100 flex items-center justify-between">
                      {srv.startingPrice ? (
                        <span className="text-sm font-bold text-navy-800">
                          From {formatINR(srv.startingPrice)}
                        </span>
                      ) : (
                        <span className="text-xs text-ink-muted">Custom Quote</span>
                      )}
                      <Link
                        to={CATEGORY_ROUTE_MAP[srv.category?.slug] || '/services/custom-planning'}
                        className="px-4 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold transition"
                      >
                        {srv.bookingMode === 'DIRECT_BOOKING' ? 'Book Now' : 'Explore & Enquire'}
                      </Link>
                    </div>
                  </div>
                </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
