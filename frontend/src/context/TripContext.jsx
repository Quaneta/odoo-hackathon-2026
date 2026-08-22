import React, { createContext, useState } from 'react';

export const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [activeTrip, setActiveTrip] = useState(null);
  const [trips, setTrips] = useState([]);

  return (
    <TripContext.Provider value={{ activeTrip, setActiveTrip, trips, setTrips }}>
      {children}
    </TripContext.Provider>
  );
}
