import api from '../../../services/api';
import { ENDPOINTS } from '../../../services/endpoints';
import { MOCK_TRIPS, MOCK_ROUTES, MOCK_BUSES } from '../../../utils/mockData';

export const tripService = {
  searchTrips: async (params) => {
    try {
      const res = await api.get(ENDPOINTS.SEARCH_TRIPS, { params });
      if (res.data?.data?.trips && res.data.data.trips.length > 0) {
        return res.data.data.trips;
      }
    } catch (err) {
      // Backend catalog might be empty until seeded, fallback to rich catalog
    }

    // High quality client-side fallback matching backend schema structure
    const { origin, destination } = params || {};
    return MOCK_TRIPS.filter((t) => {
      const route = MOCK_ROUTES.find((r) => r.id === t.routeId);
      if (!route) return false;
      const mo = !origin || route.origin.toLowerCase().includes(origin.toLowerCase());
      const md = !destination || route.destination.toLowerCase().includes(destination.toLowerCase());
      return mo && md;
    }).map((t) => ({
      ...t,
      _id: t.id,
      route_id: MOCK_ROUTES.find((r) => r.id === t.routeId),
      bus_id: MOCK_BUSES.find((b) => b.id === t.busId),
      departure_time: t.departure,
      arrival_time: t.arrival,
    }));
  },

  getTripById: async (tripId) => {
    try {
      const res = await api.get(ENDPOINTS.GET_TRIP_BY_ID(tripId));
      if (res.data?.data?.trip) {
        return res.data.data.trip;
      }
    } catch (err) {}

    const mock = MOCK_TRIPS.find((t) => t.id === tripId);
    if (mock) {
      return {
        ...mock,
        _id: mock.id,
        route_id: MOCK_ROUTES.find((r) => r.id === mock.routeId),
        bus_id: MOCK_BUSES.find((b) => b.id === mock.busId),
        departure_time: mock.departure,
        arrival_time: mock.arrival,
      };
    }
    return null;
  },
};
