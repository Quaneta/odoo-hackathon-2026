# GlobeTrotter - REST API Specification

## 1. Overview & Base URL

- **Base URL**: `http://localhost:8000/api/`
- **Format**: JSON (`Content-Type: application/json`)
- **Authentication**: JWT Authorization Header (`Authorization: Bearer <access_token>`)

---

## 2. Authentication Endpoints (`/api/auth/`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register/` | Public | Register new user account |
| `POST` | `/api/auth/login/` | Public | Authenticate user & return JWT tokens |
| `POST` | `/api/auth/token/refresh/` | Public | Refresh JWT access token |
| `GET` | `/api/auth/me/` | Authenticated | Retrieve current user profile |
| `PUT/PATCH` | `/api/auth/me/` | Authenticated | Update user profile & preferred currency |

---

## 3. Trips Endpoints (`/api/trips/`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/trips/` | Authenticated | List all trips for authenticated user |
| `POST` | `/api/trips/` | Authenticated | Create a new multi-city trip |
| `GET` | `/api/trips/:id/` | Authenticated | Retrieve trip details with stops and budget summary |
| `PUT/PATCH` | `/api/trips/:id/` | Authenticated | Update trip title, dates, target budget, or status |
| `DELETE` | `/api/trips/:id/` | Authenticated | Delete trip and associated stops & expenses |

---

## 4. Destinations Catalog Endpoints (`/api/destinations/`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/destinations/cities/` | Public | Search & filter master destination cities |
| `GET` | `/api/destinations/cities/:id/` | Public | Retrieve destination details and top activities |
| `POST` | `/api/destinations/cities/` | Admin | Create master destination city |

---

## 5. Activities Catalog Endpoints (`/api/activities/`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/activities/` | Public | Search catalog activities by destination and category |
| `GET` | `/api/activities/:id/` | Public | Get activity details |
| `POST` | `/api/activities/` | Admin | Create master catalog activity |

---

## 6. Multi-City Itinerary Endpoints (`/api/itinerary/`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/trips/:trip_id/stops/` | Authenticated | List city stops for a trip |
| `POST` | `/api/trips/:trip_id/stops/` | Authenticated | Add a city stop (`Destination`) to a trip |
| `PUT/PATCH` | `/api/stops/:stop_id/` | Authenticated | Re-order city stop or change stay duration |
| `DELETE` | `/api/stops/:stop_id/` | Authenticated | Remove city stop from trip |
| `GET` | `/api/stops/:stop_id/items/` | Authenticated | List scheduled itinerary items for a city stop |
| `POST` | `/api/stops/:stop_id/items/` | Authenticated | Schedule an activity on a day |
| `PUT/PATCH` | `/api/itinerary/items/:id/` | Authenticated | Update scheduled item time, cost, or notes |
| `DELETE` | `/api/itinerary/items/:id/` | Authenticated | Remove scheduled item |

---

## 7. Budget & Expense Endpoints (`/api/budget/`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/trips/:trip_id/budget/` | Authenticated | Get budget summary (target vs actual, category breakdown) |
| `GET` | `/api/trips/:trip_id/expenses/` | Authenticated | List logged expenses for a trip |
| `POST` | `/api/trips/:trip_id/expenses/` | Authenticated | Log a new actual expense |
| `PUT/PATCH` | `/api/expenses/:id/` | Authenticated | Update expense details |
| `DELETE` | `/api/expenses/:id/` | Authenticated | Delete expense record |

---

## 8. Sharing & Community Endpoints (`/api/sharing/`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/share/:share_token/` | Public | Access read-only public trip itinerary |
| `GET` | `/api/community/posts/` | Public | Browse public community trip posts |
| `POST` | `/api/community/posts/` | Authenticated | Publish trip story / shareable post |
| `POST` | `/api/community/posts/:id/like/` | Authenticated | Like a community post |
