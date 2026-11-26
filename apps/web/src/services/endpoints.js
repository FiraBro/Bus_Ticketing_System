export const ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  GET_ME: '/auth/me',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: (token) => `/auth/reset-password/${token}`,
  CHANGE_PASSWORD: '/auth/change-password',
  CREATE_STAFF: '/auth/admin/create-staff',

  // Trips & Search
  SEARCH_TRIPS: '/trips',
  GET_TRIP_BY_ID: (id) => `/trips/${id}`,

  // Seat Locks & Bookings
  LOCK_SEATS: '/seat-locks',
  CREATE_BOOKING: '/bookings',
  GET_BOOKING_BY_ID: (id) => `/bookings/${id}`,
  GET_MY_BOOKINGS: '/bookings/me',
  CANCEL_BOOKING: (id) => `/bookings/${id}/cancel`,

  // Payments & Checkout
  CHECKOUT: '/payments/checkout',
  PAYMENT_STATUS: (bookingId) => `/payments/booking/${bookingId}`,

  // Tickets
  GET_TICKET_BY_ID: (id) => `/tickets/${id}`,
  GET_TICKETS_BY_BOOKING: (bookingId) => `/tickets/booking/${bookingId}`,
};
