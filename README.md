# 🌍 GlobeTrotter
### Empowering Personalized Travel Planning

GlobeTrotter is a modern, personalized multi-city travel planning platform designed to streamline complex trip ideation, itinerary scheduling, budget tracking, and travel sharing into a single, intuitive workspace.

---

## 📖 Project Overview

Planning multi-city travel is often an overwhelming experience spread across multiple browser tabs, spreadsheets, note apps, and map services. Travelers struggle to coordinate stay durations, sequence city stops, schedule daily activities, track budget allocations, and share itineraries with companions.

**GlobeTrotter** solves this by providing a unified travel workspace where users can:
* **Plan Multi-City Trips**: Define complex itineraries with customizable city stops and travel dates.
* **Discover Cities & Activities**: Explore top destinations and attach curated attractions directly to trip stops.
* **Build Daily Itineraries**: Schedule activities into day-by-day visual timelines.
* **Track Costs & Budgets**: Estimate total trip costs and monitor category breakdowns (lodging, transit, activities, meals).
* **Visualize Schedules**: Review trips through interactive timeline and calendar views.
* **Share Travel Plans**: Generate shareable links for friends, family, or fellow travelers.

---

## 🎯 Problem Statement

Traditional travel planning tools focus on single-destination bookings or isolated reservations. They fail to address the holistic needs of multi-city travelers who must manage:
1. **Multi-Destination Sequencing**: Deciding the logical flow of cities and stay durations.
2. **Synchronized Scheduling**: Mapping daily activities against actual travel dates.
3. **Multi-Category Budgeting**: Tracking expenses across cities and spending categories.
4. **Frictionless Sharing**: Exporting and sharing complete plans without messy screenshots or manual lists.

---

## ✨ Key Features & Implementation Status

| Feature | Description | Status |
| :--- | :--- | :---: |
| 🌐 **Landing Page** | Database-backed featured destinations, hero section, features grid & workflow | 🟢 Completed |
| 🔐 **Authentication** | JWT login, registration, persistent session, protected routes & Back buttons | 🟢 Completed |
| 🏠 **Personalized Dashboard** | Real-time user metrics, upcoming trips, destination recommendations & quick actions | 🟢 Completed |
| 🧳 **Trip Creation & Management** | Multi-step trip builder for title, dates, target budget & cover image | 🟢 Completed |
| 📍 **City Discovery** | PostgreSQL database search with region, popularity, and cost index filters | 🟢 Completed |
| 🎯 **Activity Discovery** | Search attractions by destination, category, price limit, and duration | 🟢 Completed |
| 🗺️ **Multi-City Itinerary Builder** | Day-by-day activity scheduler with item CRUD, duration & subtotal metrics | 🟢 Completed |
| 💰 **Budget & Cost Breakdown** | Expense ledger, category cost breakdown charts & budget limit warning alerts | 🟢 Completed |
| 📅 **Calendar / Timeline** | Visual horizontal Gantt timeline, day expansion modal & date assignments | 🟢 Completed |
| 🤝 **Public Trip Sharing** | Shareable token generator and public read-only itinerary page | 🟢 Completed |
| 🎨 **Custom UI Component System** | Accessible, responsive `CustomSelect` dropdown system matching theme | 🟢 Completed |

---

## 🔄 User Workflow

```text
Landing Page (Explore Destinations & Features)
      ↓
Login / Signup (with Back Button)
      ↓
Dashboard (Real User Overview & Metrics)
      ↓
Create Trip (Title, Start & End Dates, Target Budget)
      ↓
Add Cities (Define city stops & stay durations)
      ↓
Discover Activities (Filter by category, price & duration)
      ↓
Build Itinerary (Day-by-day scheduler & item CRUD)
      ↓
Budget Planner (Track expenses vs target budget limits)
      ↓
Calendar & Timeline (Inspect visual horizontal timeline)
      ↓
Public Trip Share (Generate read-only URL)
```

---

## 🖥️ Application Screens

The application includes the following core screens:
1. **Landing Page** (`/`)
2. **Login & Signup Screens** (`/login`, `/signup`)
3. **User Dashboard** (`/dashboard`)
4. **Create Trip Wizard** (`/trips/new`)
5. **My Trips Overview** (`/trips`)
6. **City Search & Discovery** (`/discover`)
7. **Activity Explorer** (`/discover/activities`)
8. **Itinerary Builder Workspace** (`/itinerary/:tripId`)
9. **Itinerary Read-Only View** (`/itinerary/:tripId/view`)
10. **Budget & Cost Breakdown** (`/budget/:tripId`)
11. **Trip Calendar & Timeline** (`/calendar/:tripId`)
12. **Shared Public Itinerary** (`/share/:shareToken`)

