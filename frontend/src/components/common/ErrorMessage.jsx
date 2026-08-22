import React from 'react';

export default function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="error-message" style={{ color: 'red', padding: '0.5rem 0' }}>
      <p>{message}</p>
    </div>
  );
}
