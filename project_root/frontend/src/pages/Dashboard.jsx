import React, { useState, useEffect, useMemo } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import styles from './Dashboard.module.css';

/**
 * Dashboard page component - Displays available appointment slots for booking
 * Protected route that requires authentication
 */
const Dashboard = () => {
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({
    date: '',
    location: ''
  });

  // Check if user is authenticated
  const token = localStorage.getItem('token');
  const isAuthenticated = !!token;

  // Extract unique office locations from slots for filtering
  const officeLocations = useMemo(() => {
    const locations = slots.map(slot => slot.officeName);
    return [...new Set(locations)];
  }, [slots]);

  // Fetch available appointment slots
  useEffect(() => {
    // If not authenticated, don't fetch data
    if (!isAuthenticated) return;

    const fetchSlots = async () => {
      try {
        setLoading(true);
        setError(null);

        // Construct API URL with query parameters
        const url = new URL('/api/slots', window.location.origin);
        url.searchParams.append('available', 'true');

        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          // Handle HTTP errors
          if (response.status === 401) {
            console.error('Authentication token expired or invalid');
            localStorage.removeItem('token'); // Clear invalid token
            throw new Error('Your session has expired. Please login again.');
          }
          throw new Error(`Failed to fetch appointment slots: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Fetched slots:', data);

        if (!data.slots || !Array.isArray(data.slots)) {
          throw new Error('Invalid data format from API');
        }

        setSlots(data.slots);
      } catch (err) {
        console.error('Error fetching appointment slots:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();

    // Polling for updates every 60 seconds
    const intervalId = setInterval(fetchSlots, 60000);

    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [isAuthenticated, token]);

  // Handle appointment selection
  const handleSelectAppointment = (slot) => {
    console.log('Selected appointment slot:', slot);
    // Navigate to booking page with slot ID
    navigate(`/book/${slot.id}`, { state: { slot } });
  };

  // Apply filters to slots
  const filteredSlots = useMemo(() => {
    if (!slots.length) return [];

    return slots.filter(slot => {
      const dateMatch = !filter.date || slot.date === filter.date;
      const locationMatch = !filter.location || slot.officeName === filter.location;
      return dateMatch && locationMatch;
    });
  }, [slots, filter]);

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Reset all filters
  const handleResetFilters = () => {
    setFilter({
      date: '',
      location: ''
    });
  };

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <h1>Available Appointments</h1>
        <p>Select an available time slot to book your passport appointment</p>
      </header>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label htmlFor="date">Date:</label>
          <input
            type="date"
            id="date"
            name="date"
            value={filter.date}
            onChange={handleFilterChange}
            className={styles.filterInput}
          />
        </div>

        <div className={styles.filterGroup}>
          <label htmlFor="location">Office Location:</label>
          <select
            id="location"
            name="location"
            value={filter.location}
            onChange={handleFilterChange}
            className={styles.filterInput}
          >
            <option value="">All Locations</option>
            {officeLocations.map(location => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleResetFilters}
          className={styles.resetButton}
        >
          Reset Filters
        </button>
      </div>

      {/* Loading state */}
      {loading && (
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p>Loading appointment slots...</p>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className={styles.errorContainer}>
          <p className={styles.errorMessage}>
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className={styles.retryButton}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredSlots.length === 0 && (
        <div className={styles.emptyState}>
          <h2>No Appointments Available</h2>
          <p>
            {slots.length === 0
              ? "There are no appointment slots available at this time. Please check back later."
              : "No appointments match your current filters. Try adjusting your filter criteria."}
          </p>
          {slots.length > 0 && filter.date && (
            <p>Try selecting a different date or location.</p>
          )}
        </div>
      )}

      {/* Slot grid */}
      {!loading && !error && filteredSlots.length > 0 && (
        <div className={styles.slotGrid}>
          {filteredSlots.map(slot => (
            <div key={slot.id} className={styles.slotItem}>
              <AppointmentCard
                slot={slot}
                onSelect={handleSelectAppointment}
              />
            </div>
          ))}
        </div>
      )}

      <div className={styles.pagination}>
        {/* Pagination placeholders for future implementation */}
        {!loading && !error && filteredSlots.length > 10 && (
          <div className={styles.paginationControls}>
            <button className={styles.paginationButton} disabled>Previous</button>
            <span>Page 1</span>
            <button className={styles.paginationButton}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
