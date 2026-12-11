import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Eye, Pencil, Plus, Power } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/utils/format';

export function AdminCustomersPage() {
  const [selected, setSelected] = useState<any>(null);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => (await api.get('/customers?limit=50')).data.data,
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/customers/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Customer status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-navy-800 text-sm">Customer Directory</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Email & Phone</th>
              <th className="px-5 py-3">Bookings</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Joined</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data || []).map((c: any) => {
              const isActive = c.status === 'ACTIVE';
              return (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-semibold text-navy-800">{c.fullName}</td>
                  <td className="px-5 py-3.5">{c.email} • {c.phone || '—'}</td>
                  <td className="px-5 py-3.5 font-bold">{c._count?.bookings || 0}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={c.status} /></td>
                  <td className="px-5 py-3.5 text-slate-500">{formatDate(c.createdAt)}</td>
                  <td className="px-5 py-3.5 flex items-center gap-2">
                    <button onClick={() => setSelected(c)} className="p-1.5 rounded-lg bg-slate-100 text-navy-800" title="View Customer">
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => toggleStatus.mutate({ id: c.id, status: isActive ? 'INACTIVE' : 'ACTIVE' })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${isActive ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                    >
                      <Power className="h-3 w-3" /> {isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-navy-800">{selected.fullName}</h3>
              <button onClick={() => setSelected(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <div className="text-xs space-y-1.5 text-slate-600">
              <p><strong>Email:</strong> {selected.email}</p>
              <p><strong>Phone:</strong> {selected.phone || '—'}</p>
              <p><strong>City / State:</strong> {selected.customerProfile?.city || '—'}, {selected.customerProfile?.state || '—'}</p>
              <p><strong>Total Bookings:</strong> {selected._count?.bookings || 0}</p>
              <p><strong>Status:</strong> {selected.status}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminOperationsPage() {
  const queryClient = useQueryClient();
  const [staffModal, setStaffModal] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleCode, setRoleCode] = useState('OPERATIONS');
  const [department, setDepartment] = useState('Operations');
  const [designation, setDesignation] = useState('Coordinator');

  const { data: staff } = useQuery({
    queryKey: ['admin-staff'],
    queryFn: async () => (await api.get('/operations/staff')).data.data,
  });

  const { data: tasks } = useQuery({
    queryKey: ['admin-tasks'],
    queryFn: async () => (await api.get('/operations/tasks')).data.data,
  });

  const { data: tickets } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: async () => (await api.get('/operations/tickets')).data.data,
  });

  const saveStaff = useMutation({
    mutationFn: async () => {
      if (staffModal === 'edit' && selectedStaff) {
        return (
          await api.patch(`/operations/staff/${selectedStaff.id}`, {
            fullName,
            phone,
            department,
            designation,
          })
        ).data;
      }
      return (
        await api.post('/operations/staff', {
          fullName,
          email,
          phone,
          roleCode,
          department,
          designation,
        })
      ).data;
    },
    onSuccess: () => {
      toast.success(staffModal === 'edit' ? 'Employee updated' : 'Employee created');
      setStaffModal(null);
      queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStaffStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/operations/staff/${id}`, {
        isActive,
        status: isActive ? 'ACTIVE' : 'INACTIVE',
      }),
    onSuccess: () => {
      toast.success('Employee status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-staff'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const completeTask = useMutation({
    mutationFn: (id: string) => api.patch(`/operations/tasks/${id}`, { status: 'COMPLETED' }),
    onSuccess: () => {
      toast.success('Task completed');
      queryClient.invalidateQueries({ queryKey: ['admin-tasks'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Manage employees, role assignments, tasks & customer tickets</p>
        <button
          onClick={() => {
            setSelectedStaff(null);
            setFullName('');
            setEmail('');
            setPhone('');
            setDepartment('Operations');
            setDesignation('Coordinator');
            setStaffModal('create');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold"
        >
          <Plus className="h-4 w-4" /> Add Employee
        </button>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-navy-800 text-sm">Employees & Operations Team</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Code</th>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(staff || []).map((s: any) => {
              const isActive = s.isActive && s.user?.status === 'ACTIVE';
              return (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono font-bold text-teal-700">{s.employeeCode}</td>
                  <td className="px-5 py-3 font-semibold text-navy-800">{s.user?.fullName}</td>
                  <td className="px-5 py-3">{s.department} — {s.designation}</td>
                  <td className="px-5 py-3"><StatusBadge status={s.user?.role?.code} /></td>
                  <td className="px-5 py-3"><StatusBadge status={isActive ? 'ACTIVE' : 'INACTIVE'} /></td>
                  <td className="px-5 py-3 flex items-center gap-2">
                    <button
                      onClick={() => { setSelectedStaff(s); setStaffModal('view'); }}
                      className="p-1.5 rounded-lg bg-slate-100 text-navy-800"
                      title="View Employee"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedStaff(s);
                        setFullName(s.user?.fullName || '');
                        setPhone(s.user?.phone || '');
                        setDepartment(s.department || '');
                        setDesignation(s.designation || '');
                        setStaffModal('edit');
                      }}
                      className="p-1.5 rounded-lg bg-teal-50 text-teal-700"
                      title="Edit Employee"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => toggleStaffStatus.mutate({ id: s.id, isActive: !isActive })}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${isActive ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                    >
                      <Power className="h-3 w-3" /> {isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Tasks & Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-5 space-y-3">
          <h3 className="font-bold text-navy-800 text-sm">Operational Task Queue</h3>
          {(tasks || []).map((t: any) => (
            <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold text-navy-800">{t.title}</p>
                <p className="text-slate-500">{t.taskType} • {t.booking?.bookingCode || 'General'}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={t.status} />
                {t.status !== 'COMPLETED' && (
                  <button onClick={() => completeTask.mutate(t.id)} className="text-teal-600 hover:text-teal-800">
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-5 space-y-3">
          <h3 className="font-bold text-navy-800 text-sm">Customer Support Tickets</h3>
          {(tickets || []).map((t: any) => (
            <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <p className="font-semibold text-navy-800">{t.subject}</p>
                <p className="text-slate-500">{t.user?.fullName} • {t.ticketCode}</p>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </div>
      </div>

      {staffModal === 'view' && selectedStaff && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-navy-800">{selectedStaff.user?.fullName}</h3>
              <button onClick={() => setStaffModal(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <div className="text-xs space-y-1.5 text-slate-600">
              <p><strong>Employee Code:</strong> {selectedStaff.employeeCode}</p>
              <p><strong>Email:</strong> {selectedStaff.user?.email}</p>
              <p><strong>Phone:</strong> {selectedStaff.user?.phone || '—'}</p>
              <p><strong>Department:</strong> {selectedStaff.department}</p>
              <p><strong>Designation:</strong> {selectedStaff.designation}</p>
              <p><strong>Role:</strong> {selectedStaff.user?.role?.name}</p>
            </div>
          </div>
        </div>
      )}

      {(staffModal === 'create' || staffModal === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5">
            <h3 className="font-bold text-navy-800">{staffModal === 'edit' ? 'Edit Employee' : 'Add Employee'}</h3>
            <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            {staffModal === 'create' && (
              <>
                <input type="email" placeholder="Work Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                <select value={roleCode} onChange={(e) => setRoleCode(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
                  {['ADMIN', 'OPERATIONS', 'FINANCE', 'CONTENT_MANAGER'].map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </>
            )}
            <input type="text" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="Department" value={department} onChange={(e) => setDepartment(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input type="text" placeholder="Designation" value={designation} onChange={(e) => setDesignation(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setStaffModal(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => saveStaff.mutate()} disabled={!fullName || saveStaff.isPending} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">
                Save Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const { data: reviews } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => (await api.get('/operations/reviews')).data.data,
  });

  const moderateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/operations/reviews/${id}`, { status }),
    onSuccess: () => {
      toast.success('Review updated');
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className="font-bold text-navy-800 text-sm">Guest Reviews & Moderation</h2>
      </div>
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 uppercase text-slate-500">
          <tr>
            <th className="px-5 py-3">Property</th>
            <th className="px-5 py-3">Guest</th>
            <th className="px-5 py-3">Rating</th>
            <th className="px-5 py-3">Comment</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {(reviews || []).map((r: any) => (
            <tr key={r.id}>
              <td className="px-5 py-3.5 font-semibold text-navy-800">{r.property?.name}</td>
              <td className="px-5 py-3.5">{r.user?.fullName}</td>
              <td className="px-5 py-3.5 font-bold">{r.rating} / 5</td>
              <td className="px-5 py-3.5 max-w-xs truncate">{r.comment}</td>
              <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
              <td className="px-5 py-3.5 flex gap-2">
                <button
                  onClick={() => moderateMutation.mutate({ id: r.id, status: 'APPROVED' })}
                  className="text-teal-700 font-semibold hover:underline"
                >
                  Approve
                </button>
                <button
                  onClick={() => moderateMutation.mutate({ id: r.id, status: 'HIDDEN' })}
                  className="text-amber-700 font-semibold hover:underline"
                >
                  Hide
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
