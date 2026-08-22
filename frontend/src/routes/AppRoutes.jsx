import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import Signup from '../pages/auth/Signup';
import ForgotPassword from '../pages/auth/ForgotPassword';
import Dashboard from '../pages/dashboard/Dashboard';
import MyTrips from '../pages/trips/MyTrips';
import CreateTrip from '../pages/trips/CreateTrip';
import EditTrip from '../pages/trips/EditTrip';
import TripDetails from '../pages/trips/TripDetails';
import CitySearch from '../pages/discovery/CitySearch';
import ActivitySearch from '../pages/discovery/ActivitySearch';
import ItineraryBuilder from '../pages/itinerary/ItineraryBuilder';
import ItineraryView from '../pages/itinerary/ItineraryView';
import TripCalendar from '../pages/calendar/TripCalendar';
import UserProfile from '../pages/profile/UserProfile';
import BudgetPlanner from '../pages/budget/BudgetPlanner';
import PublicItinerary from '../pages/shared/PublicItinerary';
import LandingPage from '../pages/landing/LandingPage';
import ProtectedRoute from '../components/ProtectedRoute';
import useAuth from '../hooks/useAuth';

export default function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Landing Page Routes (No Auth Guard Required) */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/home" element={<LandingPage />} />
      <Route path="/landing" element={<LandingPage />} />

      {/* Public Shared Itinerary Routes (No Auth Guard Required) */}
      <Route path="/shared/trips/:shareToken" element={<PublicItinerary />} />
      <Route path="/shared/trips/:public_id" element={<PublicItinerary />} />
      <Route path="/share/:shareToken" element={<PublicItinerary />} />
      <Route path="/shared/:shareToken" element={<PublicItinerary />} />

      {/* Authentication routes */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/signup"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Signup />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Signup />}
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Protected routes */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips"
        element={
          <ProtectedRoute>
            <MyTrips />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/new"
        element={
          <ProtectedRoute>
            <CreateTrip />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/create"
        element={
          <ProtectedRoute>
            <CreateTrip />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id"
        element={
          <ProtectedRoute>
            <TripDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/edit"
        element={
          <ProtectedRoute>
            <EditTrip />
          </ProtectedRoute>
        }
      />
      <Route
        path="/itinerary/:tripId"
        element={
          <ProtectedRoute>
            <ItineraryBuilder />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/itinerary"
        element={
          <ProtectedRoute>
            <ItineraryBuilder />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/builder"
        element={
          <ProtectedRoute>
            <ItineraryBuilder />
          </ProtectedRoute>
        }
      />
      <Route
        path="/itinerary/:tripId/view"
        element={
          <ProtectedRoute>
            <ItineraryView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/itinerary/view"
        element={
          <ProtectedRoute>
            <ItineraryView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/view"
        element={
          <ProtectedRoute>
            <ItineraryView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <TripCalendar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/calendar/:tripId"
        element={
          <ProtectedRoute>
            <TripCalendar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/calendar"
        element={
          <ProtectedRoute>
            <TripCalendar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:tripId/calendar"
        element={
          <ProtectedRoute>
            <TripCalendar />
          </ProtectedRoute>
        }
      />
      <Route
        path="/budget/:tripId"
        element={
          <ProtectedRoute>
            <BudgetPlanner />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/budget"
        element={
          <ProtectedRoute>
            <BudgetPlanner />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trips/:id/budget-planner"
        element={
          <ProtectedRoute>
            <BudgetPlanner />
          </ProtectedRoute>
        }
      />
      <Route
        path="/discover"
        element={
          <ProtectedRoute>
            <CitySearch />
          </ProtectedRoute>
        }
      />
      <Route
        path="/discover/activities"
        element={
          <ProtectedRoute>
            <ActivitySearch />
          </ProtectedRoute>
        }
      />
      <Route
        path="/activities"
        element={
          <ProtectedRoute>
            <ActivitySearch />
          </ProtectedRoute>
        }
      />

      {/* Fallback route */}
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />}
      />
    </Routes>
  );
}
