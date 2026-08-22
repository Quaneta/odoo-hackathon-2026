import React from 'react';

export default function ActivityCard({ activity }) {
  return <div className="activity-card">{activity?.name}</div>;
}
