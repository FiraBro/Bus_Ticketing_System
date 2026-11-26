import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { bookingService } from '../../bookings/services/bookingService';
import { Ticket, Calendar, Compass, ArrowRight, ShieldCheck, Clock, CheckCircle } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { fmtDate } from '../../../utils/helpers';

export function PassengerDashboard() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function fetchBookings() {
      try {
        const data = await bookingService.getMyBookings();
        if (mounted) {
          setBookings(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (mounted) {
          setBookings([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }
    fetchBookings();
    return () => {
      mounted = false;
    };
  }, []);

  const bookingList = Array.isArray(bookings) ? bookings : [];
  const confirmedBookings = bookingList.filter((b) => b?.status === 'confirmed');
  const recentBooking = confirmedBookings[0] || bookingList[0];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-xs font-bold text-blue-300 uppercase tracking-widest block mb-1">
            Passenger Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-xs text-blue-200 mt-1">
            Manage your bus tickets, seat reservations, and boarding passes.
          </p>
        </div>
        <Link
          to="/search"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-md shadow-blue-600/30 transition-all"
        >
          <Compass size={15} /> Book a New Trip
        </Link>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Active Bookings
              </p>
              <p className="text-2xl font-black text-slate-900">{confirmedBookings.length}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Ticket size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Seat Lock Status
              </p>
              <p className="text-2xl font-black text-emerald-600">Active</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Total Trips Booked
              </p>
              <p className="text-2xl font-black text-slate-900">{bookings.length}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Calendar size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming / Recent Ticket Card */}
      {recentBooking ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-bold text-slate-900">Upcoming Journey</h2>
            <Link
              to="/passenger/bookings"
              className="text-xs font-semibold text-blue-700 hover:underline flex items-center gap-1"
            >
              View all bookings <ArrowRight size={13} />
            </Link>
          </div>

          <div className="bg-white border-2 border-blue-100 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-slate-900">
                  {recentBooking.trip?.route?.origin || 'Mumbai'} → {recentBooking.trip?.route?.destination || 'Pune'}
                </span>
                <Badge color={recentBooking.status === 'confirmed' ? 'emerald' : 'amber'}>
                  {recentBooking.status || 'confirmed'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500">
                Booked on {fmtDate(recentBooking.createdAt)} · Seats: {recentBooking.seats?.join(', ') || '1'}
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() =>
                  navigate('/passenger/ticket', {
                    state: { booking: recentBooking, trip: recentBooking.trip },
                  })
                }
                className="w-full sm:w-auto px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                View E-Ticket & QR
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-sm">
          <Ticket size={40} className="mx-auto text-slate-300 mb-3" />
          <h3 className="text-sm font-bold text-slate-800 mb-1">No journeys booked yet</h3>
          <p className="text-xs text-slate-500 mb-5 max-w-sm mx-auto">
            Find your next destination with direct route schedules and real-time seat locks.
          </p>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
          >
            <Compass size={14} /> Search Buses
          </Link>
        </div>
      )}
    </div>
  );
}
