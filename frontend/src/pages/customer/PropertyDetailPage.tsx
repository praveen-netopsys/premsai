import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BedDouble, CheckCircle2, Clock, MapPin, ShieldCheck, Star, Users } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useBookingStore } from '@/store/bookingStore';
import { formatINR } from '@/utils/format';
import type { Property, RoomType } from '@/types';

export function PropertyDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { searchQuery, setCheckoutItems } = useBookingStore();

  const [checkIn, setCheckIn] = useState(searchQuery.checkIn);
  const [checkOut, setCheckOut] = useState(searchQuery.checkOut);
  const [roomsCount, setRoomsCount] = useState(searchQuery.rooms || 1);
  const [adults, setAdults] = useState(searchQuery.guests || 2);
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [mealPlanCode, setMealPlanCode] = useState('CP');
  const [availability, setAvailability] = useState<any>(null);
  const [checkingAvail, setCheckingAvail] = useState(false);

  const { data: property, isLoading } = useQuery<Property>({
    queryKey: ['property', slug],
    queryFn: async () => (await api.get(`/properties/${slug}`)).data.data,
  });

  useEffect(() => {
    if (property?.roomTypes?.length && !selectedRoom) {
      setSelectedRoom(property.roomTypes[0]);
    }
  }, [property, selectedRoom]);

  useEffect(() => {
    if (!selectedRoom || !checkIn || !checkOut) return;
    let cancelled = false;
    setCheckingAvail(true);
    api
      .get('/inventory/check', {
        params: {
          roomTypeId: selectedRoom.id,
          checkIn,
          checkOut,
          roomsCount,
        },
      })
      .then((res) => {
        if (!cancelled) setAvailability(res.data.data);
      })
      .catch(() => {
        if (!cancelled) setAvailability(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingAvail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedRoom, checkIn, checkOut, roomsCount]);

  if (isLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-ink-light">Loading property...</div>;
  }
  if (!property) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-center">Property not found.</div>;
  }

  const selectedMealPlan = property.mealPlans?.find((m) => m.code === mealPlanCode);
  const nightsCount = availability?.nightsCount || 1;
  const roomTotal = availability?.totalRoomPrice ?? Number(selectedRoom?.basePrice || property.basePrice) * nightsCount * roomsCount;
  const mealTotal = selectedMealPlan ? Number(selectedMealPlan.pricePerDay) * nightsCount * adults : 0;
  const estimatedSubtotal = roomTotal + mealTotal;

  const handleProceedToBooking = () => {
    if (!selectedRoom) {
      toast.error('Please select a room category');
      return;
    }
    if (availability && !availability.isAvailable) {
      toast.error('Selected room is not available for these dates');
      return;
    }
    setCheckoutItems([
      {
        itemType: 'STAY',
        title: `${property.name} — ${selectedRoom.name}`,
        subtitle: `${property.destination?.name} • ${nightsCount} night(s)`,
        imageUrl: property.images?.[0]?.imageUrl,
        roomTypeId: selectedRoom.id,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        quantity: roomsCount,
        adults,
        children: 0,
        mealPlanCode,
        estimatedTotal: estimatedSubtotal,
      },
    ]);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-teal-700 font-semibold uppercase tracking-wider">
          <span>{property.category.replace('_', ' ')}</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {property.destination?.name}, {property.destination?.state?.name}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-800 mt-1">
          {property.name}
        </h1>
        <div className="flex items-center gap-4 mt-2 text-sm text-ink-light">
          <span className="flex items-center gap-1 font-semibold text-navy-800">
            <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
            {Number(property.ratingAvg).toFixed(1)} ({property.reviewCount} reviews)
          </span>
          <span>{property.address}</span>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="md:col-span-2 h-80 sm:h-96 rounded-2xl overflow-hidden">
          <img
            src={property.images?.[0]?.imageUrl}
            alt={property.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-rows-2 gap-4 h-80 sm:h-96">
          <img
            src={property.images?.[1]?.imageUrl || property.images?.[0]?.imageUrl}
            alt={property.name}
            className="w-full h-full object-cover rounded-2xl"
          />
          <div className="bg-navy-800 rounded-2xl p-6 text-white flex flex-col justify-between">
            <ShieldCheck className="h-7 w-7 text-gold-400" />
            <div>
              <p className="text-xs uppercase tracking-wider text-gold-300 font-semibold">
                {property.instantBooking ? 'Instant Confirmation' : 'Partner Verified'}
              </p>
              <p className="text-sm mt-1 text-sand-100">
                Check-in {property.checkInTime} • Check-out {property.checkOutTime}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Booking Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-sand-200">
            <h2 className="font-display text-2xl font-bold text-navy-800 mb-3">Overview</h2>
            <p className="text-ink-light leading-relaxed">{property.description}</p>

            <h3 className="font-semibold text-navy-800 mt-6 mb-3">Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {property.amenities?.map((a) => (
                <div key={a.amenity.id} className="flex items-center gap-2 text-sm text-ink bg-sand-100 px-3 py-2 rounded-xl">
                  <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                  <span>{a.amenity.name}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Room Categories */}
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-navy-800">Select Room Category</h2>
            {property.roomTypes?.map((room) => {
              const isSelected = selectedRoom?.id === room.id;
              return (
                <div
                  key={room.id}
                  onClick={() => setSelectedRoom(room)}
                  className={`cursor-pointer bg-white rounded-2xl p-5 border-2 transition-all flex flex-col sm:flex-row justify-between gap-4 ${
                    isSelected ? 'border-teal-600 shadow-card' : 'border-sand-200 hover:border-sand-400'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg text-navy-800">{room.name}</h3>
                      {isSelected && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-teal-600 text-white">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-light mt-1">{room.description || 'Spacious sanctuary suite with modern comforts'}</p>
                    <div className="flex flex-wrap gap-4 mt-3 text-xs text-ink-muted">
                      <span className="flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-teal-600" /> Up to {room.maxAdults} Adults
                      </span>
                      <span className="flex items-center gap-1">
                        <BedDouble className="h-3.5 w-3.5 text-teal-600" /> {room.bedType || 'King Bed'}
                      </span>
                      {room.roomSizeSqFt && <span>{room.roomSizeSqFt} sq.ft</span>}
                    </div>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-xl font-bold text-navy-800">{formatINR(room.basePrice)}</p>
                    <p className="text-xs text-ink-muted">per night + taxes</p>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Policies & Reviews */}
          <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-sand-200 space-y-4">
            <h2 className="font-display text-2xl font-bold text-navy-800">Policies & House Rules</h2>
            <p className="text-sm text-ink-light"><strong>House Rules:</strong> {property.houseRules}</p>
            <p className="text-sm text-ink-light"><strong>Cancellation:</strong> {property.cancellationPolicy}</p>
          </section>
        </div>

        {/* Sticky Booking Widget */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl p-6 shadow-elevated border border-sand-200 space-y-5">
            <div className="flex items-baseline justify-between border-b border-sand-100 pb-4">
              <div>
                <span className="text-2xl font-bold text-navy-800">
                  {formatINR(selectedRoom?.basePrice || property.basePrice)}
                </span>
                <span className="text-xs text-ink-muted"> / night</span>
              </div>
              {availability && (
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    availability.isAvailable ? 'bg-teal-50 text-teal-700' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {availability.isAvailable ? `${availability.minAvailable} rooms left` : 'Sold Out'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-ink-muted mb-1">Check-in</label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-ink-muted mb-1">Check-out</label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-ink-muted mb-1">Rooms</label>
                <select
                  value={roomsCount}
                  onChange={(e) => setRoomsCount(Number(e.target.value))}
                  className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs font-medium"
                >
                  {[1, 2, 3, 4].map((r) => (
                    <option key={r} value={r}>{r} Room{r > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-ink-muted mb-1">Adults</label>
                <select
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs font-medium"
                >
                  {[1, 2, 3, 4, 6].map((g) => (
                    <option key={g} value={g}>{g} Guest{g > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-ink-muted mb-1">Meal Plan</label>
              <select
                value={mealPlanCode}
                onChange={(e) => setMealPlanCode(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3 py-2 text-xs font-medium"
              >
                {property.mealPlans?.map((m) => (
                  <option key={m.id} value={m.code}>
                    {m.name} ({Number(m.pricePerDay) === 0 ? 'Included' : `+${formatINR(m.pricePerDay)}/guest/day`})
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-sand-100 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-light">Room charges ({nightsCount} night{nightsCount > 1 ? 's' : ''})</span>
                <span className="font-semibold">{formatINR(roomTotal)}</span>
              </div>
              {mealTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-ink-light">Meal plan ({mealPlanCode})</span>
                  <span className="font-semibold">{formatINR(mealTotal)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-sand-300 text-sm font-bold text-navy-800">
                <span>Estimated Subtotal</span>
                <span>{formatINR(estimatedSubtotal)}</span>
              </div>
            </div>

            <button
              onClick={handleProceedToBooking}
              disabled={checkingAvail || (availability && !availability.isAvailable)}
              className="w-full py-3.5 rounded-xl bg-navy-700 hover:bg-teal-600 disabled:bg-slate-300 text-white font-semibold text-sm transition shadow-soft"
            >
              {checkingAvail ? 'Checking Availability...' : 'Reserve & Proceed to Checkout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
