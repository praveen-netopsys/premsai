import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Car, Users, ShieldCheck } from 'lucide-react';
import { api } from '@/services/api';
import { useBookingStore } from '@/store/bookingStore';
import { formatINR } from '@/utils/format';

export function TransportPage() {
  const [category, setCategory] = useState('');
  const navigate = useNavigate();
  const { setCheckoutItems } = useBookingStore();

  const { data: transports } = useQuery({
    queryKey: ['transports', category],
    queryFn: async () => {
      const params = category ? `?category=${category}` : '';
      return (await api.get(`/transport${params}`)).data.data;
    },
  });

  const handleBookTransport = (t: any) => {
    setCheckoutItems([
      {
        itemType: 'TRANSPORT',
        title: t.title,
        subtitle: t.category.replace(/_/g, ' '),
        imageUrl: t.imageUrl,
        transportId: t.id,
        checkInDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        quantity: 1,
        adults: 2,
        children: 0,
        estimatedTotal: Number(t.basePrice),
      },
    ]);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
            Chauffeur-Driven Fleet
          </p>
          <h1 className="font-display text-4xl font-bold text-navy-800 mt-1">
            Transport & Transfers
          </h1>
          <p className="text-sm text-ink-light mt-2 max-w-xl">
            Airport pickups, hill-ready SUVs for Araku & Lambasingi, and spacious Tempo Travellers.
          </p>
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-white border border-sand-300 rounded-xl px-4 py-2.5 text-sm font-medium text-navy-800"
        >
          <option value="">All Vehicle Categories</option>
          <option value="AIRPORT_TRANSFER">Airport Transfers</option>
          <option value="OUTSTATION">Outstation SUVs</option>
          <option value="TEMPO_TRAVELLER">Tempo Travellers</option>
          <option value="PRIVATE_CAB">Private Cabs</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {(transports || []).map((t: any) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200 flex flex-col"
            >
              <img src={t.imageUrl} alt={t.title} className="h-52 w-full object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-600">
                    {t.category.replace(/_/g, ' ')}
                  </span>
                  <h2 className="font-display text-xl font-bold text-navy-800 mt-1">{t.title}</h2>
                  <p className="text-sm text-ink-light mt-2">{t.description}</p>
                  <div className="flex flex-wrap gap-3 mt-4 text-xs text-ink-muted">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-teal-600" />
                      {t.vehicles?.[0]?.capacity || 4} Seats
                    </span>
                    <span className="flex items-center gap-1">
                      <Car className="h-3.5 w-3.5 text-teal-600" />
                      {t.vehicles?.[0]?.vehicleName || 'AC Vehicle'}
                    </span>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                      Verified Driver
                    </span>
                  </div>
                </div>
                <div className="mt-5 pt-3 border-t border-sand-100 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-navy-800">{formatINR(t.basePrice)}</span>
                    {t.pricePerKm && (
                      <span className="block text-[11px] text-ink-muted">Extra {formatINR(t.pricePerKm)}/km</span>
                    )}
                  </div>
                  <button
                    onClick={() => handleBookTransport(t)}
                    className="px-4 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold transition"
                  >
                    Book Vehicle
                  </button>
                </div>
              </div>
            </div>
        ))}
      </div>
    </div>
  );
}
