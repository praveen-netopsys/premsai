import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/authStore';

const MODULES = [
  'Luxury Resort / Villa Stay',
  'Holiday Package Itinerary',
  'Temple / Devotional Visit',
  'Event / Celebration Venue',
  'Airport / Outstation Cab',
  'Tempo Traveller (Group)',
  'Trekking / Local Experiences',
  'Catering & Decor',
];

export function CustomPlanningPage() {
  const { user } = useAuthStore();
  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [destination, setDestination] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [guestsCount, setGuestsCount] = useState(4);
  const [budgetRange, setBudgetRange] = useState('₹50,000 – ₹1.5L');
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'Luxury Resort / Villa Stay',
    'Airport / Outstation Cab',
  ]);
  const [requirements, setRequirements] = useState('');
  const [submittedCode, setSubmittedCode] = useState('');

  const submitMutation = useMutation({
    mutationFn: () =>
      api.post('/enquiries', {
        serviceCategory: 'MULTI_SERVICE',
        customerName,
        customerEmail,
        customerPhone,
        destination,
        travelDate: travelDate || undefined,
        guestsCount,
        budgetRange,
        selectedModules,
        requirements,
      }),
    onSuccess: (res) => {
      setSubmittedCode(res.data.data.enquiryCode);
      toast.success('Custom plan request submitted!');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold uppercase tracking-widest mb-3">
          <Sparkles className="h-3.5 w-3.5" /> Plan With Seaesta
        </span>
        <h1 className="font-display text-4xl font-bold text-navy-800">
          Have Something Special in Mind?
        </h1>
        <p className="text-sm text-ink-light mt-2 max-w-xl mx-auto">
          Combine stays, devotional visits, celebrations, private transport, and curated experiences into one personalized Seaesta quotation.
        </p>
      </div>

      {submittedCode ? (
        <div className="bg-white rounded-3xl p-10 text-center shadow-elevated border border-sand-200 space-y-4">
          <CheckCircle2 className="h-12 w-12 text-teal-600 mx-auto" />
          <h2 className="font-display text-2xl font-bold text-navy-800">
            Request Received — {submittedCode}
          </h2>
          <p className="text-sm text-ink-light max-w-md mx-auto">
            Our Seaesta travel architects are reviewing your multi-service requirements and will prepare your custom quotation shortly.
          </p>
          <button
            onClick={() => setSubmittedCode('')}
            className="px-6 py-2.5 rounded-xl bg-navy-700 text-white text-sm font-semibold"
          >
            Submit Another Plan
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          className="bg-white rounded-3xl p-6 sm:p-10 shadow-elevated border border-sand-200 space-y-6"
        >
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy-800 mb-3">
              1. Select Services to Combine
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MODULES.map((mod) => {
                const active = selectedModules.includes(mod);
                return (
                  <button
                    type="button"
                    key={mod}
                    onClick={() => toggleModule(mod)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs font-medium transition ${
                      active
                        ? 'bg-teal-50 border-teal-600 text-navy-800'
                        : 'bg-sand-50 border-sand-200 text-ink-light hover:border-sand-400'
                    }`}
                  >
                    <CheckCircle2 className={`h-4 w-4 shrink-0 ${active ? 'text-teal-600' : 'text-sand-400'}`} />
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Email Address</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Phone / WhatsApp</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Preferred Destination(s)</label>
              <input
                type="text"
                required
                placeholder="e.g. Vizag + Araku + Simhachalam"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">Tentative Travel Date</label>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Guests</label>
                <input
                  type="number"
                  min={1}
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">Budget</label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full border border-sand-300 rounded-xl px-3 py-2.5 text-xs"
                >
                  <option>Under ₹50,000</option>
                  <option>₹50,000 – ₹1.5L</option>
                  <option>₹1.5L – ₹5L</option>
                  <option>₹5L+</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">
              Tell us what you are planning
            </label>
            <textarea
              rows={4}
              required
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Example: 3-night family trip combining Tirupati temple visit, resort stay, and Tempo Traveller pickup from airport..."
              className="w-full border border-sand-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitMutation.isPending}
            className="w-full py-3.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white font-semibold text-sm transition shadow-soft"
          >
            {submitMutation.isPending ? 'Submitting Request...' : 'Request Custom Quotation'}
          </button>
        </form>
      )}
    </div>
  );
}
