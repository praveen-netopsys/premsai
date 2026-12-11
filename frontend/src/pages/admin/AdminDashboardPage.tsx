import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  Clock,
  IndianRupee,
  Users,
  Wallet,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';

const CHART_COLORS = ['#187C78', '#15364A', '#C5A46D', '#E11D48', '#64748B'];

export function AdminDashboardPage() {
  const { data } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await api.get('/cms/dashboard')).data.data,
  });

  const kpis = data?.kpis || {};
  const trends = data?.charts?.bookingTrends || [];
  const statusDist = data?.charts?.statusDistribution || [];
  const recentBookings = data?.recentBookings || [];

  const kpiCards = [
    { label: 'Total Revenue', value: formatINR(kpis.totalRevenue), icon: IndianRupee, sub: `Monthly: ${formatINR(kpis.monthlyRevenue)}` },
    { label: 'Total Bookings', value: kpis.totalBookings ?? 0, icon: CalendarCheck, sub: `Today: ${kpis.todayBookings ?? 0}` },
    { label: 'Active Properties', value: kpis.activeProperties ?? 0, icon: Building2, sub: `Partners: ${kpis.activePartners ?? 0}` },
    { label: 'Total Customers', value: kpis.totalCustomers ?? 0, icon: Users, sub: `Pending Approvals: ${kpis.pendingApprovals ?? 0}` },
  ];

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-navy-800 mt-2">{card.value}</p>
              <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Operational Alerts Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/admin/bookings" className="bg-gold-50 border border-gold-200 rounded-xl p-4 flex items-center gap-3 hover:bg-gold-100/60 transition">
          <Clock className="h-5 w-5 text-gold-600" />
          <div>
            <p className="text-xs font-semibold text-navy-800">{kpis.pendingApprovals ?? 0} Pending Booking Approvals</p>
            <p className="text-[11px] text-slate-600">Review & confirm partner/guest requests</p>
          </div>
        </Link>
        <Link to="/admin/finance" className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-center gap-3 hover:bg-teal-100/60 transition">
          <Wallet className="h-5 w-5 text-teal-700" />
          <div>
            <p className="text-xs font-semibold text-navy-800">{kpis.pendingPayments ?? 0} Unpaid / Pending Payments</p>
            <p className="text-[11px] text-slate-600">Verify UPI & direct partner transfers</p>
          </div>
        </Link>
        <Link to="/admin/finance" className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-center gap-3 hover:bg-rose-100/60 transition">
          <AlertCircle className="h-5 w-5 text-rose-600" />
          <div>
            <p className="text-xs font-semibold text-navy-800">{kpis.refundRequests ?? 0} Refund Requests</p>
            <p className="text-[11px] text-slate-600">Process customer cancellation refunds</p>
          </div>
        </Link>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-soft">
          <h2 className="font-sans font-bold text-navy-800 mb-4">Revenue & Booking Trends</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#187C78" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#187C78" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#187C78" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft">
          <h2 className="font-sans font-bold text-navy-800 mb-4">Booking Status Mix</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusDist} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80} paddingAngle={4}>
                  {statusDist.map((_: any, index: number) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2">
            {statusDist.map((s: any, idx: number) => (
              <div key={s.status} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }} />
                  {s.status}
                </span>
                <span className="font-semibold">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-sans font-bold text-navy-800">Recent Bookings</h2>
          <Link to="/admin/bookings" className="text-xs font-semibold text-teal-600 hover:underline">
            View All Bookings
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Booking Code</th>
                <th className="px-6 py-3">Guest</th>
                <th className="px-6 py-3">Item</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Payment</th>
                <th className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {recentBookings.map((b: any) => (
                <tr key={b.id} className="hover:bg-slate-50/80">
                  <td className="px-6 py-3.5 font-mono font-semibold text-teal-700">{b.bookingCode}</td>
                  <td className="px-6 py-3.5 font-medium text-navy-800">{b.guestName}</td>
                  <td className="px-6 py-3.5 text-slate-600">{b.items?.[0]?.title || '—'}</td>
                  <td className="px-6 py-3.5 font-semibold text-navy-800">{formatINR(b.totalAmount)}</td>
                  <td className="px-6 py-3.5"><StatusBadge status={b.status} /></td>
                  <td className="px-6 py-3.5"><StatusBadge status={b.paymentStatus} /></td>
                  <td className="px-6 py-3.5 text-slate-500">{formatDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
