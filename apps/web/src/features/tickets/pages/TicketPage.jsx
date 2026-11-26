import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Download, ArrowRight, Bus, MapPin, Calendar, Clock, QrCode } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { fmt, fmtDate } from '../../../utils/helpers';

export function TicketPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { booking, trip } = location.state || {};

  if (!booking || !trip) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">No ticket details found</h2>
        <p className="text-xs text-slate-500">Please choose a valid booking from your account.</p>
        <Link
          to="/passenger/bookings"
          className="inline-flex px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-lg"
        >
          Go to My Bookings
        </Link>
      </div>
    );
  }

  const route = trip.route_id || trip.route;
  const bus = trip.bus_id || trip.bus;
  const depTime = trip.departure_time || trip.departure;
  const arrTime = trip.arrival_time || trip.arrival;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Confirmation Banner */}
      <div className="text-center space-y-2">
        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 size={32} />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">E-Ticket Confirmed!</h1>
        <p className="text-xs text-slate-500">
          Payment confirmed. Your seat reservation is permanent and verified.
        </p>
      </div>

      {/* Modern Navy Boarding Pass */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl overflow-hidden shadow-xl">
        {/* Navy Header Card */}
        <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-950 text-white p-6 sm:p-8">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <Bus size={18} />
              </div>
              <span className="font-extrabold text-base tracking-wide">RouteRider Boarding Pass</span>
            </div>
            <Badge color="emerald" className="font-mono uppercase tracking-wider text-[10px]">
              Confirmed & Paid
            </Badge>
          </div>

          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] uppercase font-bold text-blue-300 block mb-0.5">Origin</span>
              <p className="text-2xl font-black">{route?.origin}</p>
              <p className="text-xs text-blue-200 mt-1 font-mono">{fmt(depTime)}</p>
            </div>
            <div className="text-center px-4">
              <ArrowRight size={22} className="text-blue-300 mx-auto" />
              <span className="text-[10px] text-blue-300 font-mono block mt-1">{route?.duration || 'Express'}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-blue-300 block mb-0.5">Destination</span>
              <p className="text-2xl font-black">{route?.destination}</p>
              <p className="text-xs text-blue-200 mt-1 font-mono">{fmt(arrTime)}</p>
            </div>
          </div>
        </div>

        {/* Perforated Divider */}
        <div className="relative flex items-center bg-white py-1">
          <div className="w-5 h-8 bg-slate-50 rounded-r-full border-r-2 border-slate-200 -ml-1" />
          <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-2" />
          <div className="w-5 h-8 bg-slate-50 rounded-l-full border-l-2 border-slate-200 -mr-1" />
        </div>

        {/* Ticket Details Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Booking ID</span>
              <span className="font-mono font-bold text-slate-800">{booking.id || booking._id}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Ticket Code</span>
              <span className="font-mono font-bold text-slate-800">{booking.ticketId || 'TKT-89421'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Bus Type</span>
              <span className="font-bold text-slate-800">{bus?.type || 'AC'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Travel Date</span>
              <span className="font-bold text-slate-800">{fmtDate(depTime)}</span>
            </div>
          </div>

          {/* Passenger & Seats List */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2">
              Assigned Passengers
            </h4>
            <div className="space-y-2">
              {(booking.passengers || []).map((p, i) => (
                <div key={i} className="flex justify-between items-center text-xs p-2.5 bg-slate-50 rounded-xl">
                  <span className="font-bold text-slate-800">{p.name} (Age: {p.age})</span>
                  <Badge color="blue" className="font-mono font-bold">
                    Seat {p.seat_number || p.seat}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* QR Verification Code */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Amount Paid</span>
              <span className="text-2xl font-black text-emerald-600 font-mono">
                ₹{booking.total_price || booking.totalAmount}
              </span>
              <span className="text-[10px] text-slate-400 block mt-1">Verified Digital E-Pass</span>
            </div>

            {/* Stylized QR Code Box */}
            <div className="w-24 h-24 bg-slate-50 border-2 border-slate-200 rounded-2xl flex flex-col items-center justify-center p-2 text-center text-slate-700">
              <QrCode size={48} className="text-slate-900" />
              <span className="text-[8px] font-mono mt-1 font-bold text-slate-500">SCAN TO VERIFY</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => window.print()}
          className="flex-1 py-3 border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Download size={15} /> Print / Save PDF
        </button>
        <button
          onClick={() => navigate('/passenger/bookings')}
          className="flex-1 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm"
        >
          Go to My Bookings
        </button>
      </div>
    </div>
  );
}
