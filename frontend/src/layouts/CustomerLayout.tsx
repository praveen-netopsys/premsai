import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  User,
  Briefcase,
  LogOut,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Search,
  ChevronDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { SeaestaLogo } from '@/components/ui/SeaestaLogo';
import { useAuthStore } from '@/store/authStore';
import { api, getErrorMessage } from '@/services/api';

const navLinks = [
  { to: '/', label: 'Home' },
  {
    to: '/destinations',
    label: 'Destinations',
    children: [
      { to: '/destinations/araku-valley', label: 'Araku Valley' },
      { to: '/destinations/visakhapatnam', label: 'Visakhapatnam' },
      { to: '/destinations/lambasingi', label: 'Lambasingi' },
      { to: '/destinations/tirupati', label: 'Tirupati' },
      { to: '/destinations/rajahmundry', label: 'Rajahmundry' },
    ],
  },
  {
    to: '/stays',
    label: 'Stays',
    children: [
      { to: '/stays?category=RESORT', label: 'Luxury Resorts' },
      { to: '/stays?category=VILLA', label: 'Private Villas' },
      { to: '/stays?category=HOMESTAY', label: 'Homestays' },
      { to: '/stays', label: 'All Stays' },
    ],
  },
  {
    to: '/packages',
    label: 'Packages',
    children: [
      { to: '/packages', label: 'All Holiday Packages' },
      { to: '/services/devotional', label: 'Devotional Tours' },
      { to: '/services/custom-planning', label: 'Custom Packages' },
    ],
  },
  {
    to: '/services',
    label: 'Services',
    children: [
      { to: '/services', label: 'All Services' },
      { to: '/services/devotional', label: 'Devotional & Spiritual' },
      { to: '/services/events', label: 'Events & Celebrations' },
      { to: '/transport', label: 'Transport & Fleet' },
      { to: '/services/custom-planning', label: 'Plan With Seaesta' },
    ],
  },
  { to: '/experiences', label: 'Experiences' },
];

