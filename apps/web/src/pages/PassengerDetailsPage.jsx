import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { createBooking } from '../services/bookingService';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { ArrowLeft, ArrowRight, Check, Wallet, Shield } from 'lucide-react';
import { fmtDate, sleep } from '../utils/helpers';

export function PassengerDetailsPage() {
  const { toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const { trip, selectedSeats, lockInfo } = location.state || {};

  const [passengers, setPassengers] = useState(selectedSeats?.map(s => ({ seat: s, name: '', age: '', gender: 'male' })) || []);
  const [payStep, setPayStep] = useState(false);
  const [paying, setPaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!lockInfo) return;
    const remaining = Math.max(0, Math.floor((lockInfo.expiresAt - Date.now()) / 1000));
    setTimeLeft(remaining);
    const iv = setInterval(() => setTimeLeft(t => {
      if (t <= 1) { clearInterval(iv); setExpired(true); return 0; }
      return t - 1;
    }), 1000);
    return () => clearInterval(iv);
  }, [lockInfo]);

  useEffect(() => {
    if (expired) {
      toast('Seat lock expired!', 'error');
      setTimeout(() => navigate('/search'), 2000);
    }
  }, [expired, navigate, toast]);

  if (!trip) {
    navigate('/search');
    return null;
  }

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const isUrgent = timeLeft < 60;

  const handlePay = async () => {
    if (passengers.some(p => !p.name.trim())) {
      toast('Fill all passenger names', 'error');
      return;
    }
    setPaying(true);
    await sleep(1000);
    const booking = await createBooking({
      tripId: trip.id,
      routeId: trip.routeId,
      userId: 'U001',
      passengers: passengers.map(p => ({ name: p.name, seat: p.seat })),
      totalAmount: trip.price * selectedSeats.length
    });
    setPaying(false);
    toast('Payment successful! 🎉', 'success');
    navigate('/ticket', { state: { booking, trip } });
  };

  const steps = ['Passengers', 'Payment', 'Confirm'];

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <button onClick={() => navigate('/seat-selection', { state: { trip } })} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-3 transition-colors">
          <ArrowLeft size={15} />Back to seats
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Passenger details</h1>
      </div>

      <div className={`${isUrgent ? 'bg-gradient-to-r from-red-600 to-red-700' : 'bg-gradient-to-r from-blue-600 to-blue-700'} text-white rounded-xl px-6 py-4 flex items-center gap-4 mb-5 transition-all`}>
        <div className="flex-1">
          <p className="text-xs opacity-80 mb-1">Time remaining</p>
          <div className="font-mono text-3xl font-medium tracking-widest">{mins}:{secs}</div>
          <div className="mt-2 bg-white/20 rounded-full h-1 overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-1000" style={{ width: `${((300 - timeLeft) / 300) * 100}%` }} />
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs opacity-75">Seats locked</p>
          <p className="font-semibold">{selectedSeats?.join(', ')}</p>
        </div>
      </div>

      {expired && <div className="bg-red-50 border border-red-300 rounded-lg p-4 mb-4 text-red-600 font-medium text-center">⏰ Session expired. Redirecting...</div>}

      <div className="flex items-center mb-7">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            {i > 0 && <div className={`flex-1 h-0.5 ${payStep && i <= 1 ? 'bg-emerald-500' : 'bg-gray-200'} mx-1`} />}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${payStep && i === 0 ? 'bg-emerald-500 text-white' : i === (payStep ? 1 : 0) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'}`}>
                {payStep && i === 0 ? <Check size={14} /> : i + 1}
              </div>
              <span className="text-xs text-gray-400 mt-1">{s}</span>
            </div>
          </div>
        ))}
      </div>

      {!payStep ? (
        <div className="flex flex-col gap-4">
          {passengers.map((p, i) => (
            <div key={p.seat} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center gap-2 font-semibold mb-4">
                <Badge color="blue">Seat {p.seat}</Badge>Passenger {i + 1}
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3 flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-600">Full name *</label>
                  <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all" placeholder="e.g. Rahul Sharma" value={p.name} onChange={e => setPassengers(ps => ps.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-600">Age</label>
                  <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" type="number" min="1" max="120" placeholder="25" value={p.age} onChange={e => setPassengers(ps => ps.map((x, j) => j === i ? { ...x, age: e.target.value } : x))} />
                </div>
                <div className="col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-gray-600">Gender</label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" value={p.gender} onChange={e => setPassengers(ps => ps.map((x, j) => j === i ? { ...x, gender: e.target.value } : x))}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Fare ({selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''})</span>
              <span>₹{trip.price} × {selectedSeats.length} = ₹{trip.price * selectedSeats.length}</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-gray-900 mt-2">
              <span>Total amount</span>
              <span className="text-blue-600">₹{trip.price * selectedSeats.length}</span>
            </div>
          </div>
          <button onClick={() => setPayStep(true)} disabled={expired} className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors">
            Continue to payment <ArrowRight size={17} />
          </button>
        </div>
      ) : (
        <div>
          <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
            <h3 className="font-semibold text-base mb-4">Order summary</h3>
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>{trip.route?.origin} → {trip.route?.destination}</span>
              <span>{fmtDate(trip.departure)}</span>
            </div>
            {passengers.map(p => (
              <div key={p.seat} className="flex justify-between text-sm py-2 border-b border-gray-100">
                <span>{p.name || 'Passenger'} <span className="text-gray-400">(Seat {p.seat})</span></span>
                <span>₹{trip.price}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-lg mt-3">
              <span>Total</span>
              <span>₹{trip.price * selectedSeats.length}</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5 mb-4">
            <h3 className="font-semibold text-base mb-4 flex items-center gap-2">
              <Wallet size={17} className="text-blue-600" />Payment method
            </h3>
            <div className="flex gap-2 mb-4">
              {['Credit Card', 'UPI', 'Net Banking'].map(m => (
                <div key={m} className={`flex-1 border-2 rounded-lg p-2.5 text-center text-xs font-medium cursor-pointer transition-colors ${m === 'Credit Card' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
                  {m}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="col-span-2 flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">Card number</label>
                <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" placeholder="4242 4242 4242 4242" maxLength={19} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">Expiry</label>
                <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" placeholder="MM/YY" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-600">CVV</label>
                <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition-all" placeholder="•••" maxLength={4} />
              </div>
            </div>
            <p className="text-xs text-gray-400 flex items-center gap-1.5">
              <Shield size={13} className="text-emerald-500" />Payments encrypted & processed securely via Stripe
            </p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setPayStep(false)} className="px-5 py-2.5 border border-gray-200 hover:bg-gray-50 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors">
              <ArrowLeft size={15} />Back
            </button>
            <button onClick={handlePay} disabled={paying || expired} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-medium rounded-lg flex items-center justify-center gap-2 text-sm transition-colors">
              {paying ? <><Spinner size={17} />Processing...</> : <>Pay ₹{trip.price * selectedSeats.length} <Check size={17} /></>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
