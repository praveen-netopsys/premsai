import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, LifeBuoy, User } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/utils/format';
import { Link } from 'react-router-dom';

export function AccountPage() {
  const { user, updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.customerProfile?.city || '');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  const { data: wishlist } = useQuery({
    queryKey: ['my-wishlist'],
    queryFn: async () => (await api.get('/customers/me/wishlist')).data.data,
  });

  const { data: tickets } = useQuery({
    queryKey: ['my-tickets'],
    queryFn: async () => (await api.get('/operations/tickets')).data.data,
  });

  const profileMutation = useMutation({
    mutationFn: () => api.patch('/auth/profile', { fullName, phone, city }),
    onSuccess: (res) => {
      updateUser(res.data.data);
      toast.success('Profile updated');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const ticketMutation = useMutation({
    mutationFn: () => api.post('/operations/tickets', { subject: ticketSubject, message: ticketMessage }),
    onSuccess: () => {
      toast.success('Support request submitted');
      setTicketSubject('');
      setTicketMessage('');
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">My Account</p>
        <h1 className="font-display text-3xl font-bold text-navy-800 mt-1">
          Welcome, {user?.fullName}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Form */}
        <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200 space-y-4">
          <h2 className="font-display text-xl font-bold text-navy-800 flex items-center gap-2">
            <User className="h-5 w-5 text-teal-600" /> Personal Details
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
              />
            </div>
            <button
              onClick={() => profileMutation.mutate()}
              className="px-5 py-2.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-sm font-semibold transition"
            >
              Save Changes
            </button>
          </div>
        </div>

        {/* Support Ticket */}
        <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200 space-y-4">
          <h2 className="font-display text-xl font-bold text-navy-800 flex items-center gap-2">
            <LifeBuoy className="h-5 w-5 text-teal-600" /> Concierge & Support
          </h2>
          <input
            type="text"
            value={ticketSubject}
            onChange={(e) => setTicketSubject(e.target.value)}
            placeholder="Subject (e.g. Pickup timing change)"
            className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={ticketMessage}
            onChange={(e) => setTicketMessage(e.target.value)}
            placeholder="How can our concierge team assist you?"
            className="w-full border border-sand-300 rounded-xl px-3.5 py-2 text-sm"
          />
          <button
            onClick={() => ticketMutation.mutate()}
            disabled={!ticketSubject || !ticketMessage}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition"
          >
            Submit Support Request
          </button>

          {tickets?.length > 0 && (
            <div className="pt-4 border-t border-sand-100 space-y-2">
              {tickets.slice(0, 3).map((t: any) => (
                <div key={t.id} className="flex items-center justify-between text-xs bg-sand-100 p-2.5 rounded-xl">
                  <span className="font-medium text-navy-800">{t.subject}</span>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Wishlist */}
      <div className="bg-white rounded-2xl p-6 shadow-soft border border-sand-200">
        <h2 className="font-display text-xl font-bold text-navy-800 flex items-center gap-2 mb-4">
          <Heart className="h-5 w-5 text-rose-500" /> Saved Stays
        </h2>
        {!wishlist?.length ? (
          <p className="text-sm text-ink-light">You haven't saved any stays yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {wishlist.map((w: any) => (
              <Link
                key={w.id}
                to={`/stays/${w.property.slug}`}
                className="flex items-center gap-3 p-3 rounded-xl border border-sand-200 hover:bg-sand-50"
              >
                <img
                  src={w.property.images?.[0]?.imageUrl}
                  alt={w.property.name}
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div className="text-xs">
                  <p className="font-semibold text-navy-800">{w.property.name}</p>
                  <p className="text-teal-700 font-semibold">{formatINR(w.property.basePrice)}/night</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
