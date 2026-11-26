import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '../src/context/AppContext';
import { PassengerDashboard } from '../src/features/passenger/pages/PassengerDashboard';

// Mock booking service
vi.mock('../src/features/bookings/services/bookingService', () => ({
  bookingService: {
    getMyBookings: vi.fn().mockResolvedValue([
      {
        id: 'BK-101',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        seats: ['4A', '4B'],
        trip: {
          route: { origin: 'Nairobi', destination: 'Mombasa' },
        },
      },
    ]),
  },
}));

describe('PassengerDashboard Component', () => {
  beforeEach(() => {
    cleanup();
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 1, name: 'John Doe', role: 'passenger' })
    );
  });

  it('renders passenger portal welcome banner and stats', async () => {
    render(
      <BrowserRouter>
        <AppProvider>
          <PassengerDashboard />
        </AppProvider>
      </BrowserRouter>
    );

    expect(screen.getByText(/Passenger Portal/i)).toBeDefined();
    expect(screen.getByText(/Welcome back/i)).toBeDefined();
    expect(screen.getByText(/Active Bookings/i)).toBeDefined();
    expect(screen.getByText(/Seat Lock Status/i)).toBeDefined();
  });
});
