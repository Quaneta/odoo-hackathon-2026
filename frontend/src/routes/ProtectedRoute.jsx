import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const auth = useContext(AuthContext);

  // TODO: Check auth.isAuthenticated and redirect to /login if false when router is wired
  return children;
}
