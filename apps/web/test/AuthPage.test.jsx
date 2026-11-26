import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '../src/context/AppContext';
import { AuthPage } from '../src/features/auth/pages/AuthPage';

// Mock auth service
vi.mock('../src/features/auth/services/authService', () => ({
  authService: {
    login: vi.fn().mockResolvedValue({
      data: {
        accessToken: 'mock_jwt_token',
        user: { id: 1, name: 'Alice Passenger', email: 'alice@test.com', role: 'passenger' },
      },
    }),
    register: vi.fn().mockResolvedValue({
      data: {
        user: { id: 2, name: 'New Passenger', email: 'new@test.com', role: 'passenger' },
      },
    }),
    getMe: vi.fn().mockResolvedValue({
      data: {
        user: { id: 1, name: 'Alice Passenger', email: 'alice@test.com', role: 'passenger' },
      },
    }),
    forgotPassword: vi.fn().mockResolvedValue({
      message: 'Token generated',
      data: { resetToken: 'mock_reset_token' },
    }),
  },
}));

describe('AuthPage UI Flow (Part 1)', () => {
  beforeEach(() => {
    cleanup();
  });

  it('renders login form and quick demo roles', () => {
    render(
      <BrowserRouter>
        <AppProvider>
          <AuthPage />
        </AppProvider>
      </BrowserRouter>
    );

    expect(screen.getByText('RouteRider')).toBeDefined();
    expect(screen.getByPlaceholderText('user@example.com')).toBeDefined();
    expect(screen.getByPlaceholderText('••••••••')).toBeDefined();
    expect(screen.getAllByRole('button', { name: /sign in/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /^operator$/i })).toBeDefined();
  });

  it('populates credentials when quick fill role is clicked', () => {
    render(
      <BrowserRouter>
        <AppProvider>
          <AuthPage />
        </AppProvider>
      </BrowserRouter>
    );

    const opBtn = screen.getByRole('button', { name: /^operator$/i });
    fireEvent.click(opBtn);

    const emailInput = screen.getByPlaceholderText('user@example.com');
    expect(emailInput.value).toBe('op_staff@test.com');
  });

  it('switches between Sign In and Register tabs', () => {
    render(
      <BrowserRouter>
        <AppProvider>
          <AuthPage />
        </AppProvider>
      </BrowserRouter>
    );

    const registerTab = screen.getByRole('button', { name: /^register$/i });
    fireEvent.click(registerTab);

    expect(screen.getByPlaceholderText('Alice Passenger')).toBeDefined();
  });
});
