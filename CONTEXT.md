# CONTEXT.md - GlobeTrotter Single Source of Truth

---

## 1. Project Overview

**GlobeTrotter** is a personalized multi-city travel planning platform designed to simplify, structure, and enhance the end-to-end trip planning experience for travelers.

Unlike traditional single-destination travel tools, GlobeTrotter enables users to plan complex multi-city journeys seamlessly. The platform provides a centralized hub where users can:

* **Create multi-city trips** with customizable destinations and travel dates.
* **Manage travel stops & durations** across multiple cities.
* **Discover cities & activities** tailored to user interests and budgets.
* **Build granular itineraries** with day-by-day activity scheduling.
* **Estimate & track trip costs** with real-time budget breakdowns per city and category.
* **Visualize trips** through interactive timeline and calendar views.
* **Share trip plans** via public/shared itinerary links.
* **Manage user profile & travel preferences** for personalized recommendations.

---

## 2. Problem Statement

Travelers planning multi-city or complex trips often face fragmented planning experiences. They must rely on separate spreadsheets, note-taking apps, booking engines, map services, and messaging apps to manage dates, budgets, activities, and transport details.

### Key Pain Points Solved by GlobeTrotter:
1. **Fragmented Information**: Centralizes itinerary, budget, city details, and dates into a unified workspace.
2. **Lack of Multi-City Budget Transparency**: Provides cost estimations and actual expense tracking categorized by city and item (accommodation, transport, activities, dining).
3. **Complex Schedule Visualization**: Offers visual calendar and timeline views to clarify transit times and daily activity sequences.
4. **Friction in Sharing**: Enables single-click itinerary sharing with travel companions or the public.

---

## 3. Product Vision

### Mission
To empower travelers to explore the world with confidence by providing an intuitive, beautiful, and intelligent multi-city travel planning workspace.

### Intended User Experience
The GlobeTrotter experience is designed to feel **effortless, inspiring, and structured**. Users transition naturally from high-level trip ideation (choosing cities and dates) to fine-grained itinerary scheduling and budget management.

---

## 4. Core Features

| Feature | Purpose | Current Implementation Status | Relevant Route / Page | Important Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **Login / Signup** | User authentication and session management | 🔴 PLANNED / NOT IMPLEMENTED | `/login`, `/signup` | Supports email/password & social login; issues auth token. |
| **Dashboard / Home** | Overview of upcoming/past trips & quick actions | 🔴 PLANNED / NOT IMPLEMENTED | `/dashboard` | Displays active trips, weather widgets, and quick-create actions. |
| **Create Trip** | Wizard/modal to define multi-city destinations & dates | 🔴 PLANNED / NOT IMPLEMENTED | `/trips/new` | Multi-step form capturing trip name, start/end dates, and cities. |
| **My Trips** | List and filter created trips | 🔴 PLANNED / NOT IMPLEMENTED | `/trips` | Card grid of user trips with search, status filters, and deletion. |
| **Itinerary Builder** | Day-by-day activity organizer per city stop | 🟡 PARTIAL (Backend Complete) | `/itinerary/:tripId`, `/api/trips/:id/itinerary/` | Retrieve, create, update, and delete itinerary items for trip stops. |
| **Itinerary View** | Read-only summary view of complete trip schedule | 🔴 PLANNED / NOT IMPLEMENTED | `/itinerary/:tripId/view` | Clean printable/shareable breakdown of daily activities. |
| **City Search** | Destination discovery and city information | 🟡 PARTIAL (Backend Complete) | `/discover`, `/api/destinations/` | Search destinations by name, country, region, popularity, and cost. |
| **Activity Search** | Activity exploration per destination | 🟡 PARTIAL (Backend Complete) | `/discover/activities`, `/api/activities/` | Filter activities by search query, destination, category, cost, and duration. |
| **Trip Budget & Cost Breakdown** | Expense tracking and budget allocation | 🔴 PLANNED / NOT IMPLEMENTED | `/budget/:tripId` | Category breakdown (lodging, flights, food, fun) vs target budget. |
| **Trip Calendar / Timeline** | Visual schedule representation | 🔴 PLANNED / NOT IMPLEMENTED | `/calendar/:tripId` | Interactive Gantt/Calendar view of cities, travel days, and events. |
| **Shared/Public Itinerary** | Public view for external users/friends | 🔴 PLANNED / NOT IMPLEMENTED | `/share/:shareToken` | Token-gated public read-only trip view. |
| **User Profile / Settings** | User preferences, currency, profile details | 🔴 PLANNED / NOT IMPLEMENTED | `/profile` | Manage user profile, avatar, preferred currency, and security. |
| **Admin / Analytics Dashboard** | Optional platform metric & content oversight | 🔴 PLANNED / NOT IMPLEMENTED | `/admin` | System admin view for user management and destination content. |

