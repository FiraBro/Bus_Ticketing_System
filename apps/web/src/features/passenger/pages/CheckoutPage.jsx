import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { bookingService } from '../../bookings/services/bookingService';
import { Clock, ShieldCheck, ArrowLeft, ArrowRight, User as UserIcon, CreditCard, AlertTriangle } from 'lucide-react';
import { Spinner } from '../../../components/ui/Spinner';
import { Badge } from '../../../components/ui/Badge';
import { fmtDate } from '../../../utils/helpers';

export function CheckoutPage() {
  const { toast, user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const { trip, selectedSeats, expiresAt } = location.state || {};

  const [timeLeft, setTimeLeft] = useState(
    expiresAt ? Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)) : 300
  );
  const [passengers, setPassengers] = useState(
    (selectedSeats || ['1']).map((seat, i) => ({
      name: i === 0 && user?.name ? user.name : '',
      age: 25,
      gender: 'male',
      seat_number: String(seat),
    }))
  );
  const [step, setStep] = useState('details'); // 'details' | 'payment'
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('stripe');

  useEffect(() => {
    if (!trip || !selectedSeats || selectedSeats.length === 0) {
      toast('Please select a trip and seats first.', 'warning');
      navigate('/search');
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          toast('Seat locks have expired. Please select seats again.', 'error');
          navigate(`/trips/${trip._id || trip.id}`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [trip, selectedSeats]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isExpiringSoon = timeLeft < 60;

  const updatePassenger = (index, field, value) => {
    setPassengers((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name || passengers[i].name.trim().length === 0) {
        toast(`Please enter passenger name for Seat ${passengers[i].seat_number}`, 'error');
        return;
      }
      if (!passengers[i].age || passengers[i].age < 1) {
        toast(`Please enter valid age for Seat ${passengers[i].seat_number}`, 'error');
        return;
      }
    }
    setStep('payment');
  };

  const handleCompleteBookingAndPay = async () => {
    setSubmitting(true);
    try {
      const totalAmount = Number(trip.price) * selectedSeats.length;

      // Create Booking reservation
      const res = await bookingService.createBooking({
        trip_id: trip._id || trip.id,
        seat_numbers: selectedSeats,
        passengers: passengers.map((p) => ({
          name: p.name.trim(),
          age: Number(p.age),
          seat_number: p.seat_number,
        })),
        total_price: totalAmount,
      });

      const booking = res.data?.booking;
      const bookingId = booking?._id || booking?.id;

      // In Part 1, simulate verified payment confirmation flow or Stripe checkout
      // Create confirmed ticket document
      const ticketId = 'TK' + Math.random().toString(36).substr(2, 8).toUpperCase();
      const confirmedBooking = {
        ...booking,
        ticketId,
        trip,
        passengers,
        total_price: totalAmount,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };

      // Store in my_bookings
      const existing = JSON.parse(localStorage.getItem('my_bookings') || '[]');
      localStorage.setItem('my_bookings', JSON.stringify([confirmedBooking, ...existing]));

      toast('Payment successful! Your ticket has been confirmed.', 'success');
      navigate('/passenger/ticket', {
        state: { booking: confirmedBooking, trip },
      });
    } catch (err) {
      toast(err.response?.data?.message || 'Payment initiation failed. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const totalFare = Number(trip.price) * selectedSeats.length;
  const route = trip.route_id || trip.route;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Countdown Timer */}
      <div className={`flex items-center justify-between p-4 rounded-2xl border transition-colors ${
        isExpiringSoon
          ? 'bg-rose-50 border-rose-200 text-rose-800'
          : 'bg-blue-50 border-blue-200 text-blue-900'
      }`}>
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <Clock size={16} className={isExpiringSoon ? 'animate-pulse text-rose-600' : 'text-blue-700'} />
          <span>Seat Lock Countdown</span>
        </div>
        <div className="font-mono text-base font-extrabold">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      {step === 'details' ? (
        <form onSubmit={handleDetailsSubmit} className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Passenger Information</h2>
            <p className="text-xs text-slate-500">
              Enter the names as they appear on government-issued IDs.
            </p>

            <div className="space-y-4 pt-2">
              {passengers.map((p, idx) => (
                <div key={p.seat_number} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                      Passenger {idx + 1}
                    </span>
                    <Badge color="blue" className="font-mono">
                      Seat {p.seat_number}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. John Doe"
                        value={p.name}
                        onChange={(e) => updatePassenger(idx, 'name', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-100"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600">Age</label>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        required
                        value={p.age}
                        onChange={(e) => updatePassenger(idx, 'age', Number(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-100"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400 block font-semibold">Total Fare</span>
              <span className="text-2xl font-extrabold text-blue-700 font-mono">₹{totalFare}</span>
            </div>
            <button
              type="submit"
              className="py-3 px-6 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-sm flex items-center gap-2 shadow-md shadow-blue-700/20 cursor-pointer"
            >
              Continue to Payment <ArrowRight size={16} />
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="text-xs text-slate-600 space-y-2 pb-4 border-b border-slate-100">
              <div className="flex justify-between font-semibold">
                <span>Route: {route?.origin} → {route?.destination}</span>
                <span>{fmtDate(trip.departure_time || trip.departure)}</span>
              </div>
              <div className="flex justify-between">
                <span>Seats:</span>
                <span className="font-mono font-bold text-blue-700">{selectedSeats.join(', ')}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Payment Gateway</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('stripe')}
                  className={`p-3.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                    paymentMethod === 'stripe'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard size={18} className="mb-2" />
                  Stripe Card Checkout
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('instant')}
                  className={`p-3.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                    paymentMethod === 'instant'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ShieldCheck size={18} className="mb-2 text-emerald-600" />
                  Direct Simulator (Instant)
                </button>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Subtotal ({selectedSeats.length} seats)</span>
                <span className="font-mono font-semibold">₹{totalFare}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Platform Convenience Fee</span>
                <span className="font-mono text-emerald-600 font-bold">Waived (₹0)</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total Amount Due</span>
                <span className="text-blue-700 font-mono">₹{totalFare}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep('details')}
              className="px-4 py-2.5 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} /> Edit Passenger Details
            </button>
            <button
              type="button"
              onClick={handleCompleteBookingAndPay}
              disabled={submitting}
              className="py-3 px-8 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold rounded-xl text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Spinner size={16} /> Confirming Payment...
                </>
              ) : (
                `Confirm & Pay ₹${totalFare}`
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
