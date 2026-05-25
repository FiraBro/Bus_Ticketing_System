import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useQuery } from '../hooks/useQuery';
import { useMutation } from '../hooks/useMutation';
import { getTrips, createTrip } from '../services/tripService';
import { getRoutes } from '../services/routeService';
import { getBuses } from '../services/busService';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { fmt } from '../utils/helpers';

export function TripsPage() {
  const { toast } = useApp();
  const { data: trips, loading, refetch } = useQuery(['trips'], () => getTrips());
  const { data: routes } = useQuery(['routes-for-trips'], () => getRoutes());
  const { data: buses } = useQuery(['buses-for-trips'], () => getBuses());
  const { mutate: create, loading: creating } = useMutation(data => createTrip(data));
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ routeId: '', busId: '', departure: '', arrival: '', price: '' });

  const handleCreate = async () => {
    if (!form.routeId || !form.busId || !form.departure) {
      toast('Fill required fields', 'error');
      return;
    }
    await create({ ...form, departure: new Date(form.departure), arrival: new Date(form.arrival), price: +form.price });
    setShowModal(false);
    toast('Trip scheduled!', 'success');
    refetch();
  };

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trip scheduler</h1>
          <p className="text-sm text-gray-400 mt-1">Schedule and monitor active trips</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={15} />Schedule trip
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Trip ID', 'Route', 'Bus', 'Departure', 'Arrival', 'Price', 'Occupancy', ''].map(h => <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {trips?.map(t => {
                const occupied = (t.bus?.totalSeats || 40) - t.seatsAvailable;
                const total = t.bus?.totalSeats || 40;
                const pct = Math.round((occupied / total) * 100);
                return (
                  <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3"><span className="font-mono text-xs text-gray-400">{t.id}</span></td>
                    <td className="px-5 py-3 font-medium text-sm">{t.route?.origin} → {t.route?.destination}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{t.bus?.name}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{fmt(t.departure)}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{fmt(t.arrival)}</td>
                    <td className="px-5 py-3 font-semibold text-sm">₹{t.price}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-14 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: pct + '%', background: pct > 80 ? '#ef4444' : pct > 50 ? '#f59e0b' : '#10b981' }} />
                        </div>
                        <Badge color={pct > 80 ? 'red' : pct > 50 ? 'amber' : 'green'} className="text-xs">{pct}%</Badge>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1.5">
                        <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"><Edit2 size={14} /></button>
                        <button className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Schedule new trip"
        footer={
          <>
            <button onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors">Cancel</button>
            <button onClick={handleCreate} disabled={creating} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
              {creating ? <Spinner size={15} /> : 'Schedule'}
            </button>
          </>
        }>
        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Route *</label>
              <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" value={form.routeId} onChange={e => setForm(f => ({ ...f, routeId: e.target.value }))}>
                <option value="">Select route</option>
                {routes?.map(r => <option key={r.id} value={r.id}>{r.origin} → {r.destination}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Bus *</label>
              <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" value={form.busId} onChange={e => setForm(f => ({ ...f, busId: e.target.value }))}>
                <option value="">Select bus</option>
                {buses?.map(b => <option key={b.id} value={b.id}>{b.name} ({b.type})</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Departure *</label>
              <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" type="datetime-local" value={form.departure} onChange={e => setForm(f => ({ ...f, departure: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Arrival</label>
              <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" type="datetime-local" value={form.arrival} onChange={e => setForm(f => ({ ...f, arrival: e.target.value }))} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Base ticket price (₹)</label>
            <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" type="number" placeholder="e.g. 600" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
