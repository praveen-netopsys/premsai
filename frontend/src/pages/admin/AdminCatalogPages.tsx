import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Pencil, Power } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/utils/format';

// 1. DESTINATIONS MASTER
export function AdminDestinationsPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [stateId, setStateId] = useState('');
  const [bestTimeToVisit, setBestTimeToVisit] = useState('October to March');
  const [coverImageUrl, setCoverImageUrl] = useState('/images/araku.jpg');

  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin-destinations'],
    queryFn: async () => (await api.get('/destinations?includeUnpublished=true&limit=50')).data.data,
  });

  const { data: states } = useQuery({
    queryKey: ['admin-states'],
    queryFn: async () => (await api.get('/destinations/states')).data.data,
  });

  const openCreate = () => {
    setSelected(null);
    setName('');
    setTagline('');
    setDescription('');
    setStateId(states?.[0]?.id || '');
    setBestTimeToVisit('October to March');
    setCoverImageUrl('/images/araku.jpg');
    setModalMode('create');
  };

  const openEdit = (d: any) => {
    setSelected(d);
    setName(d.name);
    setTagline(d.tagline || '');
    setDescription(d.description);
    setStateId(d.stateId);
    setBestTimeToVisit(d.bestTimeToVisit || '');
    setCoverImageUrl(d.coverImageUrl);
    setModalMode('edit');
  };

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = { name, tagline, description, stateId, bestTimeToVisit, coverImageUrl };
      if (modalMode === 'edit' && selected) {
        return api.patch(`/destinations/${selected.id}`, payload);
      }
      return api.post('/destinations', payload);
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Destination updated' : 'Destination created');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-destinations'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/destinations/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Destination status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-destinations'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">One-time destination master reused across stays, packages & transport</p>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold">
          <Plus className="h-4 w-4" /> Add Destination
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Destination</th>
              <th className="px-5 py-3">State / District</th>
              <th className="px-5 py-3">Best Time</th>
              <th className="px-5 py-3">Stays</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data || []).map((d: any) => (
              <tr key={d.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-semibold text-navy-800">{d.name}</td>
                <td className="px-5 py-3.5">{d.state?.name} {d.district ? `• ${d.district.name}` : ''}</td>
                <td className="px-5 py-3.5">{d.bestTimeToVisit}</td>
                <td className="px-5 py-3.5 font-bold">{d._count?.properties || 0}</td>
                <td className="px-5 py-3.5"><StatusBadge status={d.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3.5 flex items-center gap-2">
                  <button onClick={() => { setSelected(d); setModalMode('view'); }} className="p-1.5 rounded-lg bg-slate-100 text-navy-800" title="View">
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg bg-teal-50 text-teal-700" title="Edit">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => toggleStatus.mutate({ id: d.id, isPublished: !d.isPublished })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${d.isPublished ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                  >
                    <Power className="h-3 w-3" /> {d.isPublished ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalMode === 'view' && selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-navy-800">{selected.name}</h3>
              <button onClick={() => setModalMode(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <img src={selected.coverImageUrl} alt={selected.name} className="h-40 w-full object-cover rounded-xl" />
            <p className="text-xs text-teal-700 font-semibold">{selected.tagline}</p>
            <p className="text-xs text-slate-600">{selected.description}</p>
          </div>
        </div>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5">
            <h3 className="font-bold text-navy-800">{modalMode === 'edit' ? 'Edit Destination' : 'Add Destination'}</h3>
            <input type="text" placeholder="Destination Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <select value={stateId} onChange={(e) => setStateId(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
              <option value="">Select State</option>
              {(states || []).map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="text" placeholder="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <textarea rows={3} placeholder="Description (min 10 chars)" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <input type="text" placeholder="Best Time to Visit" value={bestTimeToVisit} onChange={(e) => setBestTimeToVisit(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <input type="text" placeholder="Cover Image URL" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => saveMut.mutate()} disabled={!name || !stateId || saveMut.isPending} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">
                Save Destination
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 2. HOLIDAY PACKAGES MASTER
export function AdminPackagesPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [name, setName] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [category, setCategory] = useState('WEEKEND');
  const [durationDays, setDurationDays] = useState('3');
  const [durationNights, setDurationNights] = useState('2');
  const [startingPrice, setStartingPrice] = useState('9499');
  const [coverImageUrl, setCoverImageUrl] = useState('/images/araku.jpg');

  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin-packages'],
    queryFn: async () => (await api.get('/packages?includeUnpublished=true&limit=50')).data.data,
  });

  const { data: destinations } = useQuery({
    queryKey: ['admin-destinations-select'],
    queryFn: async () => (await api.get('/destinations?includeUnpublished=true&limit=50')).data.data,
  });

  const openCreate = () => {
    setSelected(null);
    setName('');
    setDestinationId(destinations?.[0]?.id || '');
    setCategory('WEEKEND');
    setDurationDays('3');
    setDurationNights('2');
    setStartingPrice('9499');
    setCoverImageUrl('/images/araku.jpg');
    setModalMode('create');
  };

  const openEdit = (p: any) => {
    setSelected(p);
    setName(p.name);
    setDestinationId(p.destinationId);
    setCategory(p.category);
    setDurationDays(String(p.durationDays));
    setDurationNights(String(p.durationNights));
    setStartingPrice(String(p.startingPrice));
    setCoverImageUrl(p.coverImageUrl);
    setModalMode('edit');
  };

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = {
        name,
        destinationId,
        category,
        durationDays: Number(durationDays),
        durationNights: Number(durationNights),
        startingPrice: Number(startingPrice),
        coverImageUrl,
      };
      if (modalMode === 'edit' && selected) {
        return api.patch(`/packages/${selected.id}`, payload);
      }
      return api.post('/packages', payload);
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Package updated' : 'Package created');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/packages/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Package status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Create, edit & activate/deactivate holiday packages</p>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold">
          <Plus className="h-4 w-4" /> Add Package
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Package Name</th>
              <th className="px-5 py-3">Destination</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Starting Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data || []).map((p: any) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-semibold text-navy-800">{p.name}</td>
                <td className="px-5 py-3.5">{p.destination?.name}</td>
                <td className="px-5 py-3.5">{p.durationDays}D / {p.durationNights}N</td>
                <td className="px-5 py-3.5 font-bold">{formatINR(p.startingPrice)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={p.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3.5 flex items-center gap-2">
                  <button onClick={() => { setSelected(p); setModalMode('view'); }} className="p-1.5 rounded-lg bg-slate-100 text-navy-800" title="View">
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg bg-teal-50 text-teal-700" title="Edit">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => toggleStatus.mutate({ id: p.id, isPublished: !p.isPublished })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${p.isPublished ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                  >
                    <Power className="h-3 w-3" /> {p.isPublished ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalMode === 'view' && selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-navy-800">{selected.name}</h3>
              <button onClick={() => setModalMode(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <img src={selected.coverImageUrl} alt={selected.name} className="h-40 w-full object-cover rounded-xl" />
            <div className="text-xs space-y-1.5 text-slate-600">
              <p><strong>Destination:</strong> {selected.destination?.name}</p>
              <p><strong>Category:</strong> {selected.category} • {selected.durationDays}D/{selected.durationNights}N</p>
              <p><strong>Starting Price:</strong> {formatINR(selected.startingPrice)} / person</p>
            </div>
          </div>
        </div>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5">
            <h3 className="font-bold text-navy-800">{modalMode === 'edit' ? 'Edit Holiday Package' : 'Add Holiday Package'}</h3>
            <input type="text" placeholder="Package Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={destinationId} onChange={(e) => setDestinationId(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                <option value="">Destination</option>
                {(destinations || []).map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                {['WEEKEND', 'FAMILY', 'HONEYMOON', 'TEMPLE_TRAIL', 'ADVENTURE', 'CUSTOM'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input type="number" placeholder="Days" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Nights" value={durationNights} onChange={(e) => setDurationNights(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Price" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <input type="text" placeholder="Cover Image URL" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => saveMut.mutate()} disabled={!name || !destinationId || saveMut.isPending} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">
                Save Package
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 3. TRANSPORT & FLEET MASTER
export function AdminTransportPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('AIRPORT_TRANSFER');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState('1500');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80');

  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin-transport'],
    queryFn: async () => (await api.get('/transport?includeAll=true&limit=50')).data.data,
  });

  const openCreate = () => {
    setSelected(null);
    setTitle('');
    setCategory('AIRPORT_TRANSFER');
    setDescription('');
    setBasePrice('1500');
    setModalMode('create');
  };

  const openEdit = (t: any) => {
    setSelected(t);
    setTitle(t.title);
    setCategory(t.category);
    setDescription(t.description);
    setBasePrice(String(t.basePrice));
    setImageUrl(t.imageUrl);
    setModalMode('edit');
  };

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = { title, category, description, basePrice: Number(basePrice), imageUrl };
      if (modalMode === 'edit' && selected) {
        return api.patch(`/transport/${selected.id}`, payload);
      }
      return api.post('/transport', payload);
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Transport updated' : 'Transport created');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-transport'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/transport/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Transport status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-transport'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Manage cabs, SUVs, airport transfers & Tempo Travellers</p>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold">
          <Plus className="h-4 w-4" /> Add Transport
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Service</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Base Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data || []).map((t: any) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-semibold text-navy-800">{t.title}</td>
                <td className="px-5 py-3.5">{t.category}</td>
                <td className="px-5 py-3.5 font-bold">{formatINR(t.basePrice)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={t.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3.5 flex items-center gap-2">
                  <button onClick={() => { setSelected(t); setModalMode('view'); }} className="p-1.5 rounded-lg bg-slate-100 text-navy-800" title="View">
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg bg-teal-50 text-teal-700" title="Edit">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => toggleStatus.mutate({ id: t.id, isPublished: !t.isPublished })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${t.isPublished ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                  >
                    <Power className="h-3 w-3" /> {t.isPublished ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalMode === 'view' && selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-navy-800">{selected.title}</h3>
              <button onClick={() => setModalMode(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <img src={selected.imageUrl} alt={selected.title} className="h-40 w-full object-cover rounded-xl" />
            <p className="text-xs text-slate-600">{selected.description}</p>
            <p className="text-xs font-bold text-navy-800">Base Price: {formatINR(selected.basePrice)}</p>
          </div>
        </div>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5">
            <h3 className="font-bold text-navy-800">{modalMode === 'edit' ? 'Edit Transport' : 'Add Transport Option'}</h3>
            <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
              {['AIRPORT_TRANSFER', 'PRIVATE_CAB', 'SIGHTSEEING', 'OUTSTATION', 'TEMPO_TRAVELLER'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input type="number" placeholder="Base Price" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <textarea rows={2} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <input type="text" placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => saveMut.mutate()} disabled={!title || saveMut.isPending} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">
                Save Transport
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 4. EXPERIENCES & TOURS MASTER
export function AdminExperiencesPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('GUIDED_TOUR');
  const [destinationId, setDestinationId] = useState('');
  const [durationHours, setDurationHours] = useState('4');
  const [pricePerGuest, setPricePerGuest] = useState('1450');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80');

  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['admin-experiences'],
    queryFn: async () => (await api.get('/experiences?includeAll=true&limit=50')).data.data,
  });

  const { data: destinations } = useQuery({
    queryKey: ['admin-destinations-select'],
    queryFn: async () => (await api.get('/destinations?includeUnpublished=true&limit=50')).data.data,
  });

  const openCreate = () => {
    setSelected(null);
    setTitle('');
    setCategory('GUIDED_TOUR');
    setDestinationId(destinations?.[0]?.id || '');
    setDurationHours('4');
    setPricePerGuest('1450');
    setDescription('');
    setModalMode('create');
  };

  const openEdit = (e: any) => {
    setSelected(e);
    setTitle(e.title);
    setCategory(e.category);
    setDestinationId(e.destinationId);
    setDurationHours(String(e.durationHours));
    setPricePerGuest(String(e.pricePerGuest));
    setDescription(e.description);
    setCoverImageUrl(e.coverImageUrl);
    setModalMode('edit');
  };

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = {
        title,
        category,
        destinationId,
        durationHours: Number(durationHours),
        pricePerGuest: Number(pricePerGuest),
        description,
        coverImageUrl,
      };
      if (modalMode === 'edit' && selected) {
        return api.patch(`/experiences/${selected.id}`, payload);
      }
      return api.post('/experiences', payload);
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Experience updated' : 'Experience created');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-experiences'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/experiences/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Experience status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-experiences'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Manage treks, camping, guided tours & local activities</p>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold">
          <Plus className="h-4 w-4" /> Add Experience
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Experience</th>
              <th className="px-5 py-3">Destination</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Price / Guest</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data || []).map((e: any) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-semibold text-navy-800">{e.title}</td>
                <td className="px-5 py-3.5">{e.destination?.name}</td>
                <td className="px-5 py-3.5">{e.durationHours} hrs</td>
                <td className="px-5 py-3.5 font-bold">{formatINR(e.pricePerGuest)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={e.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3.5 flex items-center gap-2">
                  <button onClick={() => { setSelected(e); setModalMode('view'); }} className="p-1.5 rounded-lg bg-slate-100 text-navy-800" title="View">
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => openEdit(e)} className="p-1.5 rounded-lg bg-teal-50 text-teal-700" title="Edit">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => toggleStatus.mutate({ id: e.id, isPublished: !e.isPublished })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${e.isPublished ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                  >
                    <Power className="h-3 w-3" /> {e.isPublished ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalMode === 'view' && selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-navy-800">{selected.title}</h3>
              <button onClick={() => setModalMode(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <img src={selected.coverImageUrl} alt={selected.title} className="h-40 w-full object-cover rounded-xl" />
            <p className="text-xs text-slate-600">{selected.description}</p>
            <p className="text-xs font-bold text-navy-800">{formatINR(selected.pricePerGuest)} / guest • {selected.durationHours} hrs</p>
          </div>
        </div>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5">
            <h3 className="font-bold text-navy-800">{modalMode === 'edit' ? 'Edit Experience' : 'Add Experience'}</h3>
            <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={destinationId} onChange={(e) => setDestinationId(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                <option value="">Destination</option>
                {(destinations || []).map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                {['GUIDED_TOUR', 'ADVENTURE', 'CAMPING', 'SIGHTSEEING', 'CULTURAL', 'TREKKING'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" step="0.5" placeholder="Duration (hrs)" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Price / Guest" value={pricePerGuest} onChange={(e) => setPricePerGuest(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <textarea rows={2} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <input type="text" placeholder="Cover Image URL" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => saveMut.mutate()} disabled={!title || !destinationId || saveMut.isPending} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">
                Save Experience
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
