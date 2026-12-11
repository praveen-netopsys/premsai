import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, XCircle, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';

export function AdminFinancePage() {
  const queryClient = useQueryClient();

  const { data: payments } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: async () => (await api.get('/payments?limit=50')).data.data,
  });

  const { data: overview } = useQuery({
    queryKey: ['admin-finance-overview'],
    queryFn: async () => (await api.get('/payments/finance/overview')).data.data,
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      api.post(`/payments/${id}/verify`, { approved }),
    onSuccess: () => {
      toast.success('Payment verification recorded');
      queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-finance-overview'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const settleMutation = useMutation({
    mutationFn: (partnerId: string) => api.post('/payments/settlements', { partnerId }),
    onSuccess: () => {
      toast.success('Partner settlement processed');
      queryClient.invalidateQueries({ queryKey: ['admin-finance-overview'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
          <span className="text-xs font-semibold uppercase text-slate-500">Verified Revenue</span>
          <p className="text-2xl font-bold text-navy-800 mt-1">
            {formatINR(overview?.totalVerifiedRevenue || 0)}
          </p>
          <p className="text-xs text-teal-600 mt-1">{overview?.verifiedPaymentCount || 0} verified payments</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
          <span className="text-xs font-semibold uppercase text-slate-500">Partner Payables</span>
          <p className="text-2xl font-bold text-navy-800 mt-1">{overview?.payables?.length || 0}</p>
          <p className="text-xs text-slate-500 mt-1">Immutable ledger entries tracked</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
          <span className="text-xs font-semibold uppercase text-slate-500">Settlements</span>
          <p className="text-2xl font-bold text-navy-800 mt-1">{overview?.settlements?.length || 0}</p>
          <p className="text-xs text-slate-500 mt-1">Completed partner payouts</p>
        </div>
      </div>

      {/* Payments Verification Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Wallet className="h-4 w-4 text-teal-600" />
          <h2 className="font-bold text-navy-800 text-sm">All Payments & Verification Queue</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Payment Code</th>
                <th className="px-5 py-3">Booking</th>
                <th className="px-5 py-3">Channel</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(payments || []).map((p: any) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-mono font-bold text-navy-800">{p.paymentCode}</td>
                  <td className="px-5 py-3.5 text-teal-700 font-semibold">{p.booking?.bookingCode}</td>
                  <td className="px-5 py-3.5">{p.channel}</td>
                  <td className="px-5 py-3.5 font-bold">{formatINR(p.amount)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-3.5 text-slate-500">{formatDate(p.createdAt)}</td>
                  <td className="px-5 py-3.5">
                    {p.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => verifyMutation.mutate({ id: p.id, approved: true })}
                          className="p-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"
                          title="Verify Payment"
                        >
                          <CheckCircle className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => verifyMutation.mutate({ id: p.id, approved: false })}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                          title="Reject Payment"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Partner Payables */}
      {overview?.payables?.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-bold text-navy-800 text-sm">Partner Payables & Commissions</h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Partner</th>
                <th className="px-5 py-3">Gross</th>
                <th className="px-5 py-3">Commission</th>
                <th className="px-5 py-3">Net Payable</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.payables.map((pay: any) => (
                <tr key={pay.id}>
                  <td className="px-5 py-3 font-semibold text-navy-800">{pay.partner?.businessName}</td>
                  <td className="px-5 py-3">{formatINR(pay.grossAmount)}</td>
                  <td className="px-5 py-3 text-rose-600">-{formatINR(pay.commissionAmount)}</td>
                  <td className="px-5 py-3 font-bold text-teal-700">{formatINR(pay.netPayable)}</td>
                  <td className="px-5 py-3"><StatusBadge status={pay.status} /></td>
                  <td className="px-5 py-3">
                    {pay.status === 'PENDING' && (
                      <button
                        onClick={() => settleMutation.mutate(pay.partnerId)}
                        className="px-3 py-1 rounded-lg bg-navy-700 text-white font-semibold"
                      >
                        Settle Now
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