---

## 🛠️ Technology Stack

### Frontend
* **Core Library**: React 18.3.1
* **Build Tool**: Vite 5.4.0
* **Language**: JavaScript (JSX)
* **Routing**: React Router DOM (v6)
* **API Communication**: Axios with JWT Bearer Interceptors & Auto 401 Handling
* **UI Components**: `CustomSelect`, Modal System, Layout Wrappers (`Navbar`, `AppLayout`)

### Backend
* **Framework**: Python 3.10+ / Django 4.x & Django REST Framework (DRF)
* **Database**: PostgreSQL / SQLite (Managed via Django ORM)
* **Authentication**: JWT (JSON Web Tokens via `djangorestframework-simplejwt`)
* **API Architecture**: RESTful API JSON services (`/api/`)

---

## 📁 Project Structure

```text
GlobeTrotter/
├── README.md                 # Project documentation
├── CONTEXT.md                # Single Source of Truth architecture document
├── MILESTONES.md             # Development roadmap & milestone tracking
│
├── frontend/                 # Client React application
│   ├── package.json          # Frontend dependencies
│   ├── vite.config.js        # Vite build configuration
│   └── src/                  # React source code
│       ├── components/       # Reusable components (CustomSelect, Navbar, Modals)
│       ├── pages/            # Page components (LandingPage, Dashboard, Discovery, etc.)
│       ├── routes/           # AppRoutes with ProtectedRoute guards
│       ├── context/          # AuthContext & TripContext
│       ├── hooks/            # Custom React hooks (useAuth)
│       └── services/         # API HTTP services (api, cityService, activityService, etc.)
│
└── backend/                  # Django REST Framework backend application
    ├── manage.py             # Django management script
    ├── config/               # Django project settings & URL routing
    └── apps/                 # Django apps (accounts, destinations, activities, trips, itinerary, budget)
```

---

## 🚀 Quick Start Guide

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **Python**: v3.10 or higher

### 1. Backend Setup & Run
```bash
cd backend
python -m venv venv

# Activate Virtual Environment (Windows)
.\venv\Scripts\activate
# Activate Virtual Environment (macOS/Linux)
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py seed_cities       # Seeds initial curated cities into database
python manage.py seed_activities    # Seeds initial activities into database
python manage.py runserver 0.0.0.0:8000
```
Backend API will be running at `http://localhost:8000`.

### 2. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
Frontend will be running at `http://localhost:5173`.

### 3. Running Backend Tests & Production Build
```bash
# Run Django Backend Test Suite (42 tests)
cd backend
python manage.py test

# Run Frontend Production Build
cd frontend
npm run build
```

---

## 🎨 UI/UX Design System

GlobeTrotter adopts an **editorial, travel-focused, spacious, and modern aesthetic**.

* **Color Palette**:
  * **Deep Ocean Blue** (`#0F2C59`) — Primary Header & Branding
  * **Tropical Teal** (`#00A896`) — Action Buttons & Highlights
  * **Sunset Orange** (`#F86F03`) — Accent Badges & Highlights
  * **Warm Sand** (`#F7F1E5`) — Page Background
  * **Pure White** (`#FFFFFF`) — Container & Card Surfaces

---

## 🚦 Application Status Summary

| Component | Status | Description |
| :--- | :---: | :--- |
| **Directory Scaffold** | 🟢 Completed | Root files and frontend/backend folder hierarchy created |
| **Vite & React Setup** | 🟢 Completed | React 18, Vite 5, `package.json`, and entrypoints configured |
| **Documentation** | 🟢 Completed | `README.md`, `CONTEXT.md`, and `MILESTONES.md` fully updated |
| **Routing & Auth** | 🟢 Completed | Router setup, JWT token flow, and protected route guards |
| **Core Feature Suite** | 🟢 Completed | Trips, Itineraries, Discovery, Budget, Calendar & Shared features complete |
| **Custom Select UI** | 🟢 Completed | Reusable, accessible `CustomSelect` dropdown component system |

---

**Last Updated**: August 22, 2026
