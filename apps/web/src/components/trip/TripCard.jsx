import React from 'react';
import { User, ArrowRight } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { fmt } from '../../utils/helpers';

export function TripCard({ trip, onSelect }) {
  const route = trip.route;
  const bus = trip.bus;
  const busColor = { AC: 'blue', sleeper: 'amber', seater: 'green' };

  return (
    <div onClick={() => onSelect(trip)} className="bg-white border border-gray-200 rounded-xl p-5 cursor-pointer hover:border-blue-500 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-lg text-gray-900">{fmt(trip.departure)}</span>
            <span className="text-gray-300">→</span>
            <span className="font-bold text-lg text-gray-900">{fmt(trip.arrival)}</span>
            <span className="text-gray-400 text-sm">({route?.duration})</span>
          </div>
          <div className="text-sm font-medium text-gray-700 mb-2">{route?.origin} → {route?.destination}</div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-gray-800">{bus?.name}</span>
            <Badge color={busColor[bus?.type] || 'gray'}>{bus?.type}</Badge>
            <span className="text-xs text-gray-400 flex items-center gap-1"><User size={11} />{trip.seatsAvailable} seats left</span>
          </div>
          {route?.stops?.length > 0 && <div className="mt-1.5 text-xs text-gray-400">Via: {route.stops.join(' · ')}</div>}
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xl font-bold text-gray-900 tracking-tight">₹{trip.price}</div>
          <div className="text-xs text-gray-400 mb-2.5">per seat</div>
          <button onClick={e => { e.stopPropagation(); onSelect(trip); }} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 ml-auto transition-colors">
            Select seats <ArrowRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