---

## 5. User Workflow

The intended end-to-end user workflow:

```text
Login / Signup
      ↓
Dashboard (Overview of active & past trips)
      ↓
Create / Open Trip (Define trip title, cover, and primary travel window)
      ↓
Destinations (Add cities, specify order of stops & duration in days)
      ↓
Dates (Assign specific calendar dates to city stops)
      ↓
Activities (Search & attach attraction/dining/travel items per stop)
      ↓
Itinerary (Organize activities into daily visual slots)
      ↓
Budget (Assign costs to items, review category breakdown against limits)
      ↓
Calendar / Timeline (Inspect overlapping events & travel transition days)
      ↓
Share (Generate shareable link or export summary)
      ↓
Logout
```

> **Note on Implementation State**: The project currently contains the repository directory scaffold. All workflow stages above are currently **PLANNED / NOT IMPLEMENTED**.

---

## 6. Authentication Flow

### Expected Authentication Architecture (PLANNED / NOT IMPLEMENTED)

* **Signup (`/signup`)**: Registers user credentials (email, password, full name). Validates inputs and stores credentials.
* **Login (`/login`)**: Authenticates user and receives a JWT token (or session cookie).
* **Forgot Password (`/forgot-password`)**: Triggers password reset email with secure token.
* **Auth State Management**: Managed centrally via React Context (`AuthContext`). Persists token in secure storage / HTTP-only cookie.
* **Protected Routes**: Custom route guard wrapper (`ProtectedRoute`) verifying authentication token before rendering protected pages (`/dashboard`, `/trips`, `/profile`). Unauthenticated access redirects to `/login`.
* **Logout**: Clears local session token and resets `AuthContext` state, redirecting user to `/login`.

---

## 7. Frontend Technology Stack

The detected frontend technology stack in `frontend/package.json`:

* **Core Library**: React 18.3.1
* **Build Tool / Dev Server**: Vite 5.4.0 (`@vitejs/plugin-react` 4.3.1)
* **Language**: JavaScript (JSX)
* **Styling & UI Components (Target Stack)**: Tailwind CSS, Custom CSS, Lucide React / React Icons (Planned additions)
* **Routing**: React Router DOM (Planned addition)

---

## 8. Backend Technology Stack

* **Current Implementation Status**: 🟡 **SCAFFOLDED / IN PROGRESS**
* **Repository State**: `backend/` directory scaffolded with modular apps (`accounts`, `trips`, `destinations`, `activities`, `itinerary`, `budget`, `sharing`, `analytics`).
* **Target Stack**:
  * **Framework**: Python 3.10+ / Django 4.x & Django REST Framework (DRF)
  * **Database**: PostgreSQL (Managed via Django ORM)
  * **Auth**: JWT (JSON Web Tokens via `djangorestframework-simplejwt`)
  * **API Architecture**: RESTful API JSON services (`/api/`)

---

## 9. Folder Structure

The current codebase structure:

```text
d:/GlobleTrotter/
├── README.md                 # Project overview and directory map
├── CONTEXT.md                # Single Source of Truth project documentation
├── MILESTONES.md             # Project milestones and tracking roadmap
├── .gitignore                # Git ignore rules for node, dist, and env files
├── .env.example              # Sample environment variables configuration
│
├── frontend/                 # Client React application
│   ├── package.json          # Frontend dependencies and scripts
│   ├── vite.config.js        # Vite configuration with alias setup (@ -> src)
│   ├── index.html            # HTML entrypoint
│   │
│   └── src/                  # React source files
│       ├── assets/           # Static images, icons, and media files
│       ├── components/       # Reusable UI components (buttons, cards, modals)
│       ├── pages/            # Feature pages directory
│       │   ├── auth/         # Login, Signup, Forgot Password pages
│       │   ├── dashboard/    # User home dashboard
│       │   ├── trips/        # Trip management & creation pages
│       │   ├── discover/     # City and activity discovery pages
│       │   ├── itinerary/    # Itinerary builder & viewer pages
│       │   ├── budget/       # Budget planner & cost breakdown pages
│       │   ├── calendar/     # Calendar & timeline view pages
│       │   ├── profile/      # User profile & settings pages
│       │   └── shared/       # Shared / public trip view pages
│       │
│       ├── layouts/          # Header, Footer, Sidebar, Navigation wrappers
│       ├── routes/           # Router configuration & protected route guards
│       ├── context/          # React Contexts (AuthContext, TripContext)
│       ├── hooks/            # Custom React hooks (useAuth, useTrip, etc.)
│       ├── services/         # API client & HTTP service functions
│       ├── utils/            # Helper functions, formatters, & validators
│       ├── data/             # Static mock data & constants
│       ├── styles/           # Global styles and theme CSS
│       │
│       ├── App.jsx           # Root application component
│       └── main.jsx          # React DOM render entrypoint
│
├── backend/                  # Server-side API application (PLANNED)
├── docs/                     # Documentation directory
│   ├── architecture/         # Technical architecture diagrams & docs
│   ├── api/                  # API specifications & contracts
│   ├── database/             # ER diagrams & schema documentation
│   └── ui-ux/                # Design guides & wireframe specs
└── tests/                    # Test suites (Unit, Integration, E2E)
```

