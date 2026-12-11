import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Clock, MapPin, Users } from 'lucide-react';
import { api } from '@/services/api';
import { useBookingStore } from '@/store/bookingStore';
import { formatINR } from '@/utils/format';

export function ExperiencesPage() {
  const [category, setCategory] = useState('');
  const navigate = useNavigate();
  const { setCheckoutItems } = useBookingStore();

  const { data: experiences } = useQuery({
    queryKey: ['experiences', category],
    queryFn: async () => {
      const params = category ? `?category=${category}` : '';
      return (await api.get(`/experiences${params}`)).data.data;
    },
  });

  const handleBookExperience = (exp: any) => {
    setCheckoutItems([
      {
        itemType: 'EXPERIENCE',
        title: exp.title,
        subtitle: `${exp.destination?.name} • ${exp.durationHours} hrs`,
        imageUrl: exp.coverImageUrl,
        experienceId: exp.id,
        checkInDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        quantity: 1,
        adults: 2,
        children: 0,
        estimatedTotal: Number(exp.pricePerGuest) * 2,
      },
    ]);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">
            Local Culture & Adventure
          </p>
          <h1 className="font-display text-4xl font-bold text-navy-800 mt-1">
            Experiences & Activities
          </h1>
          <p className="text-sm text-ink-light mt-2 max-w-xl">
            Guided coffee walks, sunrise kayaking, starlight camping, and river cruises.
          </p>
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-white border border-sand-300 rounded-xl px-4 py-2.5 text-sm font-medium text-navy-800"
        >
          <option value="">All Experiences</option>
          <option value="GUIDED_TOUR">Guided Tours</option>
          <option value="ADVENTURE">Adventure</option>
          <option value="CAMPING">Camping</option>
          <option value="SIGHTSEEING">Sightseeing</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(experiences || []).map((exp: any) => (
            <div
              key={exp.id}
              className="bg-white rounded-2xl overflow-hidden shadow-soft border border-sand-200 flex flex-col"
            >
              <img src={exp.coverImageUrl} alt={exp.title} className="h-48 w-full object-cover" />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-600 flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {exp.destination?.name}
                  </span>
                  <h2 className="font-semibold text-base text-navy-800 mt-1">{exp.title}</h2>
                  <p className="text-xs text-ink-light mt-2 line-clamp-3">{exp.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-ink-muted">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-teal-600" /> {exp.durationHours} hrs
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-teal-600" /> Max {exp.maxGroupSize}
                    </span>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-sand-100 flex items-center justify-between">
                  <div>
                    <span className="text-base font-bold text-navy-800">{formatINR(exp.pricePerGuest)}</span>
                    <span className="text-xs text-ink-muted"> / guest</span>
                  </div>
                  <button
                    onClick={() => handleBookExperience(exp)}
                    className="px-3.5 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold transition"
                  >
                    Book
                  </button>
                </div>
              </div>
            </div>
        ))}
      </div>
    </div>
  );
}
