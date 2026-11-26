import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { bookingService } from '../../bookings/services/bookingService';
import { Ticket, ArrowRight, XCircle, AlertCircle, Compass } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Modal } from '../../../components/ui/Modal';
import { Spinner } from '../../../components/ui/Spinner';
import { fmtDate } from '../../../utils/helpers';

export function MyBookingsPage() {
  const { toast } = useApp();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelModalId, setCancelModalId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const fetchBookings = async () => {
    setLoading(true);
    const list = await bookingService.getMyBookings();
    setBookings(list);
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelModalId) return;
    setCancelling(true);
    try {
      await bookingService.cancelBooking(cancelModalId);
      toast('Booking cancelled successfully and seats released.', 'success');
      setCancelModalId(null);
      await fetchBookings();
    } catch (err) {
      toast('Failed to cancel booking. Please try again.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  const statusColors = {
    confirmed: 'emerald',
    pending: 'amber',
    cancelled: 'red',
    failed: 'red',
    expired: 'gray',
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review your trip reservations, download tickets, or cancel bookings.
          </p>
        </div>
        <Link
          to="/search"
          className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl transition-colors"
        >
          Book Another Trip
        </Link>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400">
          <Spinner size={32} />
          <p className="text-xs font-semibold mt-3">Loading your bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-sm">
          <Ticket size={44} className="mx-auto text-slate-300 mb-3" />
          <h3 className="text-base font-bold text-slate-800 mb-1">No bookings found</h3>
          <p className="text-xs text-slate-500 mb-6">
            You have not booked any bus journeys yet.
          </p>
          <Link
            to="/search"
            className="inline-flex px-5 py-2.5 bg-blue-700 text-white text-xs font-bold rounded-xl hover:bg-blue-800 transition-colors"
          >
            Explore Bus Schedules
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const bookingId = b.id || b._id;
            const route = b.trip?.route_id || b.trip?.route;
            const bus = b.trip?.bus_id || b.trip?.bus;

            return (
              <div
                key={bookingId}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {route?.origin || 'Mumbai'} → {route?.destination || 'Pune'}
                    </h3>
                    <Badge color={statusColors[b.status] || 'blue'} className="capitalize">
                      {b.status}
                    </Badge>
                  </div>
                  <div className="text-xs text-slate-500 space-y-0.5">
                    <p>
                      Booking ID: <span className="font-mono text-slate-800 font-semibold">{bookingId}</span>
                    </p>
                    <p>
                      Seats: <span className="font-mono font-bold text-blue-700">{b.seats?.join(', ')}</span>
                      {b.passengers?.length > 0 && ` · Passengers: ${b.passengers.map((p) => p.name).join(', ')}`}
                    </p>
                    <p>Booked on {fmtDate(b.createdAt)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Fare</span>
                    <span className="text-lg font-black text-slate-900 font-mono">
                      ₹{b.total_price || b.totalAmount}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {b.status === 'confirmed' && (
                      <>
                        <button
                          onClick={() =>
                            navigate('/passenger/ticket', {
                              state: { booking: b, trip: b.trip },
                            })
                          }
                          className="px-3 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          View Ticket
                        </button>
                        <button
                          onClick={() => setCancelModalId(bookingId)}
                          className="px-3 py-2 border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Modal */}
      <Modal
        open={Boolean(cancelModalId)}
        onClose={() => setCancelModalId(null)}
        title="Confirm Booking Cancellation"
        footer={
          <>
            <button
              onClick={() => setCancelModalId(null)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Keep Booking
            </button>
            <button
              onClick={handleConfirmCancel}
              disabled={cancelling}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer"
            >
              {cancelling ? <Spinner size={14} /> : 'Yes, Cancel & Release Seats'}
            </button>
          </>
        }
      >
        <p className="text-xs text-slate-600 leading-relaxed">
          Are you sure you want to cancel this booking? Upon cancellation, your reserved seats will be released immediately for other passengers according to cancellation policy rules.
        </p>
      </Modal>
    </div>
  );
}
