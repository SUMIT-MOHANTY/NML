# Testing Guide for Dashboard and AppointmentCard Components

This document outlines manual testing procedures for the Dashboard and AppointmentCard components.

## Dashboard Component Testing

### Authentication Tests

1. **Unauthenticated Access Test**
   - Clear browser localStorage or log out
   - Navigate to /dashboard
   - Verify redirect to /login page

2. **Invalid Token Test**
   - Modify token in localStorage to be invalid
   - Navigate to /dashboard
   - Verify system shows authentication error and redirects to login

### Loading State Tests

1. **Initial Loading Test**
   - With valid authentication, navigate to /dashboard
   - Verify loading spinner appears while data is being fetched

2. **Error Handling Test**
   - Temporarily disable network connection
   - Navigate to /dashboard
   - Verify error message appears with retry option

### Filtering Tests

1. **Date Filter Test**
   - Load dashboard with multiple dates
   - Select specific date in filter
   - Verify only appointments for selected date are shown

2. **Location Filter Test**
   - Load dashboard with multiple office locations
   - Select specific location in filter dropdown
   - Verify only appointments for selected location are shown

3. **Combined Filters Test**
   - Apply both date and location filters
   - Verify results match both criteria

4. **Reset Filters Test**
   - Apply filters
   - Click "Reset Filters" button
   - Verify all appointments are shown again

### Empty States

1. **No Appointments Test**
   - With valid authentication but no available slots
   - Verify "No Appointments Available" message appears

2. **No Matching Results Test**
   - With appointments but filters that match nothing
   - Verify appropriate message appears

## AppointmentCard Component Testing

### Display Tests

1. **Full Data Display Test**
   - Verify card shows all information:
     - Office name
     - Date
     - Time
     - Available slots

2. **Visual Indicators Test**
   - Verify high availability (>60%) shows green indicator
   - Verify medium availability (30-60%) shows yellow indicator
   - Verify low availability (<30%) shows red indicator

### Interaction Tests

1. **Card Selection Test**
   - Click "Select Time" button
   - Verify navigation to booking page with correct slot ID

2. **Full Capacity Test**
   - View card with 0 available slots
   - Verify button is disabled and shows "Full"

### Responsiveness Tests

1. **Mobile View Test**
   - Resize browser to mobile width (<768px)
   - Verify cards stack vertically
   - Verify all information remains visible and properly formatted

2. **Tablet View Test**
   - Resize browser to tablet width (768px - 1024px)
   - Verify grid displays 2 columns
   - Verify cards remain properly formatted

3. **Desktop View Test**
   - Resize browser to desktop width (>1024px)
   - Verify grid displays 3+ columns
   - Verify all elements are properly aligned

## Sample Test Data

```javascript
// Test with this data for manual verification
const sampleSlots = [
  {
    id: "1",
    officeId: "office1",
    officeName: "Downtown Passport Office",
    date: "2023-12-15",
    time: "09:00",
    capacity: 20,
    booked: 2,
    available: 18
  },
  {
    id: "2",
    officeId: "office2",
    officeName: "Central Government Building",
    date: "2023-12-15",
    time: "14:30",
    capacity: 15,
    booked: 14,
    available: 1
  },
  {
    id: "3",
    officeId: "office1",
    officeName: "Downtown Passport Office",
    date: "2023-12-16",
    time: "11:15",
    capacity: 20,
    booked: 10,
    available: 10
  },
  {
    id: "4",
    officeId: "office3",
    officeName: "Airport Location",
    date: "2023-12-17",
    time: "10:00",
    capacity: 25,
    booked: 25,
    available: 0
  }
];
```

## Edge Cases to Test

1. **Slow Network Test**
   - Throttle network speed in browser dev tools
   - Verify loading states and error handling work properly

2. **Incomplete Data Test**
   - Test with partial data (missing some fields)
   - Verify components handle missing data gracefully

3. **Long Text Test**
   - Test with very long office names
   - Verify text doesn't break layout
