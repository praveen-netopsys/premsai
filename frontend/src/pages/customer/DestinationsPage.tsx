import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Calendar } from 'lucide-react';
import { api } from '@/services/api';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Destination } from '@/types';

export function DestinationsPage() {
  const [search, setSearch] = useState('');

  const { data } = useQuery<Destination[]>({
    queryKey: ['destinations', search],
    queryFn: async () => (await api.get(`/destinations?search=${encodeURIComponent(search)}&limit=24`)).data.data,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
            Coastal & Hill Trails
          </p>
          <h1 className="font-display text-4xl font-bold text-navy-800 mt-1">
            Explore Destinations
          </h1>
          <p className="text-sm text-ink-light mt-2 max-w-xl">
            From misty Araku coffee valleys to golden Bay of Bengal coastlines in Andhra Pradesh.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-sand-300 rounded-xl px-4 py-2.5 shadow-soft w-full md:w-80">
          <Search className="h-4 w-4 text-teal-600" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Araku, Vizag, Tirupati..."
            className="w-full text-sm focus:outline-none"
          />
        </div>
      </div>

      {data && !data.length ? (
        <EmptyState title="No destinations found" description="Try another search term." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {(data || []).map((dest) => (
            <Link
              key={dest.id}
              to={`/destinations/${dest.slug}`}
              className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated border border-sand-200 transition-all flex flex-col"
            >
              <div className="relative h-60 overflow-hidden">
                <img
                  src={dest.coverImageUrl}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-navy-800">
                  {dest.state.name}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy-800">{dest.name}</h2>
                  <p className="text-xs text-teal-700 font-medium mt-1">{dest.tagline}</p>
                  <p className="text-sm text-ink-light line-clamp-2 mt-2">{dest.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-sand-100 flex items-center justify-between text-xs text-ink-muted">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                    {dest.bestTimeToVisit || 'Oct – Mar'}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-navy-700">
                    <MapPin className="h-3.5 w-3.5 text-teal-600" />
                    {dest._count?.properties || 0} Stays • {dest._count?.packages || 0} Packages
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
