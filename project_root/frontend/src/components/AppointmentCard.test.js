/**
 * Tests for the AppointmentCard component
 *
 * To run tests:
 * npm test -- AppointmentCard.test.js
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AppointmentCard from './AppointmentCard';

// Sample test data
const mockSlot = {
  id: '123-456',
  officeId: 'office-123',
  officeName: 'Downtown Passport Office',
  date: '2023-12-15',
  time: '14:30',
  capacity: 20,
  booked: 12,
  available: 8
};

describe('AppointmentCard Component', () => {
  test('renders appointment details correctly', () => {
    render(<AppointmentCard slot={mockSlot} />);

    // Check that office name is rendered
    expect(screen.getByText('Downtown Passport Office')).toBeInTheDocument();

    // Check that time is rendered
    expect(screen.getByText('14:30')).toBeInTheDocument();

    // Check that available slots text is shown
    expect(screen.getByText('8 available')).toBeInTheDocument();

    // Check that select button is enabled
    const button = screen.getByRole('button', { name: /select time/i });
    expect(button).toBeEnabled();
  });

  test('calls onSelect when button is clicked', () => {
    const handleSelect = jest.fn();
    render(<AppointmentCard slot={mockSlot} onSelect={handleSelect} />);

    const button = screen.getByRole('button', { name: /select time/i });
    fireEvent.click(button);

    expect(handleSelect).toHaveBeenCalledWith(mockSlot);
  });

  test('disables button when no slots available', () => {
    const noAvailabilitySlot = {
      ...mockSlot,
      available: 0,
      booked: 20
    };

    render(<AppointmentCard slot={noAvailabilitySlot} />);

    const button = screen.getByRole('button', { name: /full/i });
    expect(button).toBeDisabled();
  });

  test('handles missing data gracefully', () => {
    const incompleteSlot = {
      id: '123-456',
      officeName: 'Downtown Office'
      // Missing other properties
    };

    render(<AppointmentCard slot={incompleteSlot} />);

    // Should still render with default values
    expect(screen.getByText('Downtown Office')).toBeInTheDocument();
    expect(screen.getByText('N/A')).toBeInTheDocument(); // Date fallback
  });
});
