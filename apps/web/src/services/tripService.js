import { sleep } from '../utils/helpers';
import { MOCK_TRIPS, MOCK_ROUTES, MOCK_BUSES, genTripId } from '../utils/mockData';

export const getTrips = async () => {
  await sleep(500);
  return MOCK_TRIPS.map(t => ({ ...t, route: MOCK_ROUTES.find(r => r.id === t.routeId), bus: MOCK_BUSES.find(b => b.id === t.busId) }));
};

export const searchTrips = async ({ origin, destination }) => {
  await sleep(800);
  return MOCK_TRIPS.filter(t => {
    const route = MOCK_ROUTES.find(r => r.id === t.routeId);
    if (!route) return false;
    const mo = !origin || route.origin.toLowerCase().includes(origin.toLowerCase());
    const md = !destination || route.destination.toLowerCase().includes(destination.toLowerCase());
    return mo && md;
  }).map(t => ({ ...t, route: MOCK_ROUTES.find(r => r.id === t.routeId), bus: MOCK_BUSES.find(b => b.id === t.busId) }));
};

export const createTrip = async (data) => {
  await sleep(700);
  const t = { id: genTripId(), seatsAvailable: 40, bookedSeats: [], ...data };
  MOCK_TRIPS.push(t);
  return t;
};

export const lockSeats = async (tripId, seats) => {
  await sleep(600);
  return { lockId: 'LK' + Math.random().toString(36).substr(2, 6).toUpperCase(), expiresAt: Date.now() + 300000 };
};
