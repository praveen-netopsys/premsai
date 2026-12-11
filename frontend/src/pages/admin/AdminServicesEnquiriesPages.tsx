import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Pencil, Power } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatINR } from '@/utils/format';

// 1. SERVICE CATEGORIES MASTER
export function AdminServiceCategoriesPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('/images/vizag.jpg');
  const queryClient = useQueryClient();

  const { data: categories } = useQuery({
    queryKey: ['admin-service-categories'],
    queryFn: async () => (await api.get('/services/categories?includeAll=true')).data.data,
  });

  const openCreate = () => {
    setSelected(null);
    setName('');
    setTagline('');
    setDescription('');
    setCoverImageUrl('/images/vizag.jpg');
    setModalMode('create');
  };

  const openEdit = (c: any) => {
    setSelected(c);
    setName(c.name);
    setTagline(c.tagline || '');
    setDescription(c.description);
    setCoverImageUrl(c.coverImageUrl);
    setModalMode('edit');
  };

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = { name, tagline, description, coverImageUrl };
      if (modalMode === 'edit' && selected) {
        return api.patch(`/services/categories/${selected.id}`, payload);
      }
      return api.post('/services/categories', payload);
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Category updated' : 'Service category added');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-service-categories'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const togglePublish = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/services/categories/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Category status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-service-categories'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Configure Seaesta service verticals displayed on the website</p>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Slug</th>
              <th className="px-5 py-3">Offerings</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(categories || []).map((c: any) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-mono">{c.displayOrder}</td>
                <td className="px-5 py-3 font-semibold text-navy-800">{c.name}</td>
                <td className="px-5 py-3 font-mono text-slate-500">{c.slug}</td>
                <td className="px-5 py-3">{c._count?.services || 0}</td>
                <td className="px-5 py-3"><StatusBadge status={c.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3 flex items-center gap-2">
                  <button onClick={() => { setSelected(c); setModalMode('view'); }} className="p-1.5 rounded-lg bg-slate-100 text-navy-800"><Eye className="h-3.5 w-3.5" /></button>
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg bg-teal-50 text-teal-700"><Pencil className="h-3.5 w-3.5" /></button>
                  <button
                    onClick={() => togglePublish.mutate({ id: c.id, isPublished: !c.isPublished })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${c.isPublished ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                  >
                    <Power className="h-3 w-3" /> {c.isPublished ? 'Deactivate' : 'Activate'}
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
            <img src={selected.coverImageUrl} alt={selected.name} className="h-36 w-full object-cover rounded-xl" />
            <p className="text-xs text-slate-600">{selected.description}</p>
          </div>
        </div>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-navy-800">{modalMode === 'edit' ? 'Edit Service Category' : 'Add Service Category'}</h3>
            <input type="text" placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <input type="text" placeholder="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <textarea rows={2} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <input type="text" placeholder="Cover Image URL" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => saveMut.mutate()} disabled={!name || !description} className="px-4 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 2. SERVICES & OFFERINGS MASTER
export function AdminServicesPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [startingPrice, setStartingPrice] = useState('5000');
  const [bookingMode, setBookingMode] = useState('HYBRID');
  const [coverImageUrl, setCoverImageUrl] = useState('/images/vizag.jpg');
  const queryClient = useQueryClient();

  const { data: services } = useQuery({
    queryKey: ['admin-services'],
    queryFn: async () => (await api.get('/services?includeAll=true')).data.data,
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-service-categories'],
    queryFn: async () => (await api.get('/services/categories?includeAll=true')).data.data,
  });

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = {
        title,
        categoryId,
        shortDesc,
        description: shortDesc,
        startingPrice: startingPrice ? Number(startingPrice) : null,
        bookingMode,
        coverImageUrl,
      };
      if (modalMode === 'edit' && selected) {
        return api.patch(`/services/${selected.id}`, payload);
      }
      return api.post('/services', payload);
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Service updated' : 'Service created');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/services/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Service status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Create & manage individual Seaesta service offerings</p>
        <button
          onClick={() => {
            setSelected(null);
            setTitle('');
            setCategoryId(categories?.[0]?.id || '');
            setShortDesc('');
            setStartingPrice('5000');
            setModalMode('create');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Service</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Mode</th>
              <th className="px-5 py-3">Starting Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(services || []).map((s: any) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-semibold text-navy-800">{s.title}</td>
                <td className="px-5 py-3">{s.category?.name}</td>
                <td className="px-5 py-3 font-mono">{s.bookingMode}</td>
                <td className="px-5 py-3 font-bold">{s.startingPrice ? formatINR(s.startingPrice) : 'Custom Quote'}</td>
                <td className="px-5 py-3"><StatusBadge status={s.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3 flex items-center gap-2">
                  <button onClick={() => { setSelected(s); setModalMode('view'); }} className="p-1.5 rounded-lg bg-slate-100 text-navy-800"><Eye className="h-3.5 w-3.5" /></button>
                  <button
                    onClick={() => {
                      setSelected(s);
                      setTitle(s.title);
                      setCategoryId(s.categoryId);
                      setShortDesc(s.shortDesc);
                      setStartingPrice(s.startingPrice ? String(s.startingPrice) : '');
                      setBookingMode(s.bookingMode);
                      setCoverImageUrl(s.coverImageUrl);
                      setModalMode('edit');
                    }}
                    className="p-1.5 rounded-lg bg-teal-50 text-teal-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => toggleStatus.mutate({ id: s.id, isPublished: !s.isPublished })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${s.isPublished ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                  >
                    <Power className="h-3 w-3" /> {s.isPublished ? 'Deactivate' : 'Activate'}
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
            <p className="text-xs text-slate-600">{selected.description}</p>
          </div>
        </div>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5">
            <h3 className="font-bold text-navy-800">{modalMode === 'edit' ? 'Edit Service' : 'Add Service'}</h3>
            <input type="text" placeholder="Service Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
              <option value="">Select Category</option>
              {(categories || []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select value={bookingMode} onChange={(e) => setBookingMode(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                <option value="DIRECT_BOOKING">DIRECT_BOOKING</option>
                <option value="ENQUIRY_ONLY">ENQUIRY_ONLY</option>
                <option value="HYBRID">HYBRID</option>
              </select>
              <input type="number" placeholder="Starting Price" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <textarea rows={2} placeholder="Short Description" value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <input type="text" placeholder="Cover Image URL" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => saveMut.mutate()} disabled={!title || !categoryId} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 3. DEVOTIONAL & TEMPLES MASTER
export function AdminDevotionalPage() {
  const [pkgModal, setPkgModal] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selectedPkg, setSelectedPkg] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [templeId, setTempleId] = useState('');
  const [packageType, setPackageType] = useState('FAMILY_PILGRIMAGE');
  const [durationDays, setDurationDays] = useState('3');
  const [durationNights, setDurationNights] = useState('2');
  const [startingPrice, setStartingPrice] = useState('9499');
  const [coverImageUrl, setCoverImageUrl] = useState('/images/tirupati.jpg');
  const queryClient = useQueryClient();

  const { data: temples } = useQuery({
    queryKey: ['admin-temples'],
    queryFn: async () => (await api.get('/devotional/temples?includeAll=true')).data.data,
  });
  const { data: packages } = useQuery({
    queryKey: ['admin-devotional-packages'],
    queryFn: async () => (await api.get('/devotional/packages?includeAll=true')).data.data,
  });

  const toggleTempleStatus = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/devotional/temples/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Temple status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-temples'] });
    },
  });

  const togglePkgStatus = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/devotional/packages/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Devotional package status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-devotional-packages'] });
    },
  });

  const savePkg = useMutation({
    mutationFn: () => {
      const payload = {
        title,
        templeId: templeId || null,
        packageType,
        durationDays: Number(durationDays),
        durationNights: Number(durationNights),
        startingPrice: Number(startingPrice),
        coverImageUrl,
      };
      if (pkgModal === 'edit' && selectedPkg) {
        return api.patch(`/devotional/packages/${selectedPkg.id}`, payload);
      }
      return api.post('/devotional/packages', payload);
    },
    onSuccess: () => {
      toast.success(pkgModal === 'edit' ? 'Devotional package updated' : 'Devotional package created');
      setPkgModal(null);
      queryClient.invalidateQueries({ queryKey: ['admin-devotional-packages'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">Manage temple destinations & devotional pilgrimage packages</p>
        <button
          onClick={() => {
            setSelectedPkg(null);
            setTitle('');
            setTempleId(temples?.[0]?.id || '');
            setPkgModal('create');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold"
        >
          <Plus className="h-4 w-4" /> Add Devotional Package
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-navy-800 text-sm">Temple Destinations</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Temple</th>
              <th className="px-5 py-3">Deity</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(temples || []).map((t: any) => (
              <tr key={t.id}>
                <td className="px-5 py-3 font-semibold text-navy-800">{t.name}</td>
                <td className="px-5 py-3">{t.deity}</td>
                <td className="px-5 py-3">{t.location}</td>
                <td className="px-5 py-3"><StatusBadge status={t.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3">
                  <button
                    onClick={() => toggleTempleStatus.mutate({ id: t.id, isPublished: !t.isPublished })}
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

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-navy-800 text-sm">Devotional & Pilgrimage Packages</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Package</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Duration</th>
              <th className="px-5 py-3">Starting Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(packages || []).map((p: any) => (
              <tr key={p.id}>
                <td className="px-5 py-3 font-semibold text-navy-800">{p.title}</td>
                <td className="px-5 py-3">{p.packageType}</td>
                <td className="px-5 py-3">{p.durationDays}D / {p.durationNights}N</td>
                <td className="px-5 py-3 font-bold">{formatINR(p.startingPrice)}</td>
                <td className="px-5 py-3"><StatusBadge status={p.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3 flex items-center gap-2">
                  <button onClick={() => { setSelectedPkg(p); setPkgModal('view'); }} className="p-1.5 rounded-lg bg-slate-100 text-navy-800"><Eye className="h-3.5 w-3.5" /></button>
                  <button
                    onClick={() => {
                      setSelectedPkg(p);
                      setTitle(p.title);
                      setTempleId(p.templeId || '');
                      setPackageType(p.packageType);
                      setDurationDays(String(p.durationDays));
                      setDurationNights(String(p.durationNights));
                      setStartingPrice(String(p.startingPrice));
                      setCoverImageUrl(p.coverImageUrl);
                      setPkgModal('edit');
                    }}
                    className="p-1.5 rounded-lg bg-teal-50 text-teal-700"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => togglePkgStatus.mutate({ id: p.id, isPublished: !p.isPublished })}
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

      {pkgModal === 'view' && selectedPkg && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-navy-800">{selectedPkg.title}</h3>
              <button onClick={() => setPkgModal(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <p className="text-xs text-slate-600"><strong>Temple:</strong> {selectedPkg.temple?.name}</p>
            <p className="text-xs text-slate-600"><strong>Stay:</strong> {selectedPkg.stayIncluded}</p>
            <p className="text-xs font-bold text-navy-800">From {formatINR(selectedPkg.startingPrice)}</p>
          </div>
        </div>
      )}

      {(pkgModal === 'create' || pkgModal === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5">
            <h3 className="font-bold text-navy-800">{pkgModal === 'edit' ? 'Edit Devotional Package' : 'Add Devotional Package'}</h3>
            <input type="text" placeholder="Package Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={templeId} onChange={(e) => setTempleId(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                <option value="">Temple</option>
                {(temples || []).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select value={packageType} onChange={(e) => setPackageType(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
                <option value="FAMILY_PILGRIMAGE">FAMILY_PILGRIMAGE</option>
                <option value="TEMPLE_CIRCUIT">TEMPLE_CIRCUIT</option>
                <option value="GROUP_DEVOTIONAL">GROUP_DEVOTIONAL</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input type="number" placeholder="Days" value={durationDays} onChange={(e) => setDurationDays(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Nights" value={durationNights} onChange={(e) => setDurationNights(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Price" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            </div>
            <input type="text" placeholder="Cover Image URL" value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button onClick={() => setPkgModal(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => savePkg.mutate()} disabled={!title} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// 4. EVENTS & VENUES MASTER
export function AdminEventsPage() {
  const queryClient = useQueryClient();
  const { data: venues } = useQuery({
    queryKey: ['admin-event-venues'],
    queryFn: async () => (await api.get('/events/venues?includeAll=true')).data.data,
  });
  const { data: packages } = useQuery({
    queryKey: ['admin-event-packages'],
    queryFn: async () => (await api.get('/events/packages?includeAll=true')).data.data,
  });

  const toggleVenue = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/events/venues/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Venue status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-event-venues'] });
    },
  });

  const togglePkg = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      api.patch(`/events/packages/${id}`, { isPublished }),
    onSuccess: () => {
      toast.success('Event package status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-event-packages'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-navy-800 text-sm">Event Venues</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Venue</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Capacity</th>
              <th className="px-5 py-3">Starting Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(venues || []).map((v: any) => (
              <tr key={v.id}>
                <td className="px-5 py-3 font-semibold text-navy-800">{v.name}</td>
                <td className="px-5 py-3">{v.location}</td>
                <td className="px-5 py-3">{v.capacityMin}–{v.capacityMax} guests</td>
                <td className="px-5 py-3 font-bold">{v.startingPrice ? formatINR(v.startingPrice) : 'Custom'}</td>
                <td className="px-5 py-3"><StatusBadge status={v.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3">
                  <button
                    onClick={() => toggleVenue.mutate({ id: v.id, isPublished: !v.isPublished })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${v.isPublished ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700'}`}
                  >
                    <Power className="h-3 w-3" /> {v.isPublished ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-navy-800 text-sm">Event Packages</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Package</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Capacity</th>
              <th className="px-5 py-3">Starting Price</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(packages || []).map((p: any) => (
              <tr key={p.id}>
                <td className="px-5 py-3 font-semibold text-navy-800">{p.title}</td>
                <td className="px-5 py-3">{p.category?.name}</td>
                <td className="px-5 py-3">{p.guestCapacity} guests</td>
                <td className="px-5 py-3 font-bold">{formatINR(p.startingPrice)}</td>
                <td className="px-5 py-3"><StatusBadge status={p.isPublished ? 'ACTIVE' : 'INACTIVE'} /></td>
                <td className="px-5 py-3">
                  <button
                    onClick={() => togglePkg.mutate({ id: p.id, isPublished: !p.isPublished })}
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
    </div>
  );
}

// 5. CENTRALIZED ENQUIRIES TRANSACTION INBOX
export function AdminEnquiriesPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [quotedAmount, setQuotedAmount] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('QUOTATION_SENT');
  const queryClient = useQueryClient();

  const { data: enquiries } = useQuery({
    queryKey: ['admin-enquiries', statusFilter],
    queryFn: async () => {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      return (await api.get(`/enquiries${params}`)).data.data;
    },
  });

  const updateMut = useMutation({
    mutationFn: () =>
      api.patch(`/enquiries/${selected.id}`, {
        status: nextStatus,
        quotedAmount: quotedAmount ? Number(quotedAmount) : undefined,
        internalNotes,
      }),
    onSuccess: () => {
      toast.success('Enquiry updated');
      setSelected(null);
      queryClient.invalidateQueries({ queryKey: ['admin-enquiries'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-navy-800 text-sm">Centralized Enquiry & Quotation Inbox</h2>
          <p className="text-xs text-slate-500">All devotional, event, and custom multi-service enquiries in one place</p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          {['NEW', 'CONTACTED', 'QUOTATION_SENT', 'NEGOTIATION', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Code</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Service Category</th>
              <th className="px-5 py-3">Destination / Guests</th>
              <th className="px-5 py-3">Quote</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(enquiries || []).map((e: any) => (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-mono font-bold text-teal-700">{e.enquiryCode}</td>
                <td className="px-5 py-3.5">
                  <div className="font-semibold text-navy-800">{e.customerName}</div>
                  <div className="text-slate-400">{e.customerPhone}</div>
                </td>
                <td className="px-5 py-3.5 font-semibold">{e.serviceCategory}</td>
                <td className="px-5 py-3.5">{e.destination || '—'} • {e.guestsCount} guests</td>
                <td className="px-5 py-3.5 font-bold">{e.quotedAmount ? formatINR(e.quotedAmount) : e.budgetRange || '—'}</td>
                <td className="px-5 py-3.5"><StatusBadge status={e.status} /></td>
                <td className="px-5 py-3.5">
                  <button
                    onClick={() => {
                      setSelected(e);
                      setQuotedAmount(e.quotedAmount ? String(e.quotedAmount) : '');
                      setInternalNotes(e.internalNotes || '');
                      setNextStatus(e.status);
                    }}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-navy-800"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-elevated space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-bold text-teal-700">{selected.enquiryCode}</span>
                <h3 className="font-bold text-navy-800">{selected.customerName}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="text-xs text-slate-500">Close</button>
            </div>
            <div className="text-xs space-y-1 bg-slate-50 p-3 rounded-xl">
              <p><strong>Email:</strong> {selected.customerEmail} | <strong>Phone:</strong> {selected.customerPhone}</p>
              <p><strong>Date:</strong> {selected.travelDate ? formatDate(selected.travelDate) : 'Flexible'} | <strong>Budget:</strong> {selected.budgetRange || '—'}</p>
              <p className="pt-1"><strong>Requirements:</strong> {selected.requirements}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
                <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs">
                  {['NEW', 'CONTACTED', 'QUOTATION_SENT', 'NEGOTIATION', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Quotation (INR)</label>
                <input type="number" value={quotedAmount} onChange={(e) => setQuotedAmount(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Internal Staff Notes</label>
              <textarea rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setSelected(null)} className="px-4 py-2 text-xs text-slate-500">Cancel</button>
              <button onClick={() => updateMut.mutate()} className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">Update Enquiry</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
