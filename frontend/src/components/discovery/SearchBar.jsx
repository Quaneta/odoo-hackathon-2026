import React from 'react';

export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <input
      type="text"
      className="search-bar"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
    />
  );
}
