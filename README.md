# 🌍 GlobeTrotter
### Empowering Personalized Travel Planning

GlobeTrotter is a modern, personalized multi-city travel planning platform designed to streamline complex trip ideation, itinerary scheduling, budget tracking, and travel sharing into a single, intuitive workspace.

---

## 📖 Project Overview

Planning multi-city travel is often a overwhelming experience spread across multiple browser tabs, spreadsheets, note apps, and map services. Travelers struggle to coordinate stay durations, sequence city stops, schedule daily activities, track budget allocations, and share itineraries with companions.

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

## ✨ Key Features

| Feature | Description | Status |
| :--- | :--- | :--- |
| 🔐 **Authentication** | User registration, login, session persistence, and protected routes | 🔴 Pending |
| 🏠 **Personalized Dashboard** | Overview of upcoming trips, recent plans, and quick actions | 🔴 Pending |
| 🧳 **Trip Creation** | Multi-step trip builder for specifying title, dates, and cover images | 🔴 Pending |
| 📍 **City Discovery** | Destination search with region, popularity, and cost index filters | 🔴 Pending |
| 🎯 **Activity Discovery** | Search attractions and activities by category, price, and duration | 🔴 Pending |
| 🗺️ **Multi-City Itinerary Builder** | Day-by-day activity scheduler with stop re-ordering | 🔴 Pending |
| 💰 **Budget & Cost Breakdown** | Expense tracker with visual charts vs target budget limits | 🔴 Pending |
| 📅 **Calendar / Timeline** | Visual timeline & Gantt chart of travel days and activities | 🔴 Pending |
| 🤝 **Public Trip Sharing** | Shareable read-only itinerary URLs for external viewers | 🔴 Pending |
| 👤 **Profile & Settings** | User preferences, avatar management, and security settings | 🔴 Pending |
| 📊 **Admin Analytics (Optional)** | Platform engagement metrics and destination management | 🔴 Pending |

