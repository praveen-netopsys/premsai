import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Headphones, Lock, Mail, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { SeaestaLogo } from '@/components/ui/SeaestaLogo';

export function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/admin/login', { email, password });
      const { user, accessToken } = res.data.data;
      setAuth(user, accessToken);
      toast.success(`Signed in as ${user.fullName} (${user.roleName})`);
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen lg:h-screen flex items-center overflow-x-hidden lg:overflow-hidden">
      <img
        src="/images/login-coastal-twilight.jpg"
        alt="Seaesta Coastal Horizon"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-900/65 via-navy-900/25 to-navy-900/40" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-5 lg:py-6 w-full h-full flex flex-col justify-between">
        {/* Top Logo */}
        <div className="shrink-0">
          <Link to="/">
            <SeaestaLogo variant="light" size="sm" />
          </Link>
        </div>

        {/* Center Split Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-2">
          <div className="lg:col-span-7 text-white space-y-3">
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08]">
              Every journey <br /> starts here.
            </h1>
            <p className="text-sm text-sand-100/90 max-w-md leading-relaxed">
              Manage bookings, partners, payouts and itineraries from one control center.
            </p>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="w-full max-w-[400px] bg-white rounded-3xl shadow-elevated p-6 sm:p-7 space-y-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                  Welcome back
                </h2>
                <p className="text-xs text-ink-light mt-0.5">
                  Sign in to the Seaesta Control Center.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-navy-800 mb-1">
                    Work email
                  </label>
                  <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 focus-within:border-teal-600 focus-within:bg-white rounded-xl px-3.5 py-2 transition">
                    <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@seaestastays.com"
                      className="w-full bg-transparent text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy-800 mb-1">
                    Password
                  </label>
                  <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 focus-within:border-teal-600 focus-within:bg-white rounded-xl px-3.5 py-2 transition">
                    <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-transparent text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-xs font-semibold text-teal-700 hover:text-navy-800 shrink-0"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-ink-light cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keepSignedIn}
                      onChange={(e) => setKeepSignedIn(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    Keep me signed in
                  </label>
                  <button
                    type="button"
                    onClick={() => toast.info('Please contact your Seaesta Super Admin to reset credentials.')}
                    className="font-semibold text-teal-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-gold-400 to-gold-300 hover:from-gold-300 hover:to-gold-200 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-soft"
                >
                  {loading ? 'Authenticating...' : 'Sign in to dashboard'}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <Lock className="h-3 w-3" />
                <span>Secured, encrypted sign-in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Footer */}
        <div className="shrink-0 flex flex-wrap items-center gap-6 text-xs text-sand-100/85">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-gold-300" />
            Verified Stays & Partners
          </span>
          <span className="inline-flex items-center gap-2">
            <Headphones className="h-4 w-4 text-gold-300" />
            24/7 support
          </span>
        </div>
      </div>
    </div>
  );
}
