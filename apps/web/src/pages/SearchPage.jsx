import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { searchTrips } from '../services/tripService';
import { CITIES } from '../utils/mockData';
import { MapPin, Clock, Search } from 'lucide-react';
import { Spinner } from '../components/ui/Spinner';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { TripCard } from '../components/trip/TripCard';

export function SearchPage() {
  const { toast, user } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState({ origin: '', destination: '', date: new Date().toISOString().split('T')[0] });
  const [filters, setFilters] = useState({ busType: '', maxPrice: 2000 });
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    setSearching(true);
    setHasSearched(true);
    let trips = await searchTrips(search);
    if (filters.busType) trips = trips.filter(t => t.bus?.type === filters.busType);
    trips = trips.filter(t => t.price <= filters.maxPrice);
    setResults(trips);
    setSearching(false);
    if (!trips.length) toast('No trips found. Try different filters.', 'warning');
  };

  const selectTrip = trip => {
    if (!user) { navigate('/login'); return; }
    navigate('/seat-selection', { state: { trip } });
  };

  const popular = [
    { from: 'Mumbai', to: 'Pune', duration: '3.5h', price: '₹320+' },
    { from: 'Delhi', to: 'Jaipur', duration: '5h', price: '₹600+' },
    { from: 'Bangalore', to: 'Chennai', duration: '6.5h', price: '₹780+' }
  ];

  return (
    <div>
      <div className="bg-blue-600 rounded-2xl p-10 text-white mb-6">
        <h1 className="text-4xl font-bold tracking-tight leading-tight mb-2">Book your journey<br />across India</h1>
        <p className="text-blue-100 text-base mb-7">Search from thousands of bus routes at the best prices</p>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          {[['From', 'origin', 'Select city'], ['To', 'destination', 'Select city']].map(([label, key, ph]) => (
            <div key={key} className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-blue-200">{label}</span>
              <select className="bg-white/15 border border-white/20 text-white px-3 py-2.5 rounded-lg text-sm outline-none focus:bg-white/25 focus:border-white/50 transition-all" value={search[key]} onChange={e => setSearch(s => ({ ...s, [key]: e.target.value }))}>
                <option value="" className="bg-gray-800">{ph}</option>
                {CITIES.map(c => <option key={c} value={c} className="bg-gray-800">{c}</option>)}
              </select>
            </div>
          ))}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-blue-200">Date</span>
            <input type="date" className="bg-white/15 border border-white/20 text-white px-3 py-2.5 rounded-lg text-sm outline-none focus:bg-white/25 focus:border-white/50 transition-all" value={search.date} onChange={e => setSearch(s => ({ ...s, date: e.target.value }))} />
          </div>
          <button onClick={handleSearch} disabled={searching} className="bg-white text-blue-600 font-semibold px-6 py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors disabled:opacity-60">
            {searching ? <Spinner size={17} /> : <><Search size={17} />Search</>}
          </button>
        </div>
        <div className="flex gap-2 items-center flex-wrap mt-4">
          <span className="text-xs text-blue-200">Filter:</span>
          {['AC', 'sleeper', 'seater'].map(bt => (
            <button key={bt} onClick={() => setFilters(f => ({ ...f, busType: f.busType === bt ? '' : bt }))} className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${filters.busType === bt ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/25 text-white/80 hover:bg-white/20'}`}>
              {bt.charAt(0).toUpperCase() + bt.slice(1)}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-blue-200">Max ₹{filters.maxPrice}</span>
            <input type="range" min="200" max="2000" step="50" value={filters.maxPrice} onChange={e => setFilters(f => ({ ...f, maxPrice: +e.target.value }))} className="w-24 accent-white" />
          </div>
        </div>
      </div>

      {!hasSearched && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Popular routes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {popular.map((r, i) => (
              <div key={i} onClick={() => setSearch(s => ({ ...s, origin: r.from, destination: r.to }))} className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all">
                <div className="flex items-center gap-2 mb-2"><MapPin size={15} className="text-blue-600" /><span className="font-semibold text-base">{r.from} → {r.to}</span></div>
                <div className="flex gap-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Clock size={12} />{r.duration}</span>
                  <span className="text-blue-600 font-semibold">{r.price}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasSearched && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">{searching ? 'Searching...' : `${results.length} trips found`}</h2>
          </div>
          {searching ? (
            <div className="flex flex-col gap-3">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
          ) : (
            <div className="flex flex-col gap-3">{results.map(t => <TripCard key={t.id} trip={t} onSelect={selectTrip} />)}</div>
          )}
        </div>
      )}
    </div>
  );
}
