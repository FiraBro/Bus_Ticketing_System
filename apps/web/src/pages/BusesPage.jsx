import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useQuery } from '../hooks/useQuery';
import { useMutation } from '../hooks/useMutation';
import { getBuses, createBus } from '../services/busService';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { Bus, Plus, Edit2 } from 'lucide-react';

export function BusesPage() {
  const { toast } = useApp();
  const { data: buses, loading, refetch } = useQuery(['buses'], () => getBuses());
  const { mutate: create, loading: creating } = useMutation(data => createBus(data));
  const [showModal, setShowModal] = useState(false);
  const [viewLayout, setViewLayout] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'AC', totalSeats: 40, operator: '', seat_layout_json: { rows: 10, cols: 4, aisleAfter: 2 } });

  const handleCreate = async () => {
    if (!form.name) {
      toast('Bus name required', 'error');
      return;
    }
    await create(form);
    setShowModal(false);
    toast('Bus added!', 'success');
    refetch();
  };

  const busColor = { AC: 'blue', sleeper: 'amber', seater: 'green' };

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bus fleet</h1>
          <p className="text-sm text-gray-400 mt-1">Manage your bus inventory and seat configurations</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={15} />Add bus
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {buses?.map(bus => (
            <div key={bus.id} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-base text-gray-900">{bus.name}</p>
                  <p className="text-xs text-gray-400">{bus.operator}</p>
                </div>
                <Badge color={busColor[bus.type] || 'gray'}>{bus.type}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-sm mb-4">
                <div><span className="text-gray-400">Seats:</span><span className="font-medium ml-1.5">{bus.totalSeats}</span></div>
                <div><span className="text-gray-400">Layout:</span><span className="font-medium ml-1.5">{bus.seat_layout_json?.rows}×{bus.seat_layout_json?.cols}</span></div>
                <div className="col-span-2"><span className="text-gray-400">ID:</span><span className="font-mono text-xs ml-1.5 text-gray-600">{bus.id}</span></div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setViewLayout(bus)} className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-xs font-medium transition-colors">
                  <Bus size={13} />View layout
                </button>
                <button className="p-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-gray-400 transition-colors"><Edit2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add new bus"
        footer={
          <>
            <button onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors">Cancel</button>
            <button onClick={handleCreate} disabled={creating} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
              {creating ? <Spinner size={15} /> : 'Add bus'}
            </button>
          </>
        }>
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Bus name / model</label>
            <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" placeholder="e.g. Volvo 9400" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Type</label>
              <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                <option>AC</option><option>sleeper</option><option>seater</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-gray-600">Total seats</label>
              <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" type="number" value={form.totalSeats} onChange={e => setForm(f => ({ ...f, totalSeats: +e.target.value }))} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Operator</label>
            <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" placeholder="e.g. Sharma Travels" value={form.operator} onChange={e => setForm(f => ({ ...f, operator: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-600">Seat layout JSON</label>
            <textarea className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono focus:outline-none focus:border-blue-500 transition-all resize-y" rows={3} value={JSON.stringify(form.seat_layout_json, null, 2)} onChange={e => { try { setForm(f => ({ ...f, seat_layout_json: JSON.parse(e.target.value) })) } catch { } }} />
          </div>
        </div>
      </Modal>

      <Modal open={!!viewLayout} onClose={() => setViewLayout(null)} title={`Seat layout — ${viewLayout?.name}`}>
        {viewLayout && (
          <div>
            <div className="flex gap-3 mb-4">
              {[['Rows', viewLayout.seat_layout_json?.rows], ['Cols', viewLayout.seat_layout_json?.cols], ['Aisle', viewLayout.seat_layout_json?.aisleAfter], ['Total', viewLayout.totalSeats]].map(([k, v]) => (
                <div key={k} className="flex-1 bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-400 mb-1">{k}</p>
                  <p className="text-xl font-bold text-gray-900">{v}</p>
                </div>
              ))}
            </div>
            <pre className="bg-gray-50 rounded-lg p-4 text-xs font-mono text-gray-700 overflow-x-auto">{JSON.stringify(viewLayout.seat_layout_json, null, 2)}</pre>
          </div>
        )}
      </Modal>
    </div>
  );
}
