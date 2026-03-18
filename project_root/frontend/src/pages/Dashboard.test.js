/**
 * Tests for the Dashboard page component
 *
 * To run tests:
 * npm test -- Dashboard.test.js
 */

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from './Dashboard';

// Mock the react-router-dom hooks
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
  Navigate: ({ to }) => <div data-testid="navigate" data-to={to} />
}));

// Mock fetch API
global.fetch = jest.fn();

describe('Dashboard Component', () => {
  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Reset localStorage
    localStorage.clear();
  });

  test('redirects to login when not authenticated', () => {
    render(<Dashboard />, { wrapper: BrowserRouter });

    const navigation = screen.getByTestId('navigate');
    expect(navigation).toHaveAttribute('data-to', '/login');
  });

  test('shows loading state while fetching data', () => {
    // Set auth token
    localStorage.setItem('token', 'fake-token');

    // Mock API request that never resolves
    global.fetch.mockImplementation(() => new Promise(() => {}));

    render(<Dashboard />, { wrapper: BrowserRouter });

    expect(screen.getByText(/loading appointment slots/i)).toBeInTheDocument();
  });

  test('displays appointment cards when data is loaded', async () => {
    // Set auth token
    localStorage.setItem('token', 'fake-token');

    // Mock successful API response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        slots: [
          {
            id: '1',
            officeName: 'Downtown Office',
            date: '2023-12-15',
            time: '10:00',
            capacity: 10,
            booked: 5,
            available: 5
          },
          {
            id: '2',
            officeName: 'Uptown Office',
            date: '2023-12-16',
            time: '14:30',
            capacity: 15,
            booked: 10,
            available: 5
          }
        ]
      })
    });

    render(<Dashboard />, { wrapper: BrowserRouter });

    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText(/loading appointment slots/i)).not.toBeInTheDocument();
    });

    // Check that appointment cards are rendered
    expect(screen.getByText('Downtown Office')).toBeInTheDocument();
    expect(screen.getByText('Uptown Office')).toBeInTheDocument();
  });

  test('shows error state when API call fails', async () => {
    // Set auth token
    localStorage.setItem('token', 'fake-token');

    // Mock failed API response
    global.fetch.mockRejectedValueOnce(new Error('Network error'));

    render(<Dashboard />, { wrapper: BrowserRouter });

    // Wait for error state
    await waitFor(() => {
      expect(screen.queryByText(/loading appointment slots/i)).not.toBeInTheDocument();
      expect(screen.getByText(/network error/i)).toBeInTheDocument();
    });
  });

  test('filters slots by date', async () => {
    // Set auth token
    localStorage.setItem('token', 'fake-token');

    // Mock successful API response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        slots: [
          {
            id: '1',
            officeName: 'Downtown Office',
            date: '2023-12-15',
            time: '10:00',
            capacity: 10,
            booked: 5,
            available: 5
          },
          {
            id: '2',
            officeName: 'Uptown Office',
            date: '2023-12-16',
            time: '14:30',
            capacity: 15,
            booked: 10,
            available: 5
          }
        ]
      })
    });

    render(<Dashboard />, { wrapper: BrowserRouter });

    // Wait for data to load
    await waitFor(() => {
      expect(screen.queryByText(/loading appointment slots/i)).not.toBeInTheDocument();
    });

    // Both offices should be visible
    expect(screen.getByText('Downtown Office')).toBeInTheDocument();
    expect(screen.getByText('Uptown Office')).toBeInTheDocument();

    // Filter by date
    const dateInput = screen.getByLabelText('Date:');
    fireEvent.change(dateInput, { target: { value: '2023-12-15' } });

    // Now only Downtown Office should be visible
    expect(screen.getByText('Downtown Office')).toBeInTheDocument();
    expect(screen.queryByText('Uptown Office')).not.toBeInTheDocument();

    // Reset filters
    fireEvent.click(screen.getByText('Reset Filters'));

    // Both should be visible again
    expect(screen.getByText('Downtown Office')).toBeInTheDocument();
    expect(screen.getByText('Uptown Office')).toBeInTheDocument();
  });
});
