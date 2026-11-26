import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { tripService } from '../services/tripService';
import { CITIES } from '../../../constants';
import { Search, Filter, Clock, ArrowRight, User as UserIcon, Bus, Calendar, RotateCcw } from 'lucide-react';
import { Spinner } from '../../../components/ui/Spinner';
import { Badge } from '../../../components/ui/Badge';
import { fmt, fmtDate } from '../../../utils/helpers';

export function SearchResultsPage() {
  const { toast, user } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const initialSearch = location.state?.search || {
    origin: '',
    destination: '',
    date: new Date().toISOString().split('T')[0],
  };

  const [search, setSearch] = useState(initialSearch);
  const [busType, setBusType] = useState('');
  const [maxPrice, setMaxPrice] = useState(2500);
  const [timeWindow, setTimeWindow] = useState('');
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const results = await tripService.searchTrips({
        origin: search.origin,
        destination: search.destination,
        date: search.date,
        busType: busType || undefined,
        maxPrice: maxPrice || undefined,
        departureTimeWindow: timeWindow || undefined,
      });

      // Filter locally for instant reactivity
      let filtered = results;
      if (busType) {
        filtered = filtered.filter(
          (t) => (t.bus_id?.type || t.bus?.type) === busType
        );
      }
      filtered = filtered.filter((t) => Number(t.price) <= maxPrice);

      setTrips(filtered);
    } catch (err) {
      toast('Failed to load trips. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [busType, maxPrice, timeWindow]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTrips();
  };

  const handleSelectTrip = (trip) => {
    navigate(`/trips/${trip.id || trip._id}`, { state: { trip } });
  };

  return (
    <div className="space-y-6">
      {/* Search Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 uppercase">From</label>
            <select
              value={search.origin}
              onChange={(e) => setSearch({ ...search, origin: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 text-white font-medium px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">All Origins</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 uppercase">To</label>
            <select
              value={search.destination}
              onChange={(e) => setSearch({ ...search, destination: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 text-white font-medium px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">All Destinations</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-300 uppercase">Travel Date</label>
            <input
              type="date"
              value={search.date}
              onChange={(e) => setSearch({ ...search, date: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 text-white font-medium px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-blue-600/30"
            >
              <Search size={16} /> Update Search
            </button>
          </div>
        </form>
      </div>

      {/* Main Results Layout with Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Filter Sidebar */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Filter size={18} className="text-blue-600" />
              <span>Filters</span>
            </div>
            <button
              onClick={() => {
                setBusType('');
                setMaxPrice(2500);
                setTimeWindow('');
              }}
              className="text-xs text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>

          {/* Bus Type */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Bus Type
            </label>
            <div className="flex flex-col gap-1.5">
              {[
                { id: '', label: 'All Bus Types' },
                { id: 'AC', label: 'AC Luxury' },
                { id: 'sleeper', label: 'Sleeper' },
                { id: 'seater', label: 'Semi-Seater' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setBusType(t.id)}
                  className={`text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    busType === t.id
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Max Fare */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Max Ticket Fare
              </label>
              <span className="text-xs font-bold text-blue-700 font-mono">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min="300"
              max="2500"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          {/* Time Window */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Departure Window
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'morning', label: 'Morning (6-12)' },
                { id: 'afternoon', label: 'Afternoon (12-18)' },
                { id: 'evening', label: 'Night (18-24)' },
              ].map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setTimeWindow(timeWindow === w.id ? '' : w.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-all ${
                    timeWindow === w.id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Trips List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-base font-bold text-slate-900">
              {loading ? 'Finding scheduled buses...' : `${trips.length} Available Buses Found`}
            </h2>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400">
              <Spinner size={32} />
              <p className="text-xs font-semibold mt-3">Connecting to reservation engine...</p>
            </div>
          ) : trips.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-sm">
              <Bus size={40} className="mx-auto text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-800 mb-1">No scheduled trips found</h3>
              <p className="text-xs text-slate-500 mb-6">
                Try selecting different cities or clearing the bus type and fare filters.
              </p>
              <button
                onClick={() => {
                  setSearch({ origin: '', destination: '', date: new Date().toISOString().split('T')[0] });
                  setBusType('');
                  setMaxPrice(2500);
                  setTimeWindow('');
                }}
                className="px-4 py-2 bg-blue-700 text-white text-xs font-bold rounded-lg hover:bg-blue-800 transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            trips.map((trip) => {
              const route = trip.route_id || trip.route;
              const bus = trip.bus_id || trip.bus;
              const tripId = trip._id || trip.id;
              const depTime = trip.departure_time || trip.departure;
              const arrTime = trip.arrival_time || trip.arrival;

              return (
                <div
                  key={tripId}
                  onClick={() => handleSelectTrip(trip)}
                  className="bg-white border border-slate-200/80 rounded-2xl p-6 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                          <Bus size={20} />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {bus?.name || `Vehicle ${bus?.code || 'Volvo 9400'}`}
                          </h3>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Badge color={bus?.type === 'sleeper' ? 'purple' : 'blue'}>
                              {bus?.type || 'AC'}
                            </Badge>
                            <span>·</span>
                            <span>{bus?.operator || 'RouteRider Partner'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div className="flex items-center gap-4 pt-1">
                        <div>
                          <p className="text-lg font-bold text-slate-900">{fmt(depTime)}</p>
                          <p className="text-xs font-semibold text-slate-500">{route?.origin}</p>
                        </div>
                        <div className="flex flex-col items-center px-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {route?.duration || 'Direct'}
                          </span>
                          <div className="w-16 h-px bg-slate-300 relative my-1">
                            <ArrowRight size={12} className="absolute right-0 -top-1.5 text-slate-400" />
                          </div>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-slate-900">{fmt(arrTime)}</p>
                          <p className="text-xs font-semibold text-slate-500">{route?.destination}</p>
                        </div>
                      </div>

                      {route?.stops?.length > 0 && (
                        <p className="text-[11px] text-slate-400">
                          Via: {route.stops.map((s) => s.name || s).join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="text-left sm:text-right w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 flex sm:flex-col justify-between items-center sm:items-end">
                      <div>
                        <span className="text-xs text-slate-400 block">Starting at</span>
                        <span className="text-2xl font-extrabold text-blue-700">₹{trip.price}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTrip(trip);
                        }}
                        className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                      >
                        Select Seats <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
