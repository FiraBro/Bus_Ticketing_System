import { addHours } from './helpers';

export const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow'];

export const MOCK_BUSES = [
  { id: 'B001', name: 'Volvo 9400', type: 'AC', totalSeats: 40, operator: 'Sharma Travels', seat_layout_json: { rows: 10, cols: 4, aisleAfter: 2 } },
  { id: 'B002', name: 'Mercedes O500', type: 'sleeper', totalSeats: 30, operator: 'Raj Travels', seat_layout_json: { rows: 10, cols: 3, aisleAfter: 1 } },
  { id: 'B003', name: 'Tata Starbus', type: 'seater', totalSeats: 50, operator: 'Sharma Travels', seat_layout_json: { rows: 10, cols: 5, aisleAfter: 2 } },
];

export const MOCK_ROUTES = [
  { id: 'R001', origin: 'Mumbai', destination: 'Pune', distance: 148, duration: '3h 30m', stops: ['Khopoli', 'Lonavala'] },
  { id: 'R002', origin: 'Mumbai', destination: 'Bangalore', distance: 984, duration: '16h 00m', stops: ['Kolhapur', 'Dharwad'] },
  { id: 'R003', origin: 'Delhi', destination: 'Jaipur', distance: 281, duration: '5h 00m', stops: ['Gurugram', 'Alwar'] },
  { id: 'R004', origin: 'Bangalore', destination: 'Chennai', distance: 346, duration: '6h 30m', stops: ['Krishnagiri', 'Vellore'] },
  { id: 'R005', origin: 'Hyderabad', destination: 'Pune', distance: 562, duration: '10h 00m', stops: ['Solapur', 'Osmanabad'] },
];

export const genBookingId = () => 'BK' + Math.random().toString(36).substr(2, 8).toUpperCase();
export const genTicketId = () => 'TK' + Math.random().toString(36).substr(2, 8).toUpperCase();
export const genTripId = () => 'T' + Math.random().toString(36).substr(2, 6).toUpperCase();

const BASE_DATE = new Date();
BASE_DATE.setHours(6, 0, 0, 0);

export const MOCK_TRIPS = [
  { id: genTripId(), routeId: 'R001', busId: 'B001', departure: new Date(BASE_DATE), arrival: addHours(BASE_DATE, 3.5), price: 450, seatsAvailable: 28, bookedSeats: [2, 7, 15, 22] },
  { id: genTripId(), routeId: 'R001', busId: 'B003', departure: addHours(BASE_DATE, 4), arrival: addHours(BASE_DATE, 7.5), price: 320, seatsAvailable: 35, bookedSeats: [5, 10, 18] },
  { id: genTripId(), routeId: 'R002', busId: 'B002', departure: addHours(BASE_DATE, 8), arrival: addHours(BASE_DATE, 24), price: 1200, seatsAvailable: 18, bookedSeats: [1, 3, 8, 12, 20, 25] },
  { id: genTripId(), routeId: 'R003', busId: 'B001', departure: addHours(BASE_DATE, 2), arrival: addHours(BASE_DATE, 7), price: 600, seatsAvailable: 22, bookedSeats: [4, 9, 16] },
  { id: genTripId(), routeId: 'R004', busId: 'B003', departure: addHours(BASE_DATE, 6), arrival: addHours(BASE_DATE, 12.5), price: 780, seatsAvailable: 30, bookedSeats: [2, 11, 24, 38] },
];

export const MOCK_BOOKINGS = [
  { id: genBookingId(), ticketId: genTicketId(), tripId: MOCK_TRIPS[0].id, routeId: 'R001', userId: 'U001', passengers: [{ name: 'Rahul Sharma', seat: 3 }, { name: 'Priya Sharma', seat: 4 }], totalAmount: 900, status: 'confirmed', createdAt: new Date(Date.now() - 86400000 * 5) },
  { id: genBookingId(), ticketId: genTicketId(), tripId: MOCK_TRIPS[2].id, routeId: 'R002', userId: 'U001', passengers: [{ name: 'Rahul Sharma', seat: 14 }], totalAmount: 1200, status: 'confirmed', createdAt: new Date(Date.now() - 86400000 * 10) },
  { id: genBookingId(), ticketId: genTicketId(), tripId: MOCK_TRIPS[3].id, routeId: 'R003', userId: 'U002', passengers: [{ name: 'Anjali Singh', seat: 6 }], totalAmount: 600, status: 'cancelled', createdAt: new Date(Date.now() - 86400000 * 2) },
];
