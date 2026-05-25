import { sleep } from '../utils/helpers';
import { MOCK_BOOKINGS, MOCK_TRIPS, MOCK_ROUTES, genBookingId, genTicketId } from '../utils/mockData';

export const createBooking = async (data) => {
  await sleep(1200);
  const b = { id: genBookingId(), ticketId: genTicketId(), status: 'confirmed', ...data, createdAt: new Date() };
  MOCK_BOOKINGS.push(b);
  return b;
};

export const getBookings = async (userId) => {
  await sleep(500);
  return MOCK_BOOKINGS.filter(b => !userId || b.userId === userId).map(b => ({
    ...b,
    trip: MOCK_TRIPS.find(t => t.id === b.tripId),
    route: MOCK_ROUTES.find(r => r.id === b.routeId)
  }));
};

export const cancelBooking = async (id) => {
  await sleep(700);
  const b = MOCK_BOOKINGS.find(b => b.id === id);
  if (b) b.status = 'cancelled';
  return { success: true };
};
