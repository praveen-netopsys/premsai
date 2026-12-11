import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Heart, MapPin, RotateCcw, Search, Star } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatINR } from '@/utils/format';
import type { Property } from '@/types';

const categories = [
  '',
  'RESORT',
  'VILLA',
  'HOMESTAY',
  'HOTEL',
  'COTTAGE',
  'BEACH_STAY',
  'HILL_STAY',
  'LUXURY_STAY',
  'BUDGET_STAY',
];

export function StaysPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [guests, setGuests] = useState(searchParams.get('guests') || '');
  const [sort, setSort] = useState('featured');
  const destinationSlug = searchParams.get('destinationSlug') || '';
  const { user } = useAuthStore();

  const { data: properties } = useQuery<Property[]>({
    queryKey: ['stays', search, category, maxPrice, guests, sort, destinationSlug],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (guests) params.set('guests', guests);
      if (destinationSlug) params.set('destinationSlug', destinationSlug);
      params.set('sort', sort);
      params.set('limit', '24');
      return (await api.get(`/properties?${params.toString()}`)).data.data;
    },
  });

  const handleWishlist = async (e: React.MouseEvent, propertyId: string) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in to save stays to your wishlist');
      return;
    }
    try {
      const res = await api.post(`/customers/me/wishlist/${propertyId}`);
      toast.success(res.data.data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setMaxPrice('');
    setGuests('');
    setSort('featured');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Filter Pills Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-soft border border-sand-200 mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-sand-100 rounded-full px-4 py-2 flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-teal-600" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stay or destination..."
              className="bg-transparent text-sm w-full focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-full border border-sand-300 bg-white px-4 py-2 text-xs font-medium text-navy-800 focus:outline-none"
          >
            <option value="">All Property Types</option>
            {categories.filter(Boolean).map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="rounded-full border border-sand-300 bg-white px-4 py-2 text-xs font-medium text-navy-800 focus:outline-none"
          >
            <option value="">Any Budget</option>
            <option value="5000">Up to ₹5,000 / night</option>
            <option value="10000">Up to ₹10,000 / night</option>
            <option value="20000">Up to ₹20,000 / night</option>
          </select>

          <select
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="rounded-full border border-sand-300 bg-white px-4 py-2 text-xs font-medium text-navy-800 focus:outline-none"
          >
            <option value="">Guests</option>
            <option value="2">2+ Guests</option>
            <option value="4">4+ Guests</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-sand-300 bg-white px-4 py-2 text-xs font-medium text-navy-800 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>

          <button
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-sand-300 text-xs font-semibold text-ink-light hover:bg-sand-100"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-800">
            {properties?.length || 0} Stays Available
          </h1>
          <p className="text-xs text-ink-light mt-1">
            Curated resorts, villas, homestays, and coastal retreats
          </p>
        </div>
      </div>

      {properties && !properties.length ? (
        <EmptyState
          title="No stays match your filters"
          description="Try clearing your price or category filters to see all available Seaesta properties."
          action={
            <button
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-xl bg-navy-700 text-white text-sm font-semibold"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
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
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <button
                  onClick={(e) => handleWishlist(e, prop.id)}
                  className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-navy-700 shadow-soft"
                  title="Save to wishlist"
                >
                  <Heart className="h-4 w-4" />
                </button>
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/95 text-navy-800">
                  {prop.category.replace('_', ' ')}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                    {prop.instantBooking && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                        Instant Book
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-sand-100 text-ink-light">
                      {prop.roomTypes?.length || 1} Room Types
                    </span>
                  </div>
                  <h3 className="font-sans font-semibold text-base text-navy-800 line-clamp-1">
                    {prop.name}
                  </h3>
                  <p className="text-xs text-ink-light flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-teal-600" />
                    {prop.destination?.name}, {prop.destination?.state?.name}
                  </p>
                  <div className="flex items-center gap-1 mt-2 text-xs">
                    <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                    <span className="font-semibold text-navy-800">{Number(prop.ratingAvg).toFixed(1)}</span>
                    <span className="text-ink-muted">({prop.reviewCount} reviews)</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-sand-100 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-navy-800">{formatINR(prop.basePrice)}</span>
                    <span className="text-xs text-ink-muted"> / night</span>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-navy-700 text-white text-xs font-semibold group-hover:bg-teal-600 transition">
                    View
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
