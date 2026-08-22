import React from 'react';

export default function Footer() {
  return (
    <footer className="footer" style={{ padding: '1rem', textAlign: 'center' }}>
      <p>&copy; {new Date().getFullYear()} GlobeTrotter. All rights reserved.</p>
    </footer>
  );
}
