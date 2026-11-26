import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { tripService } from '../services/tripService';
import { CITIES } from '../../../constants';
import {
  Search,
  SlidersHorizontal,
  ArrowRight,
  ArrowLeftRight,
  Bus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Armchair,
} from 'lucide-react';
import { Spinner } from '../../../components/ui/Spinner';
import { Badge } from '../../../components/ui/Badge';
import { fmt } from '../../../utils/helpers';

/* ---------- constants ---------- */

const MAX_FARE = 2500;
const MIN_FARE = 300;

const BUS_TYPES = [
  { id: '', label: 'All types' },
  { id: 'AC', label: 'AC Luxury' },
  { id: 'sleeper', label: 'Sleeper' },
  { id: 'seater', label: 'Semi-seater' },
];

const TIME_WINDOWS = [
  { id: 'morning', label: 'Morning', hint: '6 am – 12 pm' },
  { id: 'afternoon', label: 'Afternoon', hint: '12 – 6 pm' },
  { id: 'evening', label: 'Night', hint: '6 pm – 12 am' },
];

const SORTS = [
  { id: 'departure', label: 'Earliest' },
  { id: 'price', label: 'Cheapest' },
];

const today = () => new Date().toISOString().split('T')[0];

const shiftDate = (iso, days) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const prettyDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

/* shared field styles */
const fieldLabel = 'block text-xs font-semibold text-slate-500 mb-1.5';
const fieldControl =
  'w-full h-11 bg-white border border-slate-200 text-slate-900 text-sm font-medium px-3 rounded-lg ' +
  'focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/20 transition';

/* ---------- page ---------- */

