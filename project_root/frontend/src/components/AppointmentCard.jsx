import React from 'react';
import PropTypes from 'prop-types';
import styles from './AppointmentCard.module.css';

/**
 * AppointmentCard component - Displays a single appointment slot
 * @param {Object} props - Component props
 * @param {Object} props.slot - Appointment slot data
 * @param {Function} props.onSelect - Function to call when card is selected
 */
const AppointmentCard = ({ slot, onSelect }) => {
  if (!slot) {
    console.error('AppointmentCard: No slot data provided');
    return null;
  }

  // Destructure the slot data with fallback values for safety
  const {
    id = '',
    date = 'N/A',
    time = 'N/A',
    officeName = 'Unknown Location',
    capacity = 0,
    booked = 0,
    available = 0
  } = slot;

  // Format date to be more readable (if it's a valid date)
  const formattedDate = (() => {
    try {
      if (date === 'N/A') return 'N/A';
      const dateObj = new Date(date);
      return dateObj.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return date; // Fallback to the original date string
    }
  })();

  // Calculate available percentage for visual indicator
  const availabilityPercentage = Math.max(0, Math.min(100, (available / capacity) * 100));

  // Determine availability status for visual styling
  let availabilityStatus = 'low';
  if (availabilityPercentage > 60) {
    availabilityStatus = 'high';
  } else if (availabilityPercentage > 30) {
    availabilityStatus = 'medium';
  }

  return (
    <div className={styles.card} data-testid="appointment-card">
      <div className={styles.cardHeader}>
        <h3 className={styles.officeName}>{officeName}</h3>
        <span className={`${styles.availabilityIndicator} ${styles[availabilityStatus]}`}>
          {available} available
        </span>
      </div>

      <div className={styles.cardBody}>
        <div className={styles.dateTime}>
          <div className={styles.date}>
            <span className={styles.label}>Date:</span> {formattedDate}
          </div>
          <div className={styles.time}>
            <span className={styles.label}>Time:</span> {time}
          </div>
        </div>

        <div className={styles.capacity}>
          <div className={styles.capacityText}>
            {available} of {capacity} slots available
          </div>
          <div className={styles.capacityBar}>
            <div
              className={styles.capacityFill}
              style={{ width: `${availabilityPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className={styles.cardFooter}>
        <button
          className={styles.selectButton}
          onClick={() => onSelect(slot)}
          disabled={available <= 0}
        >
          {available <= 0 ? 'Full' : 'Select Time'}
        </button>
      </div>
    </div>
  );
};

AppointmentCard.propTypes = {
  slot: PropTypes.shape({
    id: PropTypes.string,
    officeId: PropTypes.string,
    officeName: PropTypes.string,
    date: PropTypes.string,
    time: PropTypes.string,
    capacity: PropTypes.number,
    booked: PropTypes.number,
    available: PropTypes.number
  }).isRequired,
  onSelect: PropTypes.func
};

AppointmentCard.defaultProps = {
  onSelect: () => console.log('No onSelect handler provided to AppointmentCard')
};

export default AppointmentCard;
