import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Check, Bus, ArrowRight, Download } from 'lucide-react';
import { fmt, fmtDate } from '../utils/helpers';

function QRCode() {
  const cells = Array.from({ length: 49 }, () => Math.random() > 0.5);
  return (
    <div className="w-24 h-24 border-2 border-gray-200 rounded-lg overflow-hidden p-2">
      <div className="grid gap-0.5" style={{ gridTemplateColumns: 'repeat(7,1fr)' }}>
        {cells.map((v, i) => <div key={i} className={`aspect-square rounded-[1px] ${v ? 'bg-gray-900' : 'bg-transparent'}`} />)}
      </div>
    </div>
  );
}

export function TicketPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { booking, trip } = location.state || {};

  if (!booking || !trip) {
    navigate('/search');
    return null;
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-6">
        <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
          <Check size={28} className="text-emerald-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Booking confirmed!</h1>
        <p className="text-sm text-gray-400">Your tickets have been booked successfully</p>
      </div>

      <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden">
        <div className="bg-blue-600 text-white p-6">
          <div className="flex items-center gap-2 mb-4"><Bus size={20} /><span className="font-bold text-lg">RouteRider</span></div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-xs text-blue-200 mb-1">FROM</p>
              <p className="text-2xl font-bold">{trip.route?.origin}</p>
              <p className="text-sm text-blue-200">{fmt(trip.departure)}</p>
            </div>
            <div className="text-center text-blue-300">
              <ArrowRight size={22} />
              <p className="text-xs mt-1">{trip.route?.duration}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-blue-200 mb-1">TO</p>
              <p className="text-2xl font-bold">{trip.route?.destination}</p>
              <p className="text-sm text-blue-200">{fmt(trip.arrival)}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center -mx-0">
          <div className="w-4 h-8 bg-gray-50 rounded-r-full border-r-2 border-b-2 border-t-2 border-dashed border-gray-200" />
          <div className="flex-1 border-t-2 border-dashed border-gray-200" />
          <div className="w-4 h-8 bg-gray-50 rounded-l-full border-l-2 border-b-2 border-t-2 border-dashed border-gray-200" />
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-4 mb-5">
            {[['Booking ID', booking.id, 'mono'], ['Ticket ID', booking.ticketId, 'mono'], ['Bus', trip.bus?.name, ''], ['Date', fmtDate(trip.departure), '']].map(([k, v, cls]) => (
              <div key={k}>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">{k}</p>
                <p className={`text-sm font-medium ${cls === 'mono' ? 'font-mono text-xs' : ''}`}>{v}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4 mb-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Passengers</p>
            {booking.passengers.map((p, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm font-medium">{p.name}</span>
                <Badge color="blue">Seat {p.seat}</Badge>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Amount paid</p>
              <p className="text-2xl font-bold text-emerald-600">₹{booking.totalAmount}</p>
            </div>
            <QRCode />
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-5">
        <button className="flex-1 py-2.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-medium flex items-center justify-center gap-1.5 transition-colors">
          <Download size={15} />Download PDF
        </button>
        <button onClick={() => navigate('/bookings')} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
          View all bookings
        </button>
      </div>
    </div>
  );
}
