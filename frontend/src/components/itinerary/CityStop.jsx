import React from 'react';

export default function CityStop({ stop }) {
  return <div className="city-stop">{stop?.cityName}</div>;
}