---

## 10. Routing Architecture

### Planned Client-Side Routes

#### Public Routes
* `/` - Landing / Marketing Page
* `/login` - User Login Page
* `/signup` - User Registration Page
* `/forgot-password` - Password Reset Request
* `/share/:shareToken` - Public Shared Itinerary View

#### Protected Routes (Requires Auth Guard)
* `/dashboard` - User Main Dashboard
* `/trips` - All User Trips List
* `/trips/new` - Create Trip Wizard
* `/trips/:tripId` - Trip Overview & Details
* `/itinerary/:tripId` - Itinerary Builder
* `/budget/:tripId` - Trip Budget & Expenses
* `/calendar/:tripId` - Timeline & Calendar View
* `/discover` - City Discovery Page
* `/profile` - User Settings & Profile

---

## 11. State Management

### Planned Architecture

* **Authentication State (`AuthContext`)**: Stores current user profile, authentication status, token, and auth methods (`login`, `logout`, `signup`).
* **Trip Context (`TripContext`)**: Centralized state for currently active trip data (cities, dates, itinerary stops, activities, expenses).
* **Local State (`useState` / `useReducer`)**: Form inputs, UI modals, dropdown states, and view toggle controls.
* **Custom Hooks (`hooks/`)**:
  * `useAuth`: Access authentication context.
  * `useTrip`: Access active trip state and mutations.
  * `useDebounce`: Debounce search queries (city/activity search).

---

## 12. API / Service Layer

### Service Modules Architecture (`frontend/src/services/`)

All HTTP communication will be isolated in dedicated service modules:

| Service File | Purpose | Key Endpoints (Planned) |
| :--- | :--- | :--- |
| `apiClient.js` | Axios/Fetch wrapper with base URL & auth header interceptors | N/A |
| `authService.js` | Authentication calls | `POST /auth/login`, `POST /auth/signup`, `POST /auth/logout` |
| `tripService.js` | CRUD operations for user trips & stops | `GET /trips`, `POST /trips`, `GET /trips/:id`, `PUT /trips/:id` |
| `cityService.js` | Destination discovery & search | `GET /cities`, `GET /cities/:id` |
| `activityService.js` | Attraction & activity fetching | `GET /activities`, `GET /activities/search` |
| `budgetService.js` | Expense logging & budget calculations | `GET /trips/:id/expenses`, `POST /trips/:id/expenses` |

---

## 13. Data Flow

Data flows strictly in a uni-directional architecture:

```text
User Actions (UI Components in pages/)
      ↓
Custom Hooks / Context Actions (context/, hooks/)
      ↓
Service Layer (services/)
      ↓
API Endpoints / Database (backend/)
      ↓
State Update (Context / Local State)
      ↓
UI Re-render (React Components)
```

### Relational Entity Data Model (Conceptual)

```text
User
  └── Trip (1 to Many)
        ├── CityStop (1 to Many)
        │     └── ActivityItem (1 to Many)
        ├── ExpenseItem (1 to Many)
        └── ShareLink (1 to 1)
```

---

## 14. UI/UX Design System

### Design Direction
GlobeTrotter follows a **Modern, Clean, Premium, Travel-Focused, Editorial, Spacious, and Human-designed** aesthetic.

* **Visual Reference**: `https://globetrotter-ten-sigma.vercel.app/` *(Visual reference only; no code or branding copied)*.

