import React from 'react';

export default function ActivityItem({ activity }) {
  return <div className="activity-item">{activity?.name}</div>;
}
