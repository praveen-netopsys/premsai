import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, getErrorMessage } from '@/services/api';
import { formatINR } from '@/utils/format';
import type { Property } from '@/types';

export function AdminInventoryPage() {
  const [propertyId, setPropertyId] = useState('');
  const [editingCell, setEditingCell] = useState<{ roomTypeId: string; roomName: string; date: string; totalRooms: number } | null>(null);
  const [totalAllotment, setTotalAllotment] = useState('5');
  const [blockedCount, setBlockedCount] = useState('0');
  const [overridePrice, setOverridePrice] = useState('');
  const [isClosed, setIsClosed] = useState(false);

  const queryClient = useQueryClient();

  const { data: properties } = useQuery<Property[]>({
    queryKey: ['inv-properties'],
    queryFn: async () => (await api.get('/properties?admin=true&limit=50')).data.data,
  });

  useEffect(() => {
    if (properties?.length && !propertyId) {
      setPropertyId(properties[0].id);
    }
  }, [properties, propertyId]);

  const startDate = new Date().toISOString().slice(0, 10);
  const endDate = new Date(Date.now() + 13 * 86400000).toISOString().slice(0, 10);

  const dates: string[] = [];
  for (let i = 0; i < 14; i++) {
    dates.push(new Date(Date.now() + i * 86400000).toISOString().slice(0, 10));
  }

  const { data: calendarRooms } = useQuery({
    queryKey: ['inventory-calendar', propertyId, startDate],
    enabled: Boolean(propertyId),
    queryFn: async () =>
      (await api.get('/inventory/calendar', { params: { propertyId, startDate, endDate } })).data.data,
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      api.put('/inventory/daily', {
        roomTypeId: editingCell?.roomTypeId,
        date: editingCell?.date,
        totalAllotment: Number(totalAllotment),
        blockedCount: Number(blockedCount),
        overridePrice: overridePrice ? Number(overridePrice) : null,
        isClosed,
      }),
    onSuccess: () => {
      toast.success('Daily inventory updated');
      setEditingCell(null);
      queryClient.invalidateQueries({ queryKey: ['inventory-calendar'] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-navy-800 text-sm">14-Day Room & Inventory Calendar</h2>
          <p className="text-xs text-slate-500">Click any date cell to adjust allotment, maintenance blocks, or seasonal rate</p>
        </div>
        <select
          value={propertyId}
          onChange={(e) => setPropertyId(e.target.value)}
          className="border border-slate-300 rounded-xl px-4 py-2 text-sm font-medium text-navy-800"
        >
          {(properties || []).map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 border-b border-slate-200 min-w-[200px] sticky left-0 bg-slate-50 z-10">
                Room Category
              </th>
              {dates.map((d) => (
                <th key={d} className="px-3 py-3 border-b border-slate-200 text-center min-w-[85px]">
                  <div className="font-semibold text-navy-800">{d.slice(5)}</div>
                  <div className="text-[10px] text-slate-400">
                    {new Date(d).toLocaleDateString('en-US', { weekday: 'short' })}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(calendarRooms || []).map((room: any) => {
              const invMap = new Map((room.inventories || []).map((inv: any) => [inv.date.slice(0, 10), inv]));
              return (
                <tr key={room.id} className="hover:bg-slate-50/50">
                  <td className="px-4 py-4 font-semibold text-navy-800 sticky left-0 bg-white border-r border-slate-100">
                    <div>{room.name}</div>
                    <div className="text-[11px] font-normal text-slate-500">
                      Base: {formatINR(room.basePrice)} • {room.totalRooms} rooms
                    </div>
                  </td>
                  {dates.map((d) => {
                    const inv: any = invMap.get(d);
                    const total = inv ? inv.totalAllotment : room.totalRooms;
                    const booked = inv ? inv.bookedCount : 0;
                    const blocked = inv ? inv.blockedCount : 0;
                    const avail = inv?.isClosed ? 0 : Math.max(0, total - booked - blocked - (inv?.heldCount || 0));
                    return (
                      <td
                        key={d}
                        onClick={() => {
                          setEditingCell({ roomTypeId: room.id, roomName: room.name, date: d, totalRooms: total });
                          setTotalAllotment(String(total));
                          setBlockedCount(String(blocked));
                          setOverridePrice(inv?.overridePrice ? String(inv.overridePrice) : '');
                          setIsClosed(Boolean(inv?.isClosed));
                        }}
                        className={`px-2 py-3 text-center cursor-pointer border-l border-slate-100 transition hover:bg-teal-50 ${
                          inv?.isClosed ? 'bg-rose-50 text-rose-700' : avail === 0 ? 'bg-amber-50' : ''
                        }`}
                      >
                        <div className="font-bold text-navy-800">{inv?.isClosed ? 'CLOSED' : `${avail} avail`}</div>
                        <div className="text-[10px] text-slate-400">{booked} bkd</div>
                        {inv?.overridePrice && (
                          <div className="text-[10px] font-semibold text-teal-700">{formatINR(inv.overridePrice)}</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editingCell && (
        <div className="fixed inset-0 z-50 bg-navy-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-elevated space-y-4">
            <h3 className="font-bold text-navy-800">
              Adjust Inventory — {editingCell.roomName} ({editingCell.date})
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Total Allotment</label>
                <input
                  type="number"
                  value={totalAllotment}
                  onChange={(e) => setTotalAllotment(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Maintenance Blocked</label>
                <input
                  type="number"
                  value={blockedCount}
                  onChange={(e) => setBlockedCount(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Override Nightly Rate (Optional)</label>
              <input
                type="number"
                value={overridePrice}
                onChange={(e) => setOverridePrice(e.target.value)}
                placeholder="Leave blank for base price"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-navy-800">
              <input type="checkbox" checked={isClosed} onChange={(e) => setIsClosed(e.target.checked)} />
              Close date for sale (Stop-sell)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditingCell(null)} className="px-4 py-2 text-xs font-semibold text-slate-500">
                Cancel
              </button>
              <button
                onClick={() => updateMutation.mutate()}
                className="px-5 py-2 rounded-xl bg-navy-700 text-white text-xs font-semibold"
              >
                Save Inventory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
