# GlobeTrotter - System Architecture Specification

## 1. Executive Summary

**GlobeTrotter** is a multi-city travel planning platform built using a modern decoupled client-server architecture:
- **Frontend**: React 18 Single Page Application (SPA) powered by Vite, Tailwind CSS, and React Router DOM.
- **Backend API**: Python 3.10+ / Django 4.2+ & Django REST Framework (DRF) serving RESTful JSON endpoints.
- **Database**: PostgreSQL 14+ managed via Django ORM.
- **Authentication**: JWT (JSON Web Tokens) using `djangorestframework-simplejwt`.

---

## 2. High-Level System Architecture

```text
+-------------------------------------------------------------------+
|                        GlobeTrotter Client                        |
|             React 18 (Vite) + Tailwind CSS + Context              |
+-------------------------------------------------------------------+
                                 |
                        HTTPS / REST API (JSON)
                    Authorization: Bearer <JWT>
                                 |
+-------------------------------------------------------------------+
|                        GlobeTrotter Backend                       |
|               Django 4.2+ & Django REST Framework                 |
|  [accounts] [trips] [destinations] [activities]                   |
|  [itinerary] [budget] [sharing] [analytics]                       |
+-------------------------------------------------------------------+
                                 |
                            Django ORM
                                 |
+-------------------------------------------------------------------+
|                        PostgreSQL Database                        |
+-------------------------------------------------------------------+
```

---

## 3. Modular Backend App Architecture

The backend is organized into 8 domain-driven Django apps inside `backend/apps/`:

| App | Responsibility | Core Models |
|---|---|---|
| `apps.accounts` | User registration, authentication, profile & currency preferences | `User` |
| `apps.trips` | Trip management, target budgets, dates, status tracking | `Trip` |
| `apps.destinations` | Shared catalog of global cities and destination metadata | `Destination` |
| `apps.activities` | Shared catalog of curated attraction & activity templates | `Activity` |
| `apps.itinerary` | Multi-city sequencing (`TripStop`) and day-by-day scheduling (`ItineraryItem`) | `TripStop`, `ItineraryItem` |
| `apps.budget` | Expense tracking, category breakdowns, budget annotations | `Expense` |
| `apps.sharing` | Public itinerary links and community post sharing | `CommunityPost` |
| `apps.analytics` | Platform metrics & engagement analytics (Admin) | Views / Aggregations |

---

## 4. Security & Authentication Architecture

1. **User Authentication**:
   - Extended custom user model: `apps.accounts.models.User` (inherits `AbstractUser`).
   - Authentication via `/api/auth/login/` returning an `access` token (short-lived) and a `refresh` token.
   - Protected endpoints require `Authorization: Bearer <access_token>` header.

2. **Permissions Model**:
   - `IsAuthenticated` for managing user trips, stops, itinerary items, and expenses.
   - `IsOwnerOrReadOnly` for user-created content (e.g., trips, posts).
   - `AllowAny` for destination search, catalog activities, and public shared trip links (`/api/share/<share_token>/`).

---

## 5. Derived Data & Calculation Strategy

To avoid data drift, all financial and scheduling totals are calculated dynamically via ORM aggregations or serializer annotations:
- **Total Actual Expenses**: `Sum('expenses__amount')` for a given `Trip`.
- **Estimated Itinerary Cost**: `Sum('stops__itinerary_items__cost')` across all `TripStop`s.
- **Remaining Budget**: `target_budget - total_actual_expenses`.
- **Category Cost Breakdown**: `GROUP BY category` query on `Expense`.
