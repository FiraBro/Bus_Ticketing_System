import React from 'react';
import { useApp } from '../context/AppContext';
import { useQuery } from '../hooks/useQuery';
import { getDashboardStats } from '../services/dashboardService';
import { getBookings } from '../services/bookingService';
import { Badge } from '../components/ui/Badge';
import { Ticket, Wallet, BarChart3, Bus } from 'lucide-react';
import { MOCK_ROUTES } from '../utils/mockData';

export function DashboardPage() {
  const { user } = useApp();
  const { data: stats, loading } = useQuery(['dashboard-stats'], () => getDashboardStats());
  const { data: bookings } = useQuery(['all-bookings'], () => getBookings());
  const statusColor = { confirmed: 'green', cancelled: 'red', pending: 'amber' };

  const statCards = [
    { label: 'Total bookings', value: stats?.totalBookings, change: '+12% this month', icon: <Ticket size={19} /> },
    { label: 'Revenue', value: '₹' + (stats?.totalRevenue || 0).toLocaleString(), change: '+8% this month', icon: <Wallet size={19} /> },
    { label: 'Avg occupancy', value: stats?.avgOccupancy + '%', change: '+3% this month', icon: <BarChart3 size={19} /> },
    { label: 'Active trips', value: stats?.activeTrips, change: 'Today', icon: <Bus size={19} /> },
  ];

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">Welcome back, {user?.name}.</p>
        </div>
        <Badge color={user?.role === 'admin' ? 'red' : 'amber'} className="text-sm px-3 py-1">{user?.role}</Badge>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map((s, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">{s.label}</p>
                  <p className="text-3xl font-bold text-gray-900 tracking-tight">{s.value}</p>
                  <p className="text-xs text-emerald-500 font-medium mt-1">{s.change}</p>
                </div>
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">{s.icon}</div>
              </div>
              <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, Math.random() * 60 + 30)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 font-semibold text-sm">Recent bookings</div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {['ID', 'Route', 'Amount', 'Status'].map(h => <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {(bookings || []).slice(0, 5).map(b => (
                  <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3"><span className="font-mono text-xs text-gray-500">{b.id.slice(0, 10)}</span></td>
                    <td className="px-5 py-3 text-sm">{b.route?.origin} → {b.route?.destination}</td>
                    <td className="px-5 py-3 text-sm font-semibold">₹{b.totalAmount}</td>
                    <td className="px-5 py-3"><Badge color={statusColor[b.status] || 'gray'}>{b.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="font-semibold text-sm mb-4 border-b border-gray-100 pb-4">Route performance</div>
          {MOCK_ROUTES.slice(0, 4).map((route, i) => {
            const pct = [82, 67, 55, 73][i];
            return (
              <div key={route.id} className="mb-4">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-gray-800">{route.origin} → {route.destination}</span>
                  <span className={`font-bold ${pct > 70 ? 'text-emerald-500' : 'text-amber-500'}`}>{pct}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: pct + '%', background: pct > 70 ? '#10b981' : '#f59e0b' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