export function SearchResultsPage() {
  const { toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const initialSearch = location.state?.search || {
    origin: '',
    destination: '',
    date: today(),
  };

  const [search, setSearch] = useState(initialSearch);
  const [busType, setBusType] = useState('');
  const [maxPrice, setMaxPrice] = useState(MAX_FARE);
  const [timeWindow, setTimeWindow] = useState('');
  const [sortBy, setSortBy] = useState('departure');
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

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
        filtered = filtered.filter((t) => (t.bus_id?.type || t.bus?.type) === busType);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busType, maxPrice, timeWindow, search.date]);

  const sortedTrips = useMemo(() => {
    const list = [...trips];
    if (sortBy === 'price') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else {
      list.sort(
        (a, b) =>
          new Date(a.departure_time || a.departure) - new Date(b.departure_time || b.departure)
      );
    }
    return list;
  }, [trips, sortBy]);

  const activeFilterCount =
    (busType ? 1 : 0) + (timeWindow ? 1 : 0) + (maxPrice < MAX_FARE ? 1 : 0);

  const resetFilters = () => {
    setBusType('');
    setMaxPrice(MAX_FARE);
    setTimeWindow('');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchTrips();
  };

  const swapCities = () =>
    setSearch((s) => ({ ...s, origin: s.destination, destination: s.origin }));

  const handleSelectTrip = (trip) => {
    navigate(`/trips/${trip.id || trip._id}`, { state: { trip } });
  };

  const routeTitle =
    search.origin && search.destination
      ? `${search.origin} to ${search.destination}`
      : search.origin
        ? `Buses from ${search.origin}`
        : search.destination
          ? `Buses to ${search.destination}`
          : 'All routes';

  return (
    <div className="-mx-4 sm:mx-0">
      {/* ===== Search header ===== */}
      <section className="bg-navy sm:rounded-3xl px-4 sm:px-8 pt-8 pb-24 sm:pb-24">
        <p className="text-brand-300 text-sm font-medium">Search results</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1 tracking-tight">
          {routeTitle}
        </h1>
        <p className="text-slate-300 text-sm mt-1.5">{prettyDate(search.date)}</p>
      </section>

      {/* Search card overlaps header */}
      <div className="px-4 sm:px-0 -mt-16">
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/5 p-4 sm:p-5
                     grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_1fr_auto] gap-3 md:gap-4 items-end"
        >
          <div>
            <label className={fieldLabel} htmlFor="origin">From</label>
            <select
              id="origin"
              value={search.origin}
              onChange={(e) => setSearch({ ...search, origin: e.target.value })}
              className={fieldControl}
            >
              <option value="">All origins</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={swapCities}
            aria-label="Swap origin and destination"
            className="hidden md:flex h-11 w-11 items-center justify-center rounded-full border border-slate-200
                       text-slate-500 hover:text-brand-700 hover:border-brand-300 hover:bg-brand-50 transition cursor-pointer"
          >
            <ArrowLeftRight size={16} />
          </button>

          <div>
            <label className={fieldLabel} htmlFor="destination">To</label>
            <select
              id="destination"
              value={search.destination}
              onChange={(e) => setSearch({ ...search, destination: e.target.value })}
              className={fieldControl}
            >
              <option value="">All destinations</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={fieldLabel} htmlFor="date">Travel date</label>
            <input
              id="date"
              type="date"
              value={search.date}
              onChange={(e) => setSearch({ ...search, date: e.target.value })}
              className={fieldControl}
            />
          </div>

          <button
            type="submit"
            className="h-11 px-6 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-navy font-semibold rounded-lg text-sm
                       flex items-center justify-center gap-2 transition cursor-pointer focus:outline-none
                       focus:ring-4 focus:ring-brand-500/30"
          >
            <Search size={16} />
            Search
          </button>
        </form>
      </div>

      {/* ===== Results ===== */}
      <div className="px-4 sm:px-0 mt-8 grid grid-cols-1 lg:grid-cols-[272px_1fr] gap-6 items-start">
        {/* ----- Filters ----- */}
        <aside className="lg:sticky lg:top-4">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="lg:hidden w-full flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 h-12
                       text-sm font-semibold text-slate-800 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-brand-700" />
              Filters
              {activeFilterCount > 0 && (
                <span className="bg-brand-500 text-navy font-bold text-[11px] rounded-full px-2 py-0.5">
                  {activeFilterCount}
                </span>
              )}
            </span>
            <ChevronRight
              size={16}
              className={`text-slate-400 transition-transform ${showFilters ? 'rotate-90' : ''}`}
            />
          </button>

          <div
            className={`${showFilters ? 'block' : 'hidden'} lg:block mt-3 lg:mt-0 bg-white border border-slate-200
                        rounded-2xl p-5 space-y-7`}
          >
            <div className="hidden lg:flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <SlidersHorizontal size={17} className="text-brand-700" />
                Filters
              </div>
              {activeFilterCount > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-xs font-semibold text-brand-700 hover:text-brand-900 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={12} /> Clear all
                </button>
              )}
            </div>

            {/* Bus type */}
            <div>
              <p className="text-sm font-semibold text-slate-900 mb-3">Bus type</p>
              <div className="space-y-1">
                {BUS_TYPES.map((t) => {
                  const active = busType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setBusType(t.id)}
                      aria-pressed={active}
                      className={`w-full flex items-center gap-3 text-left px-3 py-2.5 rounded-lg text-sm transition cursor-pointer ${active
                          ? 'bg-brand-50 text-brand-800 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${active ? 'border-brand-600' : 'border-slate-300'
                          }`}
                      >
                        {active && <span className="w-2 h-2 rounded-full bg-brand-600" />}
                      </span>
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Max fare */}
            <div>
              <div className="flex items-baseline justify-between mb-3">
                <p className="text-sm font-semibold text-slate-900">Maximum fare</p>
                <span className="text-sm font-bold text-brand-700 tabular-nums">₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min={MIN_FARE}
                max={MAX_FARE}
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                aria-label="Maximum fare"
                className="w-full accent-brand-500 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1 tabular-nums">
                <span>₹{MIN_FARE}</span>
                <span>₹{MAX_FARE}</span>
              </div>
            </div>

            {/* Departure window */}
            <div>
              <p className="text-sm font-semibold text-slate-900 mb-3">Departure time</p>
              <div className="space-y-2">
                {TIME_WINDOWS.map((w) => {
                  const active = timeWindow === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setTimeWindow(active ? '' : w.id)}
                      aria-pressed={active}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm border transition cursor-pointer ${active
                          ? 'bg-brand-50 text-brand-800 border-brand-500 font-semibold'
                          : 'border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-brand-50/50'
                        }`}
                    >
                      <span>{w.label}</span>
                      <span className={`text-xs ${active ? 'text-brand-700' : 'text-slate-400'}`}>
                        {w.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* ----- Trip list ----- */}
        <main className="space-y-4 min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSearch((s) => ({ ...s, date: shiftDate(s.date, -1) }))}
                disabled={search.date <= today()}
                aria-label="Previous day"
                className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600
                           hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="h-9 px-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-800">
                <Calendar size={14} className="text-brand-700" />
                {prettyDate(search.date)}
              </div>
              <button
                type="button"
                onClick={() => setSearch((s) => ({ ...s, date: shiftDate(s.date, 1) }))}
                aria-label="Next day"
                className="h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600
                           hover:bg-slate-50 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <p className="text-sm text-slate-500" aria-live="polite">
                {loading ? 'Searching…' : `${sortedTrips.length} ${sortedTrips.length === 1 ? 'bus' : 'buses'}`}
              </p>
              <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
                {SORTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSortBy(s.id)}
                    aria-pressed={sortBy === s.id}
                    className={`px-3 h-8 rounded-md text-xs font-semibold transition cursor-pointer ${sortBy === s.id ? 'bg-navy text-white' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-11 h-11 rounded-xl bg-slate-100" />
                    <div className="flex-1 space-y-2.5">
                      <div className="h-4 w-1/3 bg-slate-100 rounded" />
                      <div className="h-3 w-1/4 bg-slate-100 rounded" />
                    </div>
                    <div className="h-8 w-20 bg-slate-100 rounded" />
                  </div>
                  <div className="h-10 w-2/3 bg-slate-100 rounded mt-6" />
                </div>
              ))}
              <div className="flex items-center justify-center gap-2 text-slate-400 text-sm pt-2">
                <Spinner size={16} /> Checking availability
              </div>
            </div>
          ) : sortedTrips.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl px-6 py-16 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
                <Bus size={26} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No buses match your search</h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-sm mx-auto">
                Try another date, choose different cities, or remove the bus type and fare filters.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center mt-6">
                <button
                  onClick={resetFilters}
                  className="px-5 h-10 border border-slate-200 text-slate-700 text-sm font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Clear filters
                </button>
                <button
                  onClick={() => {
                    setSearch({ origin: '', destination: '', date: today() });
                    resetFilters();
                  }}
                  className="px-5 h-10 bg-brand-500 text-navy text-sm font-semibold rounded-lg hover:bg-brand-600 cursor-pointer"
                >
                  Start a new search
                </button>
              </div>
            </div>
          ) : (
            sortedTrips.map((trip) => {
              const route = trip.route_id || trip.route;
              const bus = trip.bus_id || trip.bus;
              const tripId = trip._id || trip.id;
              const depTime = trip.departure_time || trip.departure;
              const arrTime = trip.arrival_time || trip.arrival;
              const seatsLeft = trip.available_seats ?? trip.seats_available;
              const stops = route?.stops?.map((s) => s.name || s) || [];

              return (
                <article
                  key={tripId}
                  onClick={() => handleSelectTrip(trip)}
                  className="group bg-white border border-slate-200 rounded-2xl hover:border-brand-300
                             hover:shadow-lg hover:shadow-navy/10 transition cursor-pointer overflow-hidden"
                >
                  <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center gap-5 md:gap-8">
                    {/* Bus + timeline */}
                    <div className="flex-1 min-w-0 space-y-5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                          <Bus size={20} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-brand-700 transition-colors">
                            {bus?.name || `Vehicle ${bus?.code || 'Volvo 9400'}`}
                          </h3>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge color={bus?.type === 'sleeper' ? 'purple' : 'blue'}>
                              {bus?.type || 'AC'}
                            </Badge>
                            <span className="text-xs text-slate-500 truncate">
                              {bus?.operator || 'RouteRider Partner'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="shrink-0">
                          <p className="text-xl font-bold text-slate-900 tabular-nums leading-none">
                            {fmt(depTime)}
                          </p>
                          <p className="text-xs font-medium text-slate-500 mt-1.5">{route?.origin}</p>
                        </div>

                        <div className="flex-1 flex flex-col items-center min-w-[88px]">
                          <span className="text-xs font-medium text-slate-500 mb-1.5">
                            {route?.duration || 'Direct'}
                          </span>
                          <div className="w-full flex items-center">
                            <span className="w-2 h-2 rounded-full border-2 border-brand-600 bg-white" />
                            <span className="flex-1 h-px bg-slate-300" />
                            <span className="w-2 h-2 rounded-full bg-brand-600" />
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-xl font-bold text-slate-900 tabular-nums leading-none">
                            {fmt(arrTime)}
                          </p>
                          <p className="text-xs font-medium text-slate-500 mt-1.5">{route?.destination}</p>
                        </div>
                      </div>

                      {stops.length > 0 && (
                        <p className="text-xs text-slate-400 truncate">Via {stops.join(', ')}</p>
                      )}
                    </div>

                    {/* Price + CTA */}
                    <div
                      className="md:w-48 shrink-0 flex md:flex-col items-center md:items-end justify-between gap-3
                                 pt-5 md:pt-0 border-t md:border-t-0 md:border-l border-slate-100 md:pl-8"
                    >
                      <div className="md:text-right">
                        <p className="text-xs text-slate-500">From</p>
                        <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                          <span className="text-brand-700">₹{trip.price}</span>
                        </p>
                        {seatsLeft !== undefined && (
                          <p
                            className={`text-xs font-medium flex md:justify-end items-center gap-1 mt-0.5 ${seatsLeft <= 5 ? 'text-amber-600' : 'text-slate-500'
                              }`}
                          >
                            <Armchair size={12} />
                            {seatsLeft} seats left
                          </p>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTrip(trip);
                        }}
                        className="h-10 px-5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-navy font-semibold rounded-lg
                                   text-sm flex items-center gap-2 transition cursor-pointer focus:outline-none
                                   focus:ring-4 focus:ring-brand-500/30"
                      >
                        Select seats <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </main>
      </div>
    </div>
  );
}