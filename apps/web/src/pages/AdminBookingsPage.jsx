import React from 'react';
import { useQuery } from '../hooks/useQuery';
import { getBookings } from '../services/bookingService';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { Badge } from '../components/ui/Badge';
import { fmtDate } from '../utils/helpers';

export function AdminBookingsPage() {
  const { data: bookings, loading } = useQuery(['admin-bookings'], () => getBookings());
  const statusColor = { confirmed: 'green', cancelled: 'red', pending: 'amber' };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">All bookings</h1>
        <p className="text-sm text-gray-400 mt-1">System-wide booking management</p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">{[1, 2, 3].map(i => <SkeletonCard key={i} />)}</div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {['Booking ID', 'Route', 'Passengers', 'Amount', 'Status', 'Date'].map(h => <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {bookings?.map(b => (
                <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3"><span className="font-mono text-xs">{b.id}</span></td>
                  <td className="px-5 py-3 font-medium text-sm">{b.route?.origin} → {b.route?.destination}</td>
                  <td className="px-5 py-3 text-sm text-gray-600">{b.passengers?.map(p => p.name).join(', ')}</td>
                  <td className="px-5 py-3 font-semibold text-sm">₹{b.totalAmount}</td>
                  <td className="px-5 py-3"><Badge color={statusColor[b.status] || 'gray'}>{b.status}</Badge></td>
                  <td className="px-5 py-3 text-xs text-gray-400">{fmtDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
