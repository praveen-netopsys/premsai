import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  Building2,
  BedDouble,
  Users,
  MapPin,
  Package,
  Car,
  Compass,
  Wallet,
  ClipboardList,
  Star,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  ChevronLeft,
  ChevronDown,
  Bell,
  ExternalLink,
  Search,
  Layers,
  Sparkles,
  PartyPopper,
  Inbox,
  Database,
  Repeat,
  Briefcase,
} from 'lucide-react';
import { SeaestaLogo } from '@/components/ui/SeaestaLogo';
import { useAuthStore } from '@/store/authStore';
import type { RoleCode } from '@/types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: RoleCode[];
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItem[];
}

const ALL_ADMIN_ROLES: RoleCode[] = ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'FINANCE', 'CONTENT_MANAGER', 'PARTNER'];

const navGroups: NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutDashboard,
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ALL_ADMIN_ROLES },
      { to: '/admin/profile', label: 'My Profile', icon: Users, roles: ALL_ADMIN_ROLES },
    ],
  },
  {
    id: 'masters',
    label: 'Masters (One-Time Setup)',
    icon: Database,
    items: [
      { to: '/admin/service-categories', label: 'Service Categories', icon: Layers, roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
      { to: '/admin/services', label: 'Services & Offerings', icon: Sparkles, roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
      { to: '/admin/destinations', label: 'Destinations', icon: MapPin, roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
      { to: '/admin/properties', label: 'Properties & Villas', icon: Building2, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'PARTNER'] },
      { to: '/admin/packages', label: 'Holiday Packages', icon: Package, roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
      { to: '/admin/devotional', label: 'Devotional & Temples', icon: Sparkles, roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
      { to: '/admin/events', label: 'Events & Venues', icon: PartyPopper, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'CONTENT_MANAGER'] },
      { to: '/admin/transport', label: 'Transport & Fleet', icon: Car, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS'] },
      { to: '/admin/experiences', label: 'Experiences & Tours', icon: Compass, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'PARTNER'] },
      { to: '/admin/partners', label: 'Partners', icon: Briefcase, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE', 'PARTNER'] },
      { to: '/admin/operations', label: 'Employees & Ops', icon: ClipboardList, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS'] },
    ],
  },
  {
    id: 'transactions',
    label: 'Transactions & Trips',
    icon: Repeat,
    items: [
      { to: '/admin/bookings', label: 'Bookings & Trips', icon: CalendarCheck, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'FINANCE', 'PARTNER'] },
      { to: '/admin/inventory', label: 'Room & Inventory', icon: BedDouble, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'PARTNER'] },
      { to: '/admin/enquiries', label: 'Custom Enquiries', icon: Inbox, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'FINANCE'] },
    ],
  },
  {
    id: 'crm',
    label: 'Customers & Reviews',
    icon: Users,
    items: [
      { to: '/admin/customers', label: 'Customers', icon: Users, roles: ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'FINANCE'] },
      { to: '/admin/reviews', label: 'Reviews Moderation', icon: Star, roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
    ],
  },
  {
    id: 'finance',
    label: 'Finance & Payouts',
    icon: Wallet,
    items: [
      { to: '/admin/finance', label: 'Payments & Ledger', icon: Wallet, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE'] },
    ],
  },
  {
    id: 'system',
    label: 'CMS & System',
    icon: Settings,
    items: [
      { to: '/admin/cms', label: 'Website CMS', icon: FileText, roles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
      { to: '/admin/reports', label: 'Reports & Export', icon: BarChart3, roles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE', 'OPERATIONS'] },
      { to: '/admin/settings', label: 'Settings & Audit', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN'] },
    ],
  },
];

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    masters: true,
    transactions: true,
    crm: true,
    finance: true,
    system: true,
  });

  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const allItems = navGroups.flatMap((g) => g.items);
  const currentTitle =
    allItems.find((n) => location.pathname.startsWith(n.to))?.label || 'Admin Workspace';

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50 text-ink">
      {/* Unified Parent/Child Left Sidebar (Fixed Height, Independent Scroll) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 h-full bg-white border-r border-slate-200 flex flex-col shrink-0 transition-all duration-200 lg:static ${
          collapsed ? 'w-20' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
          {!collapsed && (
            <Link to="/admin/dashboard">
              <SeaestaLogo size="sm" />
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            title="Toggle sidebar"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-3">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) =>
              user ? item.roles.includes(user.roleCode) : false
            );
            if (!visibleItems.length) return null;

            const isGroupOpen = openGroups[group.id] ?? true;
            const GroupIcon = group.icon;

            return (
              <div key={group.id} className="space-y-1">
                {!collapsed ? (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-navy-800 transition"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <GroupIcon className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      {group.label}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                        isGroupOpen ? '' : '-rotate-90'
                      }`}
                    />
                  </button>
                ) : (
                  <div className="border-t border-slate-100 my-1" />
                )}

                {(isGroupOpen || collapsed) && (
                  <div className={`space-y-0.5 ${!collapsed ? 'pl-2 border-l border-slate-100 ml-2.5' : ''}`}>
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                              isActive
                                ? 'bg-navy-700 text-white shadow-soft'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-navy-800'
                            }`
                          }
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-1 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-teal-700 hover:bg-teal-50"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Public Website</span>}
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area (Independent Scroll) */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between shrink-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Seaesta Unified Admin
              </p>
              <h1 className="font-sans text-lg font-bold text-navy-800 leading-tight">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl text-sm text-slate-500 w-64">
              <Search className="h-4 w-4" />
              <input
                type="text"
                placeholder="Quick search..."
                className="bg-transparent focus:outline-none text-slate-700 w-full text-xs"
              />
            </div>
            <button className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-teal-500" />
            </button>
            <Link
              to="/admin/profile"
              className="flex items-center gap-2.5 pl-2 border-l border-slate-200 hover:opacity-80 transition"
              title="My Profile"
            >
              <div className="h-8 w-8 rounded-full bg-navy-700 text-white flex items-center justify-center text-xs font-bold">
                {user?.fullName?.charAt(0) || 'A'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-navy-800 leading-none">{user?.fullName}</p>
                <p className="text-[10px] font-medium text-teal-600 mt-0.5">{user?.roleName}</p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1600px] w-full mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
