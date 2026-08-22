# GlobeTrotter - API Specification

## Endpoints Overview

### Authentication (`/api/auth/`)
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - Obtain JWT access and refresh tokens
- `POST /api/auth/token/refresh/` - Refresh JWT access token
- `GET /api/auth/me/` - Retrieve current authenticated user profile

### Trips (`/api/trips/`)
- `GET /api/trips/` - List trips belonging to current user
- `POST /api/trips/` - Create a new trip
- `GET /api/trips/:id/` - Retrieve trip details with stops
- `PUT /api/trips/:id/` - Update trip metadata
- `DELETE /api/trips/:id/` - Delete trip

### Destinations (`/api/destinations/`)
- `GET /api/destinations/cities/` - Search and filter cities
- `GET /api/destinations/cities/:id/` - Get city details

### Activities (`/api/activities/`)
- `GET /api/activities/` - Search activities by city, category, or budget
- `GET /api/activities/:id/` - Get activity details

### Itinerary (`/api/itinerary/`)
- `GET /api/trips/:trip_id/itinerary/` - Get day-wise itinerary for a trip
- `POST /api/trips/:trip_id/itinerary/items/` - Add activity item to itinerary day
- `PUT /api/itinerary/items/:id/` - Update item time/notes
- `DELETE /api/itinerary/items/:id/` - Remove activity item

### Budget (`/api/budget/`)
- `GET /api/trips/:trip_id/budget/` - Get category cost breakdown vs target budget
- `POST /api/trips/:trip_id/expenses/` - Log custom expense

### Sharing (`/api/sharing/`)
- `GET /api/share/:token/` - Get read-only public trip details
