import { sleep } from '../utils/helpers';
import { MOCK_BOOKINGS, MOCK_TRIPS } from '../utils/mockData';

export const getDashboardStats = async () => {
  await sleep(600);
  return {
    totalBookings: MOCK_BOOKINGS.length,
    totalRevenue: MOCK_BOOKINGS.reduce((s, b) => s + b.totalAmount, 0),
    avgOccupancy: 68,
    activeTrips: MOCK_TRIPS.length
  };
};
