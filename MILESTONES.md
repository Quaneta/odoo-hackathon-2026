# GlobeTrotter - Project Milestones & Roadmap

This document serves as the primary coordination dashboard for developers, designers, and AI coding tools working on **GlobeTrotter**. It defines what needs to be built, work in progress, completed features, task dependencies, and acceptance criteria.

---

## 🤝 Team Collaboration Rules

1. **Task Assignment**: Before starting work on any task, update the task owner and change status to `🟡 IN PROGRESS`.
2. **Coordination**: Do not modify another teammate's active feature or shared module without prior coordination.
3. **Status Updates**: Update task checkboxes and milestone statuses immediately upon completing work.
4. **Documentation**: Document architectural shifts or new technical decisions in [`CONTEXT.md`](file:///d:/GlobleTrotter/CONTEXT.md).
5. **Clean Commits**: Keep git commits focused and atomic. Never commit secrets, credentials, or `.env` files.
6. **Verification**: Thoroughly test changes locally before marking any task or milestone criterion as completed.
7. **Breaking Changes**: Clearly communicate breaking API, route, or schema changes in team channels and issue threads.

---

## 📊 Milestone Overview & Status Summary

| ID | Milestone Name | Status | Priority | Core Dependencies |
| :--- | :--- | :--- | :--- | :--- |
| **M0** | Project Foundation | 🟢 COMPLETED | Critical | None |
| **M1** | Authentication | 🟢 COMPLETED | Critical | M0 |
| **M2** | Dashboard / Home | 🟢 COMPLETED | High | M1, M3 |
| **M3** | Trip Creation & Management | 🟢 COMPLETED | Critical | M0, M1 |
| **M4** | City Discovery | 🟢 COMPLETED | High | M3 |
| **M5** | Activity Discovery | 🟢 COMPLETED | High | M4 |
| **M6** | Itinerary Builder (Core) | 🔴 NOT STARTED | Critical | M3, M4, M5 |
| **M7** | Itinerary View | 🔴 NOT STARTED | High | M6 |
| **M8** | Budget & Cost Breakdown | 🔴 NOT STARTED | High | M6 |
| **M9** | Calendar / Timeline | 🟢 COMPLETED | Medium | M6, M7 |
| **M10** | Public Sharing | 🔴 NOT STARTED | Medium | M7 |
| **M11** | Profile / Settings | 🔴 NOT STARTED | Medium | M1 |
| **M12** | Admin / Analytics (Optional) | 🔴 NOT STARTED | Low | M1, M2 |
| **M13** | UI/UX Polish | 🔴 NOT STARTED | High | M0 - M11 |
| **M14** | Testing & QA | 🔴 NOT STARTED | Critical | M0 - M13 |
| **M15** | Deployment | 🔴 NOT STARTED | Critical | M14 |

---

## 🎯 Detailed Milestones

### MILESTONE 0 — Project Foundation
* **Status**: 🟡 IN PROGRESS
* **Owner**: Lead Engineer / DevOps
* **Priority**: Critical
* **Dependencies**: None

#### Tasks:
- [x] Initial directory structure setup (`frontend/`, `backend/`, `docs/`, `tests/`)
- [x] React + Vite frontend scaffolding & configuration
- [x] Metadata & documentation files (`README.md`, `CONTEXT.md`, `MILESTONES.md`)
- [x] Repository git configuration (`.gitignore`, `.env.example`, `.env`)
- [x] Initialize Django REST Framework backend app in `backend/` with PostgreSQL DB setup & app models
- [ ] Install essential frontend libraries (`react-router-dom`, `axios`, `tailwindcss`, `lucide-react`)
- [ ] Configure React Router foundation in `frontend/src/routes/`
- [ ] Create core layout wrappers in `frontend/src/layouts/` (Navbar, Sidebar, Footer, AppLayout)

#### Acceptance Criteria:
- [ ] Frontend application compiles and runs cleanly via `npm run dev`.
- [ ] Router navigates between placeholder public and protected routes without errors.
- [x] Environment variables load correctly from `.env`.
- [x] Backend server initializes, connects to PostgreSQL, and executes all database migrations.

#### Notes:
- Root directory scaffold, Vite + React app setup, and Django backend with PostgreSQL setup & migrations completed. Router and frontend layout setup are currently in progress.

---

### MILESTONE 1 — Authentication
* **Status**: 🟢 COMPLETED
* **Owner**: Auth & Security Team
* **Priority**: Critical
* **Dependencies**: Milestone 0

#### Tasks:
- [x] Design Auth Context (`AuthContext.jsx`) and custom hook (`useAuth.js`)
- [x] Create Login page component (`src/pages/auth/Login.jsx`)
- [x] Create Signup page component (`src/pages/auth/Signup.jsx`)
- [x] Create Forgot Password page component (`src/pages/auth/ForgotPassword.jsx`)
- [x] Implement backend Auth routes (`/api/auth/login`, `/api/auth/signup`, `/api/auth/me`)
- [x] Implement JWT token generation, cookie/local storage persistence, and header interceptors
- [x] Build `ProtectedRoute` guard component for client-side route security
- [x] Implement logout handler with token invalidation and redirect behavior

#### Acceptance Criteria:
- [x] Unauthenticated user is redirected to `/login` when accessing protected routes.
- [x] Successful login stores session token and redirects user to `/dashboard`.
- [x] Logout invalidates token, clears session state, and redirects user to `/login`.
- [x] User session persists on page refresh if token remains valid.

---

### MILESTONE 2 — Dashboard / Home
* **Status**: 🟢 COMPLETED
* **Owner**: Frontend Team
* **Priority**: High
* **Dependencies**: Milestone 1, Milestone 3

#### Tasks:
- [x] Develop Dashboard layout in `src/pages/dashboard/Dashboard.jsx`
- [x] Build personalized user welcome header with dynamic greeting
- [x] Create "Upcoming Trips" highlight card section
- [x] Create "Recent Trips" carousel/grid section
- [x] Add "Plan New Trip" quick action CTA button
- [x] Integrate recommended destinations widget
- [x] Build summary budget highlights widget

#### Acceptance Criteria:
- [x] Dashboard displays personalized data belonging to the logged-in user.
- [x] Clicking "Plan New Trip" launches the trip creation flow.
- [x] Upcoming and recent trips display correct status, date ranges, and destination previews.

---

### MILESTONE 3 — Trip Creation & Management
* **Status**: 🟢 COMPLETED
* **Owner**: Full-Stack Team
* **Priority**: Critical
* **Dependencies**: Milestone 0, Milestone 1

#### Tasks:
- [x] Build Create Trip form page (`src/pages/trips/CreateTrip.jsx`)
- [x] Implement fields: Trip Name, Start Date, End Date, Description, Cover Image URL
- [x] Build backend Trip CRUD API (`/api/trips`)
- [x] Create "My Trips" overview page (`src/pages/trips/MyTrips.jsx`)
- [x] Build trip card components with status badges (Draft, Upcoming, Active, Completed)
- [x] Implement trip edit page (`src/pages/trips/EditTrip.jsx`)
- [x] Implement trip detail view (`src/pages/trips/TripDetails.jsx`)
- [x] Implement trip deletion with confirmation dialog
- [x] Add search and status filtering to trip list

#### Acceptance Criteria:
- [x] A newly created trip is saved to the database and appears in "My Trips".
- [x] User can edit trip metadata (name, dates, cover photo) with real-time UI updates.
- [x] User can delete a trip, removing it from the database and UI.

---

### MILESTONE 4 — City Discovery
* **Status**: 🟢 COMPLETED
* **Owner**: Frontend / API Team
* **Priority**: High
* **Dependencies**: Milestone 3

#### Tasks:
- [x] Build City Search page/component (`src/pages/discovery/CitySearch.jsx`)
- [x] Create city data model & backend view (`/api/destinations/`)
- [x] Implement region and search filters
- [x] Build City Card component with region and cost index tags
- [x] Implement "Plan Trip Here" action redirecting to trip creation flow

#### Acceptance Criteria:
- [x] Users can search and filter cities by name, region, or cost.
- [x] Selecting "Plan Trip Here" launches the trip creation flow for target city.

---

### MILESTONE 5 — Activity Discovery
* **Status**: 🟢 COMPLETED
* **Owner**: Frontend / API Team
* **Priority**: High
* **Dependencies**: Milestone 4

#### Tasks:
- [x] Build Activity Search component (`src/pages/discovery/ActivitySearch.jsx`)
- [x] Implement category filters (Culture, Food, Adventure, Sightseeing, Relaxation)
- [x] Add cost and estimated duration filter controls
- [x] Build Activity Card with pricing, duration, and rating indicators (`src/components/discovery/ActivityCard.jsx`)
- [x] Implement "Add Activity to Itinerary" day-selector modal (`src/components/discovery/AddActivityModal.jsx`)
- [x] Implement "Remove Activity" functionality with backend cascade safety
- [x] Implement backend Activity and Itinerary endpoints with multi-filter query support

#### Acceptance Criteria:
- [x] Users can search activities per destination city.
- [x] Adding an activity attaches it to the specified trip, city stop, and itinerary day.
- [x] Removing an activity deletes only the itinerary association while preserving the master activity.

---

### MILESTONE 6 — Itinerary Builder (CORE)
* **Status**: 🟢 COMPLETED
* **Owner**: Core Product Team
* **Priority**: Critical
* **Dependencies**: Milestone 3, Milestone 4, Milestone 5

#### Tasks:
- [x] Build Itinerary Builder workspace (`src/pages/itinerary/ItineraryBuilder.jsx`)
- [x] Implement multi-city stop manager (add/remove stops, adjust days per city)
- [x] Build city re-ordering drag-and-drop / arrow control mechanism
- [x] Implement automatic calendar date assignment across city stops
- [x] Create day-wise activity schedule canvas
- [x] Build activity time-slot manager (Start time, Duration, Activity Cost)
- [x] Implement custom activity creation form
- [x] Build activity re-ordering within a day

#### Acceptance Criteria:
- [x] User can build a complete multi-city itinerary with sequential days and stops.
- [x] Reordering cities automatically updates dates and activity sequencing.
- [x] Activity time slots, durations, and costs persist correctly.

---

### MILESTONE 7 — Itinerary View
* **Status**: 🟢 COMPLETED
* **Owner**: Frontend Team
* **Priority**: High
* **Dependencies**: Milestone 6

#### Tasks:
- [x] Build clean, read-only Itinerary Summary View (`src/pages/itinerary/ItineraryView.jsx`)
- [x] Design city-grouped accordion / tabbed layout
- [x] Render chronological activity blocks with icons, times, locations, and costs
- [x] Provide print-friendly CSS stylesheet layout
- [x] Implement list vs timeline view toggle switch

#### Acceptance Criteria:
- [x] The view accurately reflects all city stops, dates, and activity items from the builder.
- [x] Layout is clean, readable, and printable.

---

### MILESTONE 8 — Budget & Cost Breakdown
* **Status**: 🔴 NOT STARTED
* **Owner**: Full-Stack Team
* **Priority**: High
* **Dependencies**: Milestone 6

#### Tasks:
- [ ] Build Budget Dashboard (`src/pages/budget/BudgetPlanner.jsx`)
- [ ] Categorize expenses: Transport, Accommodation, Activities, Meals, Miscellaneous
- [ ] Calculate total estimated trip cost and average cost per day
- [ ] Implement target budget limit input with remaining balance indicator
- [ ] Build visual progress bars and category breakdown pie/bar charts
- [ ] Implement budget warning triggers when expenses exceed allocated limits

#### Acceptance Criteria:
- [ ] Adding, editing, or deleting activities/expenses updates total and category costs in real time.
- [ ] Budget warnings display when total cost exceeds target trip budget.

---

### MILESTONE 9 — Calendar / Timeline
* **Status**: 🟢 COMPLETED
* **Owner**: Frontend Team
* **Priority**: Medium
* **Dependencies**: Milestone 6, Milestone 7

#### Tasks:
- [x] Build visual Calendar view (`src/pages/calendar/TripCalendar.jsx`)
- [x] Implement horizontal Timeline Gantt chart showing city stay durations
- [x] Implement day expansion drawer to view scheduled activities
- [x] Color-code timeline bars by city destination
- [x] Support quick date adjustment handles via direct navigation to Itinerary Builder

#### Acceptance Criteria:
- [x] Calendar and timeline accurately represent all city stops, travel transitions, and daily activities.

---

### MILESTONE 10 — Public Sharing
* **Status**: 🔴 NOT STARTED
* **Owner**: Full-Stack / Security Team
* **Priority**: Medium
* **Dependencies**: Milestone 7

#### Tasks:
- [ ] Implement shareable trip token generator backend endpoint (`/api/trips/:id/share`)
- [ ] Build Public Itinerary page (`src/pages/shared/PublicItinerary.jsx`)
- [ ] Ensure public shared route operates without requiring user login
- [ ] Display trip summary, city sequence, activities, and daily schedules in read-only mode
- [ ] Implement "Copy Trip to My Account" feature for authenticated viewers

#### Acceptance Criteria:
- [ ] Unauthenticated users can view shared itineraries via unique share token URL.
- [ ] Shared view is strictly read-only and prevents unauthorized modifications.

---

### MILESTONE 11 — Profile / Settings
* **Status**: 🔴 NOT STARTED
* **Owner**: Frontend / Auth Team
* **Priority**: Medium
* **Dependencies**: Milestone 1

#### Tasks:
- [ ] Build User Profile page (`src/pages/profile/UserProfile.jsx`)
- [ ] Allow editing profile details (Full Name, Bio, Avatar Photo URL)
- [ ] Implement travel preference selectors (Preferred currency, Travel style)
- [ ] Create Account Security tab (Change password)
- [ ] Implement Account Deletion flow with confirmation safety prompt

#### Acceptance Criteria:
- [ ] Profile updates persist in database and update Navbar/Header avatar.
- [ ] Password updates enforce security validation rules.

---

### MILESTONE 12 — Admin / Analytics (OPTIONAL)
* **Status**: 🔴 NOT STARTED
* **Owner**: Analytics Team
* **Priority**: Low (Optional)
* **Dependencies**: Milestone 1, Milestone 2

#### Tasks:
- [ ] Build Admin Dashboard layout (`src/pages/admin/AdminDashboard.jsx`)
- [ ] Implement user statistics widget (Total users, Active sessions)
- [ ] Implement trip metrics widget (Trips created, Most popular cities)
- [ ] Add destination content management tools (Add/edit cities & activities)

#### Acceptance Criteria:
- [ ] Accessible only to users with `admin` role.
- [ ] Displays key platform analytics without affecting user-facing application performance.

---

### MILESTONE 13 — UI/UX Polish
* **Status**: 🔴 NOT STARTED
* **Owner**: UI/UX & Frontend Team
* **Priority**: High
* **Dependencies**: Milestones 0 through 11

#### Tasks:
- [ ] Apply official GlobeTrotter color palette (Deep Ocean Blue `#0F2C59`, Tropical Teal `#00A896`, Sunset Orange `#F86F03`, Warm Sand `#F7F1E5`)
- [ ] Ensure fluid responsive layouts across Mobile (320px+), Tablet (768px+), and Desktop (1200px+)
- [ ] Design custom empty state illustrations for trips, activities, and budget views
- [ ] Add smooth loading skeleton screens for async API data fetching
- [ ] Implement toast notifications for success, error, and info events
- [ ] Add micro-interactions (button hover states, card elevation shifts, smooth transitions)

#### Acceptance Criteria:
- [ ] Application reflects a cohesive, modern, travel-tech editorial design.
- [ ] UI renders cleanly without broken elements or horizontal scroll overflows on mobile screens.

---

### MILESTONE 14 — Testing & QA
* **Status**: 🔴 NOT STARTED
* **Owner**: QA / Testing Team
* **Priority**: Critical
* **Dependencies**: Milestones 0 through 13

#### Tasks:
- [ ] Write unit tests for utility functions, math formatters, and budget calculators
- [ ] Write integration tests for Authentication flow (Login, Signup, Protected Routes)
- [ ] Write E2E test suite for core user journey (Create Trip → Add Cities → Add Activities → View Budget → Share)
- [ ] Conduct cross-browser testing (Chrome, Edge, Firefox, Safari)
- [ ] Perform mobile responsiveness audit across iOS and Android viewport sizes

#### Acceptance Criteria:
- [ ] Core E2E user workflow completes without errors.
- [ ] Budget calculation logic achieves 100% test coverage.
- [ ] All protected routes properly block unauthenticated access.

---

### MILESTONE 15 — Deployment
* **Status**: 🔴 NOT STARTED
* **Owner**: DevOps Team
* **Priority**: Critical
* **Dependencies**: Milestone 14

#### Tasks:
- [ ] Configure production build environment variables in host provider (Vercel / Netlify / Render)
- [ ] Configure frontend production build pipeline (`npm run build`)
- [ ] Configure production database (MongoDB Atlas / PostgreSQL hosting)
- [ ] Deploy backend API service to production server
- [ ] Set up CORS policies and SSL HTTPS certificates
- [ ] Perform post-deployment smoke testing on production live URLs

#### Acceptance Criteria:
- [ ] Production frontend and backend apps are deployed, secured via HTTPS, and operational.
- [ ] Live database stores and retrieves user trip data successfully.
- [ ] Zero secrets or API keys are exposed in git commits or public bundles.

---

**Last Updated**: August 22, 2026  
**Documentation Status**: Active Roadmap
