import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Pencil, Power } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';

export function AdminPartnersPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<any>(null);

  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [commissionRate, setCommissionRate] = useState('12');
  const [partnerType, setPartnerType] = useState('PROPERTY');
  const [password, setPassword] = useState('');
  const queryClient = useQueryClient();

  const { data: partners } = useQuery({
    queryKey: ['admin-partners'],
    queryFn: async () => (await api.get('/partners')).data.data,
  });

  const openCreate = () => {
    setSelected(null);
    setBusinessName('');
    setContactName('');
    setContactEmail('');
    setContactPhone('');
    setCommissionRate('12');
    setPartnerType('PROPERTY');
    setPassword('');
    setModalMode('create');
  };

  const openEdit = (p: any) => {
    setSelected(p);
    setBusinessName(p.businessName);
    setContactName(p.contactName);
    setContactEmail(p.contactEmail);
    setContactPhone(p.contactPhone);
    setCommissionRate(String(p.commissionRate));
    setPartnerType(p.partnerType || 'PROPERTY');
    setModalMode('edit');
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (modalMode === 'edit' && selected) {
        return (
          await api.patch(`/partners/${selected.id}`, {
            businessName,
            contactName,
            contactEmail,
            contactPhone,
            commissionRate: Number(commissionRate),
            partnerType,
          })
        ).data;
      }
      return (
        await api.post('/partners', {
          businessName,
          contactName,
          contactEmail,
          contactPhone,
          commissionRate: Number(commissionRate),
          partnerType,
          email: contactEmail,
          password: password || 'Seaesta@Partner2026',
          status: 'VERIFIED',
        })
      ).data;
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Partner updated' : 'Partner created');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-partners'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/partners/${id}`, { status }),
    onSuccess: () => {
      toast.success('Partner status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-partners'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">Manage hotel, transport & experience partners inside the unified portal</p>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold"
        >
          <Plus className="h-4 w-4" /> Onboard Partner
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Business Name</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Contact</th>
              <th className="px-5 py-3">Commission</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(partners || []).map((p: any) => {
              const isActive = p.status === 'VERIFIED';
              return (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-semibold text-navy-800">{p.businessName}</td>
                  <td className="px-5 py-3.5">{p.partnerType}</td>
                  <td className="px-5 py-3.5">
                    <div>{p.contactName}</div>
                    <div className="text-slate-400">{p.contactEmail}</div>
                  </td>
                  <td className="px-5 py-3.5 font-bold text-teal-700">{p.commissionRate}%</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={isActive ? 'ACTIVE' : 'INACTIVE'} />
                  </td>
                  <td className="px-5 py-3.5 flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelected(p);
                        setModalMode('view');
                      }}
                      className="p-1.5 rounded-lg bg-slate-100 text-navy-800 hover:bg-slate-200"
                      title="View Partner"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"
                      title="Edit Partner"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        toggleStatusMutation.mutate({
                          id: p.id,
                          status: isActive ? 'INACTIVE' : 'VERIFIED',
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                        isActive ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'
                      }`}
                    >
                      <Power className="h-3 w-3" />
                      {isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalMode === 'view' && selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-elevated space-y-3">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-bold text-navy-800">{selected.businessName}</h3>
              <button onClick={() => setModalMode(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <div className="text-xs space-y-2 text-slate-600">
              <p><strong>Partner Type:</strong> {selected.partnerType}</p>
              <p><strong>Contact:</strong> {selected.contactName} ({selected.contactPhone})</p>
              <p><strong>Email:</strong> {selected.contactEmail}</p>
              <p><strong>Commission Rate:</strong> {selected.commissionRate}%</p>
              <p><strong>Properties:</strong> {selected._count?.properties || 0}</p>
              <p><strong>Status:</strong> {selected.status}</p>
            </div>
          </div>
        </div>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-elevated space-y-4">
            <h3 className="font-bold text-navy-800">
              {modalMode === 'edit' ? 'Edit Partner' : 'Onboard New Partner'}
            </h3>
            <input
              type="text"
              placeholder="Business Name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <select
              value={partnerType}
              onChange={(e) => setPartnerType(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            >
              <option value="PROPERTY">Property Partner</option>
              <option value="TRANSPORT">Transport Partner</option>
              <option value="EXPERIENCE">Experience Partner</option>
              <option value="MULTI">Multi-Service Partner</option>
            </select>
            <input
              type="text"
              placeholder="Contact Name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Partner Login Email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Phone"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Commission %"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
              />
              {modalMode === 'create' && (
                <input
                  type="password"
                  placeholder="Initial Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
                />
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button
                onClick={() => saveMutation.mutate()}
                disabled={!businessName || !contactEmail || saveMutation.isPending}
                className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold"
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Partner'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
