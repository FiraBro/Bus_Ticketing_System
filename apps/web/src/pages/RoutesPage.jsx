import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useQuery } from '../hooks/useQuery';
import { useMutation } from '../hooks/useMutation';
import { getRoutes, createRoute } from '../services/routeService';
import { CITIES } from '../utils/mockData';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export function RoutesPage() {
  const { toast } = useApp();
  const { data: routes, loading, refetch } = useQuery(['routes'], () => getRoutes());
  const { mutate: create, loading: creating } = useMutation(data => createRoute(data));
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ origin: '', destination: '', distance: '', duration: '' });

  const handleCreate = async () => {
    if (!form.origin || !form.destination) {
      toast('Origin and destination required', 'error');
      return;
    }
    await create(form);
    setShowModal(false);
    setForm({ origin: '', destination: '', distance: '', duration: '' });
    toast('Route created!', 'success');
    refetch();
  };

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Route manager</h1>
          <p className="text-sm text-gray-400 mt-1">Manage bus routes and stops</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={15} />Add route
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Route ID', 'Origin', 'Destination', 'Distance', 'Duration', 'Stops', ''].map(h => <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {routes?.map(r => (
                <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3"><span className="font-mono text-xs text-gray-400">{r.id}</span></td>
                  <td className="px-5 py-3 font-medium text-sm">{r.origin}</td>
                  <td className="px-5 py-3 font-medium text-sm">{r.destination}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{r.distance ? r.distance + ' km' : '—'}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{r.duration || '—'}</td>
                  <td className="px-5 py-3">{r.stops?.length > 0 ? <Badge color="gray">{r.stops.length} stops</Badge> : <span className="text-gray-300 text-xs">—</span>}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1.5">
                      <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"><Edit2 size={14} /></button>
                      <button className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add new route"
        footer={
          <>
            <button onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors">Cancel</button>
            <button onClick={handleCreate} disabled={creating} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
              {creating ? <Spinner size={15} /> : 'Create route'}
            </button>
          </>
        }>
        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-3">
            {[['Origin city', 'origin'], ['Destination city', 'destination']].map(([label, key]) => (
              <div key={key} className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">{label}</label>
                <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}>
                  <option value="">Select city</option>
                  {CITIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Distance (km)</label>
              <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" type="number" placeholder="e.g. 400" value={form.distance} onChange={e => setForm(f => ({ ...f, distance: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Duration</label>
              <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" placeholder="e.g. 7h 30m" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
