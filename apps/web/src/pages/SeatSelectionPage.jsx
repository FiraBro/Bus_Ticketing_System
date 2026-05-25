import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { lockSeats } from '../services/tripService';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { fmt } from '../utils/helpers';

export function SeatSelectionPage() {
  const { toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const trip = location.state?.trip;

  const [selected, setSelected] = useState([]);
  const [locking, setLocking] = useState(false);

  if (!trip) {
    navigate('/search');
    return null;
  }

  const layout = trip.bus?.seat_layout_json || { rows: 10, cols: 4, aisleAfter: 2 };
  const bookedSeats = trip.bookedSeats || [];

  const toggleSeat = n => {
    if (bookedSeats.includes(n)) return;
    setSelected(s => s.includes(n) ? s.filter(x => x !== n) : [...s, n]);
  };

  const handleLock = async () => {
    if (!selected.length) {
      toast('Select at least one seat', 'warning');
      return;
    }
    setLocking(true);
    const lockInfo = await lockSeats(trip.id, selected);
    setLocking(false);
    navigate('/passenger-details', { state: { trip, selectedSeats: selected, lockInfo } });
  };

  let seatNum = 0;
  const rows = [];
  for (let r = 0; r < layout.rows; r++) {
    const cells = [];
    for (let c = 0; c < layout.cols; c++) {
      seatNum++;
      const n = seatNum;
      const isBooked = bookedSeats.includes(n);
      const isSel = selected.includes(n);

      if (c === layout.aisleAfter) cells.push(<div key={`a${r}`} className="w-6" />);
      cells.push(
        <button key={n} onClick={() => toggleSeat(n)} title={isBooked ? 'Booked' : `Seat ${n}`}
          className={`w-10 h-10 rounded-lg text-xs font-semibold flex items-center justify-center border-2 transition-all select-none
            ${isBooked ? 'bg-gray-100 text-gray-300 border-gray-200 cursor-not-allowed' :
              isSel ? 'bg-blue-600 text-white border-blue-700 scale-105 shadow-md' :
                'bg-gray-100 text-gray-500 border-gray-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-400 hover:scale-105 cursor-pointer'}`}>
          {n}
        </button>
      );
    }
    rows.push(<div key={r} className="flex gap-1.5 mb-1.5">{cells}</div>);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <button onClick={() => navigate('/search')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-3 transition-colors">
          <ArrowLeft size={15} />Back to results
        </button>
        <h1 className="text-2xl font-bold text-gray-900">{trip.route?.origin} → {trip.route?.destination}</h1>
        <p className="text-sm text-gray-400 mt-1">{trip.bus?.name} · {fmt(trip.departure)} → {fmt(trip.arrival)} · ₹{trip.price}/seat</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-6 items-start">
        <div className="bg-gray-50 border-2 border-gray-200 rounded-2xl p-6">
          <div className="bg-gray-200 rounded-t-[30px] rounded-b-lg h-10 flex items-center justify-center text-xs font-bold text-gray-500 tracking-widest mb-4">DRIVER 🚌 FRONT</div>
          {rows}
          <div className="flex gap-5 mt-4 text-xs text-gray-500">
            {[['bg-gray-100 border-gray-200', 'Available'], ['bg-blue-600 border-blue-700', 'Selected'], ['bg-gray-100 border-gray-200 opacity-50', 'Booked']].map(([cls, label]) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={`w-5 h-5 rounded border-2 ${cls}`} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="sticky top-20">
          <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-4">
            <div>
              <p className="text-xs text-gray-400 mb-2">Selected seats</p>
              {selected.length === 0 ? <p className="text-sm text-gray-300">No seats selected</p> : (
                <div className="flex flex-wrap gap-1.5">
                  {selected.map(s => <Badge key={s} color="blue" className="text-sm px-2.5 py-1">Seat {s}</Badge>)}
                </div>
              )}
            </div>
            {selected.length > 0 && (
              <div className="border-t border-gray-100 pt-3">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Seats ({selected.length})</span>
                  <span>₹{trip.price} × {selected.length}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-gray-900 mt-2">
                  <span>Total</span>
                  <span>₹{trip.price * selected.length}</span>
                </div>
              </div>
            )}
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 text-xs text-amber-700 flex gap-2">
              <Clock size={13} className="shrink-0 mt-0.5" />
              <span>Seats held for <strong>5 minutes</strong> after locking</span>
            </div>
            <button onClick={handleLock} disabled={!selected.length || locking} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-medium rounded-lg flex items-center justify-center gap-2 text-sm transition-colors">
              {locking ? <Spinner size={17} /> : <>Lock seats & proceed <ArrowRight size={15} /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
