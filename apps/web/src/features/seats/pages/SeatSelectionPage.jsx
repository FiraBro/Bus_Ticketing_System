import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { tripService } from '../../trips/services/tripService';
import { bookingService } from '../../bookings/services/bookingService';
import { Badge } from '../../../components/ui/Badge';
import { Spinner } from '../../../components/ui/Spinner';
import { ArrowLeft, ArrowRight, Clock, ShieldCheck, AlertCircle, Bus } from 'lucide-react';
import { fmt, fmtDate } from '../../../utils/helpers';

export function SeatSelectionPage() {
  const { toast, user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [trip, setTrip] = useState(location.state?.trip || null);
  const [selected, setSelected] = useState([]);
  const [locking, setLocking] = useState(false);
  const [loading, setLoading] = useState(!trip);

  useEffect(() => {
    async function loadTrip() {
      if (!trip && id) {
        setLoading(true);
        const fetched = await tripService.getTripById(id);
        if (fetched) {
          setTrip(fetched);
        } else {
          toast('Trip not found', 'error');
          navigate('/search');
        }
        setLoading(false);
      }
    }
    loadTrip();
  }, [id, trip]);

  if (loading || !trip) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-slate-400">
        <Spinner size={32} />
        <p className="text-xs font-semibold mt-3">Loading bus layout...</p>
      </div>
    );
  }

  const route = trip.route_id || trip.route;
  const bus = trip.bus_id || trip.bus;
  const depTime = trip.departure_time || trip.departure;
  const arrTime = trip.arrival_time || trip.arrival;

  // Determine physical layout
  const layout = bus?.seat_layout_json || { rows: 10, cols: 4, aisleAfter: 2 };
  const bookedSeats = (trip.bookedSeats || [2, 5, 12, 19]).map(String);

  const toggleSeat = (seatStr) => {
    if (bookedSeats.includes(seatStr)) return;
    setSelected((prev) =>
      prev.includes(seatStr) ? prev.filter((x) => x !== seatStr) : [...prev, seatStr]
    );
  };

  const handleLockSeats = async () => {
    if (!user) {
      toast('Please sign in to lock seats and proceed with booking', 'warning');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    if (selected.length === 0) {
      toast('Please select at least one seat to continue', 'warning');
      return;
    }

    setLocking(true);
    try {
      const tripIdentifier = trip._id || trip.id;
      const res = await bookingService.lockSeats(tripIdentifier, selected);
      toast(`${selected.length} seat(s) locked exclusively for 5 minutes!`, 'success');

      navigate('/passenger/checkout', {
        state: {
          trip,
          selectedSeats: selected,
          lockData: res.data?.locks || [],
          expiresAt: Date.now() + 5 * 60 * 1000,
        },
      });
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to lock seats. They may have just been claimed.', 'error');
    } finally {
      setLocking(false);
    }
  };

  // Build grid layout
  let seatCounter = 0;
  const gridRows = [];
  for (let r = 0; r < layout.rows; r++) {
    const cells = [];
    for (let c = 0; c < layout.cols; c++) {
      seatCounter++;
      const seatNumber = String(seatCounter);
      const isBooked = bookedSeats.includes(seatNumber);
      const isSelected = selected.includes(seatNumber);

      if (c === layout.aisleAfter) {
        cells.push(<div key={`aisle-${r}`} className="w-8 shrink-0 flex items-center justify-center text-[10px] text-slate-300 font-mono">||</div>);
      }

      cells.push(
        <button
          key={seatNumber}
          type="button"
          onClick={() => toggleSeat(seatNumber)}
          disabled={isBooked}
          title={isBooked ? `Seat ${seatNumber} (Booked)` : `Seat ${seatNumber} (Available)`}
          className={`w-11 h-11 rounded-xl text-xs font-bold flex flex-col items-center justify-center border-2 transition-all select-none cursor-pointer ${
            isBooked
              ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
              : isSelected
              ? 'bg-blue-700 text-white border-blue-800 shadow-md scale-105 shadow-blue-700/30'
              : 'bg-white text-slate-700 border-slate-300 hover:border-blue-500 hover:text-blue-700 hover:bg-blue-50'
          }`}
        >
          <span>{seatNumber}</span>
        </button>
      );
    }
    gridRows.push(
      <div key={`row-${r}`} className="flex gap-2 items-center justify-center">
        {cells}
      </div>
    );
  }

  const totalFare = selected.length * Number(trip.price);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <div>
          <button
            onClick={() => navigate('/search')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 mb-2 transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} /> Back to Search
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {route?.origin} → {route?.destination}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {bus?.name} · {fmt(depTime)} → {fmt(arrTime)} · {fmtDate(depTime)}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-slate-400 block font-semibold">Seat Fare</span>
          <span className="text-2xl font-extrabold text-blue-700 font-mono">₹{trip.price}</span>
        </div>
      </div>

      {/* Seat Map & Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_300px] gap-6 items-start">
        {/* Dynamic Bus Layout */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
          {/* Driver Front Cab */}
          <div className="w-full bg-slate-100 border border-slate-200 rounded-t-2xl rounded-b-lg py-2 text-center text-xs font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center justify-center gap-2">
            <Bus size={16} /> Driver Cab (Front)
          </div>

          {/* Seat Grid */}
          <div className="space-y-2.5 overflow-x-auto py-2">
            {gridRows}
          </div>

          {/* Seat States Legend */}
          <div className="flex flex-wrap justify-center gap-6 mt-8 pt-6 border-t border-slate-100 text-xs text-slate-600 font-semibold">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-md border-2 border-slate-300 bg-white" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-md border-2 border-blue-800 bg-blue-700" />
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-md border-2 border-amber-300 bg-amber-100" />
              <span>Locked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-md border-2 border-slate-200 bg-slate-100" />
              <span>Booked</span>
            </div>
          </div>
        </div>

        {/* Selected Seats Sidebar */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6 sticky top-24">
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Selected Seats ({selected.length})
            </h3>
            {selected.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No seats picked yet. Click on the map to choose.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selected.map((s) => (
                  <Badge key={s} color="blue" className="px-3 py-1 font-mono font-bold">
                    Seat {s}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {selected.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Base Fare ({selected.length} seat{selected.length > 1 ? 's' : ''})</span>
                <span className="font-mono font-semibold">₹{totalFare}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Tax & Service Fee</span>
                <span className="font-mono text-emerald-600 font-bold">₹0.00</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-100">
                <span>Total Amount</span>
                <span className="text-blue-700 text-lg font-mono">₹{totalFare}</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleLockSeats}
              disabled={locking || selected.length === 0}
              className="w-full py-3 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-700/20 cursor-pointer"
            >
              {locking ? (
                <>
                  <Spinner size={16} /> Locking Seats...
                </>
              ) : (
                <>
                  Lock Seats & Continue <ArrowRight size={16} />
                </>
              )}
            </button>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
              <span>Seats will be reserved for 5 minutes</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