export function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const { user, logout, isAdminUser } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const isOverlayHero =
    location.pathname === '/' ||
    location.pathname.startsWith('/destinations/') ||
    location.pathname === '/services' ||
    location.pathname === '/services/devotional' ||
    location.pathname === '/services/events';

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setSubscribing(true);
    try {
      await api.post('/cms/newsletter', { email: newsletterEmail });
      toast.success('Welcome to the Seaesta Travel Journal!');
      setNewsletterEmail('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-sand-50">
      {/* Top Navigation */}
      <header
        className={`z-40 w-full transition-colors ${
          isOverlayHero
            ? 'absolute top-0 left-0 right-0 bg-gradient-to-b from-navy-900/75 via-navy-900/35 to-transparent'
            : 'sticky top-0 bg-navy-800 shadow-soft'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="shrink-0">
            <SeaestaLogo variant="light" size="sm" />
          </Link>

          <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
            {navLinks.map((link) => (
              <div key={link.label} className="relative group shrink-0">
                <NavLink
                  to={link.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1 text-[13px] font-medium py-2 whitespace-nowrap transition-colors ${
                      isActive ? 'text-gold-300' : 'text-white/90 hover:text-gold-300'
                    }`
                  }
                >
                  {link.label}
                  {link.children && <ChevronDown className="h-3.5 w-3.5 opacity-75 shrink-0" />}
                </NavLink>

                {link.children && (
                  <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-150 absolute left-0 top-full pt-1 w-52 z-50">
                    <div className="bg-white rounded-2xl shadow-elevated border border-sand-200 py-2">
                      {link.children.map((sub) => (
                        <Link
                          key={sub.label}
                          to={sub.to}
                          className="block px-4 py-2 text-xs font-medium text-navy-800 hover:bg-sand-100 hover:text-teal-700"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              to="/stays"
              title="Search stays"
              className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition shrink-0"
            >
              <Search className="h-3.5 w-3.5" />
            </Link>

            {user ? (
              <>
                {isAdminUser() && (
                  <Link
                    to="/admin/dashboard"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/15 text-gold-200 hover:bg-white/25 transition whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/my-trips"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/20 transition whitespace-nowrap shrink-0"
                >
                  <Briefcase className="h-3.5 w-3.5 shrink-0" />
                  My Trips
                </Link>
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gold-400 hover:bg-gold-300 text-navy-900 transition whitespace-nowrap shrink-0"
                >
                  <User className="h-3.5 w-3.5 shrink-0" />
                  {user.fullName.split(' ')[0]}
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                    toast.success('Signed out');
                  }}
                  title="Sign out"
                  className="p-1.5 rounded-full text-white/80 hover:bg-white/15 transition shrink-0"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/my-trips"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/20 transition whitespace-nowrap shrink-0"
                >
                  <Briefcase className="h-3.5 w-3.5 shrink-0" />
                  My Trips
                </Link>
                <Link
                  to="/login"
                  className="px-4 py-1.5 rounded-full text-xs font-bold bg-gold-400 hover:bg-gold-300 text-navy-900 transition shadow-soft whitespace-nowrap shrink-0"
                >
                  Login / Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-full text-white hover:bg-white/15"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mx-4 mb-3 bg-white rounded-2xl shadow-elevated border border-sand-200 p-4 space-y-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-navy-700 hover:bg-sand-100"
              >
                {link.label}
              </NavLink>
            ))}
            <div className="border-t border-sand-200 pt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to="/my-trips"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium bg-sand-100 text-navy-800"
                  >
                    My Trips
                  </Link>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium bg-navy-700 text-white text-center"
                  >
                    Account ({user.fullName})
                  </Link>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gold-400 text-navy-900 text-center"
                >
                  Login / Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Medium-Sized Balanced Footer */}
      <footer className="bg-navy-800 text-white mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-3">
              <SeaestaLogo variant="light" size="sm" />
              <p className="text-xs text-navy-200 leading-relaxed max-w-sm">
                Curated coastal resorts, misty coffee estate villas, devotional circuits, and celebration venues by{' '}
                <strong className="text-white">SEAESTA STAYS AND HOLIDAYS LLP</strong>.
              </p>
              <div className="pt-1 space-y-1.5 text-xs text-navy-200">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                  <span>Beach Road, Visakhapatnam, Andhra Pradesh</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                  <span>+91 891 255 8899</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                  <span>concierge@seaestastays.com</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-gold-300 mb-3.5">
                Our Services
              </h4>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-navy-100">
                <li><Link to="/services" className="hover:text-gold-300 transition">All Services</Link></li>
                <li><Link to="/stays" className="hover:text-gold-300 transition">Stays & Resorts</Link></li>
                <li><Link to="/packages" className="hover:text-gold-300 transition">Holiday Packages</Link></li>
                <li><Link to="/services/devotional" className="hover:text-gold-300 transition">Devotional Tours</Link></li>
                <li><Link to="/services/events" className="hover:text-gold-300 transition">Events & Weddings</Link></li>
                <li><Link to="/transport" className="hover:text-gold-300 transition">Transport & Fleet</Link></li>
                <li><Link to="/experiences" className="hover:text-gold-300 transition">Experiences</Link></li>
                <li><Link to="/services/custom-planning" className="hover:text-gold-300 transition">Plan With Seaesta</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-4">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-gold-300 mb-3.5">
                Travel Journal
              </h4>
              <p className="text-xs text-navy-200 mb-3 leading-relaxed">
                Receive seasonal coastal & hill escape offers directly in your inbox.
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-navy-700 border border-navy-600 text-xs text-white placeholder:text-navy-300 focus:outline-none focus:border-gold-400"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className="px-5 py-2.5 rounded-full bg-gold-400 hover:bg-gold-300 text-xs font-bold text-navy-900 transition shadow-soft shrink-0"
                >
                  Join
                </button>
              </form>
            </div>
          </div>

          <div className="border-t border-navy-700 mt-8 pt-5 flex flex-col sm:flex-row justify-between items-center text-[11px] text-navy-300 gap-2">
            <p>© {new Date().getFullYear()} SEAESTA STAYS AND HOLIDAYS LLP. All rights reserved.</p>
            <p>Visakhapatnam • Araku Valley • Lambasingi • Tirupati • Rajahmundry</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
