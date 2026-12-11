import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { formatDate } from '@/utils/format';

export function AdminCmsPage() {
  const queryClient = useQueryClient();
  const { data: cms } = useQuery({
    queryKey: ['admin-cms'],
    queryFn: async () => (await api.get('/cms/content')).data.data,
  });

  const { data: sections } = useQuery({
    queryKey: ['admin-cms-sections'],
    queryFn: async () => (await api.get('/cms/sections')).data.data,
  });

  const [headline, setHeadline] = useState('');
  const [subheadline, setSubheadline] = useState('');

  const saveHero = useMutation({
    mutationFn: () =>
      api.put('/cms/content/hero_banner', {
        title: headline || cms?.hero_banner?.content?.headline,
        content: {
          ...cms?.hero_banner?.content,
          headline: headline || cms?.hero_banner?.content?.headline,
          subheadline: subheadline || cms?.hero_banner?.content?.subheadline,
        },
      }),
    onSuccess: () => toast.success('Homepage hero banner updated!'),
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleSection = useMutation({
    mutationFn: ({ sectionKey, isVisible }: { sectionKey: string; isVisible: boolean }) =>
      api.patch(`/cms/sections/${sectionKey}`, { isVisible }),
    onSuccess: () => {
      toast.success('Homepage section visibility updated');
      queryClient.invalidateQueries({ queryKey: ['admin-cms-sections'] });
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-4 h-fit">
        <h2 className="font-bold text-navy-800">Website CMS — Homepage Hero Banner</h2>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Hero Headline</label>
          <input
            type="text"
            defaultValue={cms?.hero_banner?.content?.headline || 'Discover Your Next Escape'}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Hero Subheadline</label>
          <textarea
            rows={3}
            defaultValue={cms?.hero_banner?.content?.subheadline || ''}
            onChange={(e) => setSubheadline(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
          />
        </div>
        <button
          onClick={() => saveHero.mutate()}
          className="px-5 py-2.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold"
        >
          Publish CMS Changes
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-6 space-y-4">
        <h2 className="font-bold text-navy-800">Homepage Section Visibility</h2>
        <div className="space-y-2.5">
          {(sections || []).map((sec: any) => (
            <div key={sec.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <p className="font-semibold text-navy-800">{sec.title}</p>
                <p className="text-slate-400 font-mono">{sec.sectionKey}</p>
              </div>
              <button
                onClick={() => toggleSection.mutate({ sectionKey: sec.sectionKey, isVisible: !sec.isVisible })}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  sec.isVisible ? 'bg-teal-50 text-teal-700' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {sec.isVisible ? 'Visible' : 'Hidden'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminReportsPage() {
  const downloadCsv = async (type: string) => {
    try {
      const res = await api.get(`/cms/reports/${type}?format=csv`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `seaesta-${type}-report.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${type} report`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {[
        { type: 'bookings', title: 'Bookings Report', desc: 'All bookings, statuses, guest contacts & totals' },
        { type: 'payments', title: 'Payments & Revenue Report', desc: 'Gateway, UPI & partner payment records' },
        { type: 'properties', title: 'Property Performance', desc: 'Inventory, base rates, ownership & ratings' },
      ].map((r) => (
        <div key={r.type} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-soft flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-navy-800">{r.title}</h3>
            <p className="text-xs text-slate-500 mt-1">{r.desc}</p>
          </div>
          <button
            onClick={() => downloadCsv(r.type)}
            className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        </div>
      ))}
    </div>
  );
}

export function AdminSettingsPage() {
  const { data: logs } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: async () => (await api.get('/cms/audit-logs')).data.data,
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className="font-bold text-navy-800 text-sm">Security & System Audit Logs</h2>
      </div>
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 uppercase text-slate-500">
          <tr>
            <th className="px-5 py-3">Timestamp</th>
            <th className="px-5 py-3">User</th>
            <th className="px-5 py-3">Module</th>
            <th className="px-5 py-3">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {(logs || []).map((log: any) => (
            <tr key={log.id}>
              <td className="px-5 py-3 text-slate-500">{formatDate(log.createdAt)}</td>
              <td className="px-5 py-3 font-medium text-navy-800">{log.user?.fullName || 'System'}</td>
              <td className="px-5 py-3 uppercase text-teal-700 font-semibold">{log.module}</td>
              <td className="px-5 py-3 font-mono">{log.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