> **Current Implementation Note**: The project is currently in the **foundation & scaffolding phase**. Component structures and build configurations are established; feature implementation is ongoing as outlined in [`MILESTONES.md`](file:///d:/GlobleTrotter/MILESTONES.md).

---

## 🔄 User Workflow

```text
Login / Signup
      ↓
Dashboard (Overview & Quick Actions)
      ↓
Create Trip (Title, Start & End Dates)
      ↓
Add Cities (Define city stops & stay durations)
      ↓
Set Dates (Assign dates per destination)
      ↓
Add Activities (Browse & select attractions per city)
      ↓
Build Itinerary (Drag & drop day-by-day scheduler)
      ↓
Budget (Assign expenses & review category breakdowns)
      ↓
Calendar / Timeline (Inspect visual travel timeline)
      ↓
Share (Generate public view link)
      ↓
Logout
```

---

## 🖥️ Application Screens

The planned user interface includes the following core screens:
1. **Login / Signup Screen** (`/login`, `/signup`)
2. **User Dashboard** (`/dashboard`)
3. **Create Trip Wizard** (`/trips/new`)
4. **My Trips Overview** (`/trips`)
5. **City Search & Discovery** (`/discover`)
6. **Activity Explorer** (`/discover/activities`)
7. **Itinerary Builder Workspace** (`/itinerary/:tripId`)
8. **Itinerary Read-Only View** (`/itinerary/:tripId/view`)
9. **Budget & Cost Breakdown** (`/budget/:tripId`)
10. **Trip Calendar & Timeline** (`/calendar/:tripId`)
11. **Shared Public Itinerary** (`/share/:shareToken`)
12. **User Profile & Settings** (`/profile`)
13. **Admin Analytics Dashboard** (`/admin`)

---

## 🛠️ Technology Stack

### Frontend
* **Core Library**: React 18.3.1
* **Build Tool**: Vite 5.4.0
* **Language**: JavaScript (JSX)
* **Styling & UI**: Tailwind CSS, Custom CSS, Lucide React / React Icons
* **Routing**: React Router DOM *(Target setup)*

### Backend
* **Framework**: Python 3.10+ / Django 4.x & Django REST Framework (DRF)
* **Database**: PostgreSQL (Managed via Django ORM)
* **Authentication**: JWT (JSON Web Tokens via `djangorestframework-simplejwt`)
* **API Architecture**: RESTful API JSON services (`/api/`)

---

## 📁 Project Structure

```text
GlobeTrotter/
├── README.md                 # Project documentation for developers & judges
├── CONTEXT.md                # Single Source of Truth architecture document
├── MILESTONES.md             # Project roadmap and team task tracking
├── .gitignore                # Git ignore configuration
├── .env.example              # Environment variables template
│
├── frontend/                 # Client React application
│   ├── package.json          # Frontend scripts & dependencies
│   ├── vite.config.js        # Vite config with '@' path alias
│   ├── index.html            # Application HTML entrypoint
│   │
│   └── src/                  # React source files
│       ├── assets/           # Static media assets
│       ├── components/       # Reusable UI components
│       ├── pages/            # Page view components (auth, dashboard, trips, etc.)
│       ├── layouts/          # Page layout wrappers (Navbar, Footer, AppLayout)
│       ├── routes/           # Router & protected route guards
│       ├── context/          # React Contexts (AuthContext, TripContext)
│       ├── hooks/            # Custom React hooks
│       ├── services/         # API HTTP services
│       ├── utils/            # Helper utilities & formatters
│       ├── data/             # Static mock data
│       ├── styles/           # Global styles & Tailwind configuration
│       ├── App.jsx           # Root application component
│       └── main.jsx          # DOM entrypoint
│
├── backend/                  # Django REST Framework backend application
│   ├── manage.py             # Django management script
│   ├── config/               # Django project settings, urls, asgi/wsgi
│   ├── common/               # Shared utilities, pagination, permissions
│   ├── requirements.txt      # Python dependencies
│   └── apps/                 # Modular Django apps (accounts, trips, itinerary, budget, etc.)
├── docs/                     # Documentation directory (architecture, api, database, ui-ux)
└── tests/                    # Automated testing suites
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher
* **Python**: v3.10 or higher
* **PostgreSQL**: v14.0 or higher

### 1. Clone the Repository
```bash
git clone https://github.com/Quaneta/odoo-hackathon-2026.git
cd GlobeTrotter
```

### 2. Frontend Setup
Navigate to the `frontend` directory and install dependencies:
```bash
cd frontend
npm install
```

Start the Vite development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

Available frontend scripts:
* `npm run dev`: Starts the local Vite development server with HMR.
* `npm run build`: Compiles production assets into the `dist/` directory.
* `npm run preview`: Previews the production build locally.

### 3. Backend Setup
Navigate to the `backend` directory, set up a Python virtual environment, and install dependencies:
```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
The backend API server will run at `http://localhost:8000`.

### 4. Environment Configuration
Copy `.env.example` to create your local `.env` file:
```bash
cp .env.example .env
```

---

## 🔑 Environment Variables

The application relies on the following environment variable keys (see `.env.example`):

```text
# Frontend
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_TITLE=GlobeTrotter

# Backend (Django)
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=postgres://user:password@localhost:5432/globetrotter_db
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

> **Security Warning**: Never commit actual secret keys, API credentials, or passwords to version control.

---

## 🔄 Development Workflow

To maintain code quality and team synchronization:
1. **Branching**: Create a feature branch from `main` (`git checkout -b feature/feature-name`).
2. **Implementation**: Implement code following component reusability guidelines in [`CONTEXT.md`](file:///d:/GlobleTrotter/CONTEXT.md).
3. **Local Verification**: Test changes locally (`npm run dev`).
4. **Documentation**: Update [`CONTEXT.md`](file:///d:/GlobleTrotter/CONTEXT.md) and [`MILESTONES.md`](file:///d:/GlobleTrotter/MILESTONES.md) if adding new components or completing tasks.
5. **Commit**: Keep commits focused and descriptive (`git commit -m "feat: add city search filters"`).
6. **Push & Pull Request**: Push your feature branch and open a Pull Request for team review.

---

## 📚 Project Documentation

* **[`CONTEXT.md`](file:///d:/GlobleTrotter/CONTEXT.md)**: **Single Source of Truth** — Complete architectural specification, design rules, state management model, and feature implementation table.
* **[`MILESTONES.md`](file:///d:/GlobleTrotter/MILESTONES.md)**: **Development Roadmap** — 16 high-level team milestones, acceptance criteria, task tracking, and collaboration rules.
* **`docs/`**: Subdirectories for `architecture/`, `api/`, `database/`, and `ui-ux/` specifications.

---

## 🎨 UI/UX Design System

GlobeTrotter adopts an **editorial, travel-focused, spacious, and modern aesthetic**.

* **Visual Inspiration**: [https://globetrotter-ten-sigma.vercel.app/](https://globetrotter-ten-sigma.vercel.app/) *(Used strictly as visual inspiration for layout and feel; no code or branding copied)*.
* **Color Palette**:
  * **Deep Ocean Blue** (`#0F2C59`)
  * **Tropical Teal** (`#00A896`)
  * **Sunset Orange** (`#F86F03`)
  * **Warm Sand** (`#F7F1E5`)
  * **Nature Green** (`#2E8B57`)
  * **Deep Charcoal** (`#1A1A1A`)
  * **Pure White** (`#FFFFFF`)

---

## 👥 Team Collaboration Rules

* **Sync Regularly**: Pull the latest changes from `main` before starting new tasks.
* **Branch Isolation**: Work strictly on isolated feature branches.
* **No Direct Shared Mutation**: Coordinate with teammates before modifying shared context or global layouts.
* **Track Milestones**: Update task checkboxes in [`MILESTONES.md`](file:///d:/GlobleTrotter/MILESTONES.md) upon completing work.
* **Zero Secrets**: Never commit passwords, tokens, or live `.env` files.

---

## 🚦 Current Status

| Component | Status | Description |
| :--- | :--- | :--- |
| **Directory Scaffold** | 🟢 Completed | Root files and frontend/backend folder hierarchy created |
| **Vite & React Setup** | 🟢 Completed | React 18, Vite 5, `package.json`, and entrypoints configured |
| **Documentation** | 🟢 Completed | `README.md`, `CONTEXT.md`, and `MILESTONES.md` written |
| **Routing & Auth** | 🟡 In Progress | Router setup and authentication flow configuration |
| **Core Feature Suite** | 🔴 Pending | Trips, Itineraries, Discovery, Budget, and Shared features pending |

---

## 🗺️ Project Roadmap

For the detailed 16-stage development roadmap, task breakdowns, dependencies, and acceptance criteria, please refer to [`MILESTONES.md`](file:///d:/GlobleTrotter/MILESTONES.md).

---

## 📄 License

*No formal license has been selected for this repository yet.*

---

**Last Updated**: August 22, 2026
