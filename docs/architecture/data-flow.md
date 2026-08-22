# GlobeTrotter - Data Flow Documentation

## Data Flow Pipeline

```text
User Actions (UI Pages / Components)
      ↓
Custom Hooks / Context Providers (AuthContext, TripContext)
      ↓
Services Layer (services/api.js, tripService.js, etc.)
      ↓
HTTP REST Request (JWT Header)
      ↓
Django REST Views & Serializers (backend/apps/*)
      ↓
Django ORM / PostgreSQL Database
```

## Entities Relationship Flow

```text
User
  └── Trip (1 to N)
        ├── CityStop (1 to N)
        │     └── DayItinerary (1 to N)
        │           └── Activity (1 to N)
        ├── ExpenseItem (1 to N)
        └── SharedLink (1 to 1)
```
