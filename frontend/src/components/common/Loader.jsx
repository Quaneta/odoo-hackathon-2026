import React from 'react';

export default function Loader({ message = 'Loading...' }) {
  return (
    <div className="loader-spinner">
      <p>{message}</p>
    </div>
  );
}
