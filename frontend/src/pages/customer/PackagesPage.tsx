import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Clock, MapPin, Search } from 'lucide-react';
import { api } from '@/services/api';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatINR } from '@/utils/format';
import type { HolidayPackage } from '@/types';

export function PackagesPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const { data: packages } = useQuery<HolidayPackage[]>({
    queryKey: ['packages', search, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      return (await api.get(`/packages?${params.toString()}`)).data.data;
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
            All-Inclusive & Customizable
          </p>
          <h1 className="font-display text-4xl font-bold text-navy-800 mt-1">
            Holiday Packages
          </h1>
          <p className="text-sm text-ink-light mt-2 max-w-xl">
            Handcrafted itineraries with stays, private cabs, and guided local experiences.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-white border border-sand-300 rounded-xl px-4 py-2.5 shadow-soft">
            <Search className="h-4 w-4 text-teal-600" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search packages..."
              className="text-sm focus:outline-none w-48"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white border border-sand-300 rounded-xl px-4 py-2.5 text-sm font-medium text-navy-800"
          >
            <option value="">All Categories</option>
            <option value="WEEKEND">Weekend Getaway</option>
            <option value="HONEYMOON">Honeymoon</option>
            <option value="FAMILY">Family Holiday</option>
            <option value="TEMPLE_TRAIL">Temple Trail</option>
          </select>
        </div>
      </div>

      {packages && !packages.length ? (
        <EmptyState title="No packages found" description="Try another search or category." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {(packages || []).map((pkg) => (
            <Link
              key={pkg.id}
              to={`/packages/${pkg.slug}`}
              className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated border border-sand-200 transition-all flex flex-col"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={pkg.coverImageUrl}
                  alt={pkg.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-navy-800/85 text-white flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-gold-300" />
                  {pkg.durationDays}D / {pkg.durationNights}N
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-600 flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {pkg.destination?.name} • {pkg.category.replace('_', ' ')}
                  </span>
                  <h2 className="font-display text-xl font-bold text-navy-800 mt-1">{pkg.name}</h2>
                  {Array.isArray(pkg.highlights) && (
                    <ul className="mt-3 space-y-1 text-xs text-ink-light">
                      {pkg.highlights.slice(0, 3).map((h, i) => (
                        <li key={i}>• {h}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="mt-5 pt-3 border-t border-sand-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-ink-muted block">Starting from</span>
                    <span className="text-lg font-bold text-navy-800">{formatINR(pkg.startingPrice)}</span>
                    <span className="text-xs text-ink-muted"> / person</span>
                  </div>
                  <span className="px-4 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold group-hover:bg-teal-600 transition">
                    View & Customize
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
