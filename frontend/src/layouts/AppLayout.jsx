import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export default function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content" style={{ padding: '2rem' }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
