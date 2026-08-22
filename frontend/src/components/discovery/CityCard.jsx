import React from 'react';

export default function CityCard({ city }) {
  return <div className="city-card">{city?.name}</div>;
}
