import React from 'react';

export default function TripCard({ trip }) {
  if (!trip) return null;
  return (
    <div className="trip-card">
      <h3>{trip.title}</h3>
      <p>{trip.startDate} - {trip.endDate}</p>
    </div>
  );
}