### Official Approved Color Palette
* **Deep Ocean Blue**: `#0F2C59` (Primary Brand & Navigation)
* **Tropical Teal**: `#00A896` (Accent, Secondary Buttons & Highlights)
* **Sunset Orange**: `#F86F03` (Call-to-Action & Badges)
* **Warm Sand**: `#F7F1E5` (Backgrounds & Soft Card Fill)
* **Nature Green**: `#2E8B57` (Success States & Budget Surplus)
* **Deep Charcoal**: `#1A1A1A` (Primary Body Typography)
* **Pure White**: `#FFFFFF` (Card Surfaces & Modal Backgrounds)

### Key Styling Guidelines
* **Typography**: Clean sans-serif fonts with readable line heights and distinct heading hierarchy.
* **Cards & Surfaces**: Soft border radii (8px–16px), subtle ambient box shadows, and generous internal padding.
* **Photography**: High-quality imagery for city destinations and activity covers.
* **Responsiveness**: Mobile-first fluid grid layout for seamless tablet and smartphone usage.

---

## 15. Development Rules

1. **Component Reusability**: Check `src/components/` before writing a new UI component. Avoid duplicating buttons, inputs, or modal layouts.
2. **Preserve Working Logic**: Never comment out or break working code when introducing new features.
3. **Encapsulate API Calls**: Keep all HTTP requests strictly within `src/services/`. UI components must consume services via hooks or contexts.
4. **Centralized State**: Global trip and authentication data must reside in React Contexts, not scattered across local page states.
5. **Focused Components**: Keep presentation components presentational and extract complex logic into hooks or utility modules.
6. **Responsive Layouts**: Ensure every page layout adapts cleanly from 320px mobile screens to 1440px desktop screens.
7. **Security & Secrets**: Never hardcode API keys, database credentials, or secret tokens. Always utilize environment variables (`.env`).

---

## 16. Things That Must NOT Be Changed Casually

1. **Directory Taxonomy**: The modular structure under `src/pages/`, `src/components/`, `src/services/`, and `src/context/` must remain preserved.
2. **Approved Color Palette**: Core brand hex codes listed in Section 14 must be strictly adhered to.
3. **Environment Strategy**: Use `VITE_` prefix for Vite environment variables (`VITE_API_BASE_URL`).
4. **Single Source of Truth**: `CONTEXT.md` must be updated whenever architecture or major feature contracts change.

---

## 17. Current Implementation Status

| Component / Area | Status | Description |
| :--- | :--- | :--- |
| **Repository Structure** | 🟢 Implemented | Root files & full directory scaffold created (`frontend/src/pages/*`, `services`, `context`, etc.). |
| **Vite + React Setup** | 🟢 Implemented | Basic `package.json`, `vite.config.js`, `index.html`, `App.jsx`, `main.jsx`. |
| **Documentation Scaffold** | 🟢 Implemented | `README.md`, `CONTEXT.md`, `MILESTONES.md`, `.gitignore`, `.env.example`. |
| **Router Setup** | 🔴 Not Implemented | `React Router DOM` configuration in `src/routes/` pending setup. |
| **Auth System** | 🔴 Not Implemented | `AuthContext`, login/signup UI, and token persistence pending. |
| **Trip Management UI** | 🔴 Not Implemented | Trip wizard, list view, and detail view pending. |
| **Itinerary Builder** | 🔴 Not Implemented | Day-by-day scheduler and activity assignment pending. |
| **Budget Calculator** | 🔴 Not Implemented | Expense tracking and category breakdown pending. |
| **Calendar / Timeline** | 🔴 Not Implemented | Timeline visual components pending. |
| **Backend API** | 🔴 Not Implemented | Server routes, database models, and authentication services pending. |

---

## 18. Known Issues

* **Scaffold Phase**: The repository is currently in the initial scaffolding phase. Page components inside `src/pages/` are created as placeholder directories and await functional React component implementations.
* **Dependencies**: External dependencies such as `react-router-dom`, `tailwindcss`, `lucide-react`, `axios`, and `react-icons` need to be installed in `frontend/package.json` as development progresses.

---

## 19. Future Scope

* **AI Itinerary Generator**: Smart destination and schedule suggestions based on travel style and budget.
* **Real-time Co-Editing**: Collaborative trip planning with friends in real time.
* **Offline Access & Sync**: Progressive Web App (PWA) capabilities for offline itinerary viewing.
* **Currency Auto-Conversion**: Live exchange rate integration for multi-currency trips.
* **Export & Print**: Export complete trip itineraries to PDF or sync to Google/Apple Calendar.

---

**Last Updated**: August 22, 2026  
**Documentation Status**: Source of Truth
