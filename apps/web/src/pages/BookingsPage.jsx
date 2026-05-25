import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useQuery } from '../hooks/useQuery';
import { useMutation } from '../hooks/useMutation';
import { getBookings, cancelBooking } from '../services/bookingService';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { Modal } from '../components/ui/Modal';
import { Spinner } from '../components/ui/Spinner';
import { Ticket } from 'lucide-react';
import { fmtDate } from '../utils/helpers';

export function BookingsPage() {
  const { user, toast } = useApp();
  const navigate = useNavigate();
  const { data: bookings, loading, refetch } = useQuery(['bookings', user?.id], () => getBookings(user?.id));
  const { mutate: cancel, loading: cancelling } = useMutation(({ id }) => cancelBooking(id));
  const [cancelId, setCancelId] = useState(null);

  const handleCancel = async () => {
    await cancel({ id: cancelId });
    setCancelId(null);
    toast('Booking cancelled', 'success');
    refetch();
  };

  const statusColor = { confirmed: 'green', cancelled: 'red', pending: 'amber' };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My bookings</h1>
        <p className="text-sm text-gray-400 mt-1">View and manage your bus ticket bookings</p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
      ) : bookings?.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Ticket size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium mb-3">No bookings yet</p>
          <button onClick={() => navigate('/search')} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            Search trips
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {bookings?.map(b => (
            <div key={b.id} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-semibold text-base text-gray-900">{b.route?.origin} → {b.route?.destination}</span>
                    <Badge color={statusColor[b.status] || 'gray'}>{b.status}</Badge>
                  </div>
                  <p className="text-xs text-gray-400 mb-1">Booking ID: <span className="font-mono text-gray-600">{b.id}</span></p>
                  <p className="text-sm text-gray-600 mb-1">{b.passengers?.map(p => p.name).join(', ')} · Seats: {b.passengers?.map(p => p.seat).join(', ')}</p>
                  <p className="text-xs text-gray-400">Booked on {fmtDate(b.createdAt)}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-bold text-gray-900">₹{b.totalAmount}</p>
                  {b.status === 'confirmed' && (
                    <button onClick={() => setCancelId(b.id)} className="mt-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded-lg transition-colors">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!cancelId} onClose={() => setCancelId(null)} title="Cancel booking"
        footer={
          <>
            <button onClick={() => setCancelId(null)} className="px-4 py-2 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors">Keep booking</button>
            <button onClick={handleCancel} disabled={cancelling} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
              {cancelling ? <Spinner size={15} /> : 'Yes, cancel'}
            </button>
          </>
        }>
        <p className="text-gray-600 text-sm">Are you sure you want to cancel this booking? This action cannot be undone.</p>
      </Modal>
    </div>
  );
}
