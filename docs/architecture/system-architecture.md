# GlobeTrotter - System Architecture

## Architecture Overview

GlobeTrotter follows a decoupled client-server architecture consisting of a React Single Page Application (SPA) frontend and a Django REST Framework (DRF) backend API connected to a PostgreSQL database.

```text
+-------------------------------------------------------+
|                 GlobeTrotter Client                   |
|                React (Vite) + Context                 |
+-------------------------------------------------------+
                           |
                     HTTP / REST API
                   JWT Authorization
                           |
+-------------------------------------------------------+
|                 GlobeTrotter Backend                  |
|                Django + DRF + SimpleJWT               |
+-------------------------------------------------------+
                           |
                      ORM / SQL
                           |
+-------------------------------------------------------+
|                  PostgreSQL Database                  |
+-------------------------------------------------------+
```

## Frontend Layer
- **Framework**: React 18 with Vite
- **Routing**: React Router DOM
- **State**: React Context (`AuthContext`, `TripContext`) & Local State
- **Services**: API Client (`services/api.js`) encapsulating Axios/Fetch requests

## Backend Layer
- **Framework**: Django 4.x & Django REST Framework
- **Authentication**: djangorestframework-simplejwt (JWT Access/Refresh tokens)
- **Modular Apps**: `accounts`, `trips`, `destinations`, `activities`, `itinerary`, `budget`, `sharing`, `analytics`

## Database Layer
- **DBMS**: PostgreSQL
- **ORM**: Django ORM
