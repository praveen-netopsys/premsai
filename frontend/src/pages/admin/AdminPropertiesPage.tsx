import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Eye, Pencil, Power } from 'lucide-react';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatINR } from '@/utils/format';
import type { Destination, Property } from '@/types';

export function AdminPropertiesPage() {
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view' | null>(null);
  const [selected, setSelected] = useState<Property | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('RESORT');
  const [destinationId, setDestinationId] = useState('');
  const [basePrice, setBasePrice] = useState('6500');
  const [shortDescription, setShortDescription] = useState('');
  const [address, setAddress] = useState('');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80');

  const queryClient = useQueryClient();

  const { data: properties } = useQuery<Property[]>({
    queryKey: ['admin-properties'],
    queryFn: async () => (await api.get('/properties?admin=true&limit=50')).data.data,
  });

  const { data: destinations } = useQuery<Destination[]>({
    queryKey: ['admin-destinations-select'],
    queryFn: async () => (await api.get('/destinations?includeUnpublished=true&limit=50')).data.data,
  });

  const openCreate = () => {
    setSelected(null);
    setName('');
    setCategory('RESORT');
    setDestinationId(destinations?.[0]?.id || '');
    setBasePrice('6500');
    setShortDescription('');
    setAddress('');
    setImageUrl('https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80');
    setModalMode('create');
  };

  const openEdit = (p: Property) => {
    setSelected(p);
    setName(p.name);
    setCategory(p.category);
    setDestinationId(p.destinationId);
    setBasePrice(String(p.basePrice));
    setShortDescription(p.shortDescription);
    setAddress(p.address);
    setImageUrl(p.images?.[0]?.imageUrl || '');
    setModalMode('edit');
  };

  const openView = (p: Property) => {
    setSelected(p);
    setModalMode('view');
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name,
        category,
        destinationId,
        basePrice: Number(basePrice),
        shortDescription,
        description: shortDescription + ' Managed via Seaesta Unified Platform.',
        address,
        ...(imageUrl ? { images: [{ imageUrl, isPrimary: true }] } : {}),
      };
      if (modalMode === 'edit' && selected) {
        return api.patch(`/properties/${selected.id}`, payload);
      }
      return api.post('/properties', payload);
    },
    onSuccess: () => {
      toast.success(modalMode === 'edit' ? 'Property updated' : 'Property created');
      setModalMode(null);
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/properties/${id}`, { status }),
    onSuccess: () => {
      toast.success('Property status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">Manage Seaesta-owned & partner-owned stays, resorts, and villas</p>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-700 hover:bg-teal-600 text-white text-xs font-semibold transition"
        >
          <Plus className="h-4 w-4" /> Add Property
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Property</th>
                <th className="px-5 py-3">Destination</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Base Price</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {(properties || []).map((p) => {
                const isActive = p.status === 'PUBLISHED';
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-semibold text-navy-800">{p.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{p.destination?.name}</td>
                    <td className="px-5 py-3.5">{p.category.replace(/_/g, ' ')}</td>
                    <td className="px-5 py-3.5 font-bold text-navy-800">{formatINR(p.basePrice)}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td className="px-5 py-3.5 flex items-center gap-2">
                      <button
                        onClick={() => openView(p)}
                        className="p-1.5 rounded-lg bg-slate-100 text-navy-800 hover:bg-slate-200"
                        title="View Details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100"
                        title="Edit Property"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() =>
                          toggleStatusMutation.mutate({
                            id: p.id,
                            status: isActive ? 'ARCHIVED' : 'PUBLISHED',
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold ${
                          isActive
                            ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                            : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                        }`}
                        title={isActive ? 'Set Inactive' : 'Set Active'}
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
      </div>

      {/* View Modal */}
      {modalMode === 'view' && selected && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-elevated space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-navy-800">{selected.name}</h3>
              <button onClick={() => setModalMode(null)} className="text-xs font-semibold text-slate-500">Close</button>
            </div>
            {selected.images?.[0]?.imageUrl && (
              <img src={selected.images[0].imageUrl} alt={selected.name} className="h-44 w-full object-cover rounded-xl" />
            )}
            <div className="text-xs space-y-2 text-slate-600">
              <p><strong>Destination:</strong> {selected.destination?.name}</p>
              <p><strong>Category:</strong> {selected.category} • <strong>Ownership:</strong> {selected.ownershipType}</p>
              <p><strong>Base Price:</strong> {formatINR(selected.basePrice)} / night</p>
              <p><strong>Address:</strong> {selected.address}</p>
              <p><strong>Summary:</strong> {selected.shortDescription}</p>
              <p><strong>Room Categories:</strong> {selected.roomTypes?.map((r) => r.name).join(', ') || 'None'}</p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => openEdit(selected)} className="px-4 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold">
                Edit Property
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {(modalMode === 'create' || modalMode === 'edit') && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-elevated space-y-4">
            <h3 className="text-lg font-bold text-navy-800">
              {modalMode === 'edit' ? 'Edit Property' : 'Add New Property'}
            </h3>
            <input
              type="text"
              placeholder="Property Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
              >
                {['RESORT', 'HOTEL', 'HOMESTAY', 'VILLA', 'COTTAGE', 'BEACH_STAY', 'HILL_STAY', 'LUXURY_STAY', 'BUDGET_STAY'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
              >
                <option value="">Select Destination</option>
                {(destinations || []).map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <input
              type="number"
              placeholder="Base Price (INR)"
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Short description (min 10 chars)"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Cover Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setModalMode(null)} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600">
                Cancel
              </button>
              <button
                onClick={() => saveMutation.mutate()}
                disabled={!name || !destinationId || saveMutation.isPending}
                className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold"
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Property'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
