import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Compass, MapPin, Star } from 'lucide-react';
import { api } from '@/services/api';
import { formatINR } from '@/utils/format';

export function DestinationDetailPage() {
  const { slug } = useParams();

  const { data: dest, isLoading } = useQuery({
    queryKey: ['destination', slug],
    queryFn: async () => (await api.get(`/destinations/${slug}`)).data.data,
  });

  if (isLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-ink-light">Loading destination...</div>;
  }
  if (!dest) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center">Destination not found.</div>;
  }

  return (
    <div>
      <section className="relative h-[420px] -mt-20 flex items-end">
        <img src={dest.coverImageUrl} alt={dest.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-navy-900/30 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full text-white">
          <span className="text-xs uppercase tracking-[0.2em] text-gold-300 font-semibold">
            {dest.state?.name} {dest.district ? `• ${dest.district.name} District` : ''}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-1">{dest.name}</h1>
          <p className="mt-2 text-sand-100 max-w-2xl">{dest.tagline}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Overview & Travel Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-sand-200">
            <h2 className="font-display text-2xl font-bold text-navy-800 mb-3">About {dest.name}</h2>
            <p className="text-ink-light leading-relaxed">{dest.description}</p>

            {Array.isArray(dest.attractions) && dest.attractions.length > 0 && (
              <div className="mt-8">
                <h3 className="font-semibold text-navy-800 mb-4 flex items-center gap-2">
                  <Compass className="h-4 w-4 text-teal-600" /> Top Attractions
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dest.attractions.map((a: any, i: number) => (
                    <div key={i} className="p-4 rounded-xl bg-sand-100 border border-sand-200">
                      <h4 className="font-semibold text-sm text-navy-800">{a.name}</h4>
                      <p className="text-xs text-ink-light mt-1">{a.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200 h-fit space-y-4">
            <h3 className="font-display text-xl font-bold text-navy-800">Travel Essentials</h3>
            <div className="text-sm space-y-3">
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-teal-600 mt-0.5" />
                <div>
                  <span className="font-semibold block text-navy-800">Best Time to Visit</span>
                  <span className="text-ink-light text-xs">{dest.bestTimeToVisit || 'October to March'}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-teal-600 mt-0.5" />
                <div>
                  <span className="font-semibold block text-navy-800">Getting There</span>
                  <span className="text-ink-light text-xs">{dest.travelInfo || 'Well connected by road and rail.'}</span>
                </div>
              </div>
            </div>
            <Link
              to={`/stays?destinationSlug=${dest.slug}`}
              className="block w-full text-center py-3 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-sm font-semibold transition"
            >
              View Stays in {dest.name}
            </Link>
          </div>
        </div>

        {/* Available Stays */}
        {dest.properties?.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-800 mb-6">
              Stays in {dest.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {dest.properties.map((p: any) => (
                <Link
                  key={p.id}
                  to={`/stays/${p.slug}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200 hover:shadow-card transition"
                >
                  <img
                    src={p.images?.[0]?.imageUrl}
                    alt={p.name}
                    className="h-48 w-full object-cover"
                  />
                  <div className="p-4">
                    <div className="flex justify-between text-xs text-ink-muted">
                      <span>{p.category.replace('_', ' ')}</span>
                      <span className="flex items-center gap-1 font-semibold text-navy-800">
                        <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                        {Number(p.ratingAvg).toFixed(1)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-navy-800 mt-1">{p.name}</h3>
                    <p className="text-sm font-bold text-teal-700 mt-2">
                      {formatINR(p.basePrice)} <span className="font-normal text-xs text-ink-muted">/ night</span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
