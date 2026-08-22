# GlobeTrotter - Database Schema & ER Model Documentation

## 1. Overview & Entity Relationship Diagram

The database uses PostgreSQL managed via Django ORM. The design guarantees 3NF normalization, strict foreign key constraints, deletion safety rules, check constraints, and performance indexes.

```mermaid
erDiagram
    User ||--o{ Trip : "creates"
    User ||--o{ CommunityPost : "authors"
    Trip ||--o{ TripStop : "contains"
    Trip ||--o{ Expense : "tracks"
    Trip ||--o| CommunityPost : "shares (optional)"
    Destination ||--o{ TripStop : "located at"
    Destination ||--o{ Activity : "offers"
    TripStop ||--o{ ItineraryItem : "schedules"
    Activity ||--o{ ItineraryItem : "referenced by (optional)"
    ItineraryItem ||--o| Expense : "linked expense (optional)"
```

---

## 2. Database Entities Specification

### 2.1 `accounts_user` (`User`)
- **Table Name**: `accounts_user`
- **Description**: Stores user credentials, profile information, and system preferences.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | UUID | PK, Default: `uuid4` | Unique user identifier |
  | `username` | VARCHAR(150) | Unique, Indexed | Standard Django username |
  | `email` | VARCHAR(254) | Unique, Indexed | Primary login & contact email |
  | `first_name` | VARCHAR(150) | Nullable | User's given name |
  | `last_name` | VARCHAR(150) | Nullable | User's surname |
  | `avatar_url` | VARCHAR(500) | Nullable | Link to user avatar image |
  | `preferred_currency` | VARCHAR(3) | Default: `'USD'` | Preferred currency symbol/ISO |
  | `is_staff` / `is_active` | BOOLEAN | Default: False / True | Django permissions flags |
  | `date_joined` / `updated_at` | TIMESTAMP | Auto fields | System timestamps |

---

### 2.2 `trips_trip` (`Trip`)
- **Table Name**: `trips_trip`
- **Description**: Core entity representing a multi-city travel trip created by a user.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | UUID | PK, Default: `uuid4` | Unique trip identifier |
  | `user_id` | UUID | FK -> `accounts_user.id`, `ON DELETE CASCADE` | Trip owner |
  | `title` | VARCHAR(255) | NOT NULL | Trip title |
  | `description` | TEXT | Blank/Null | Optional trip description |
  | `start_date` | DATE | NOT NULL | Trip start date |
  | `end_date` | DATE | NOT NULL | Trip end date |
  | `target_budget` | DECIMAL(12,2) | Default: `0.00`, CHECK >= 0 | User-defined budget limit |
  | `cover_image_url` | VARCHAR(500) | Nullable | Cover photo URL |
  | `status` | VARCHAR(20) | Choices: PLANNED, ACTIVE, COMPLETED, CANCELLED | Trip execution state |
  | `created_at` / `updated_at` | TIMESTAMP | Auto fields | Creation & modification dates |

- **Check Constraints**:
  - `check_trip_dates`: `end_date >= start_date`
  - `check_trip_target_budget_positive`: `target_budget >= 0`
- **Indexes**:
  - B-Tree on `user_id`, `start_date`, `created_at`.

---

### 2.3 `destinations_destination` (`Destination`)
- **Table Name**: `destinations_destination`
- **Description**: Master catalog of global destination cities. Reused across trips.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | BIGINT | PK, Auto-increment | Unique destination ID |
  | `name` | VARCHAR(255) | NOT NULL | City name (e.g. "Tokyo") |
  | `country` | VARCHAR(255) | NOT NULL | Country name (e.g. "Japan") |
  | `region` | VARCHAR(255) | NOT NULL | Region / Continent |
  | `city_code` | VARCHAR(10) | Unique, Indexed | IATA code or slug |
  | `cost_index` | INTEGER | Default: 3 | Cost rating (1=Budget, 5=Luxury) |
  | `latitude` / `longitude` | DECIMAL(9,6) | Nullable | Geo-coordinates |
  | `image_url` | VARCHAR(500) | Nullable | City image banner |
  | `created_at` | TIMESTAMP | Auto field | System timestamp |

- **Unique Constraints**: `unique_together = ('name', 'country')`
- **Indexes**: Index on `country`, `region`, `cost_index`.

---

### 2.4 `itinerary_tripstop` (`TripStop`)
- **Table Name**: `itinerary_tripstop`
- **Description**: Sequential city stop within a trip, linking to a master `Destination`.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | BIGINT | PK, Auto-increment | Stop ID |
  | `trip_id` | UUID | FK -> `trips_trip.id`, `ON DELETE CASCADE` | Parent trip |
  | `destination_id` | BIGINT | FK -> `destinations_destination.id`, `ON DELETE PROTECT` | Catalog city stop |
  | `stop_order` | POSITIVE SMALLINT | NOT NULL | Sequence index (1, 2, 3...) |
  | `stay_days` | POSITIVE SMALLINT | Default: 1, CHECK >= 1 | Number of stay days |
  | `start_date` / `end_date` | DATE | Nullable | Derived stop dates |
  | `notes` | TEXT | Blank/Null | Notes for this city stop |

- **Unique Constraints**: `unique_together = ('trip', 'stop_order')`
- **Check Constraints**: `stay_days >= 1`
- **Indexes**: B-Tree on `trip_id`, `destination_id`.

---

### 2.5 `activities_activity` (`Activity`)
- **Table Name**: `activities_activity`
- **Description**: Master catalog of attractions & activity templates attached to a destination city.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | BIGINT | PK, Auto-increment | Activity ID |
  | `destination_id` | BIGINT | FK -> `destinations_destination.id`, `ON DELETE CASCADE` | Master city |
  | `name` | VARCHAR(255) | NOT NULL | Activity name |
  | `description` | TEXT | Blank | Overview |
  | `category` | VARCHAR(50) | Choices: LODGING, TRANSIT, FOOD, SIGHTSEEING, ADVENTURE, SHOPPING, OTHER | Activity category |
  | `estimated_cost` | DECIMAL(10,2) | Default: `0.00`, CHECK >= 0 | Catalog price estimate |
  | `estimated_duration_minutes` | POSITIVE INT | Default: 60 | Typical duration |
  | `rating` | DECIMAL(3,2) | Nullable | User rating (0.00 - 5.00) |
  | `image_url` | VARCHAR(500) | Nullable | Image URL |

- **Check Constraints**: `estimated_cost >= 0`
- **Indexes**: B-Tree on `destination_id`, `category`.

---

### 2.6 `itinerary_itineraryitem` (`ItineraryItem`)
- **Table Name**: `itinerary_itineraryitem`
- **Description**: Specific activity scheduled on a specific day of a `TripStop`.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | BIGINT | PK, Auto-increment | Scheduled item ID |
  | `trip_stop_id` | BIGINT | FK -> `itinerary_tripstop.id`, `ON DELETE CASCADE` | Parent city stop |
  | `activity_id` | BIGINT | FK -> `activities_activity.id`, `ON DELETE SET_NULL`, Nullable | Catalog template (Optional) |
  | `custom_name` | VARCHAR(255) | Blank/Null | Custom activity title |
  | `category` | VARCHAR(50) | Choices | Category classification |
  | `day_number` | POSITIVE SMALLINT | Default: 1 | Day number within city stop |
  | `start_time` | TIME | Nullable | Scheduled start time |
  | `duration_minutes` | POSITIVE INT | Default: 60 | Duration in minutes |
  | `cost` | DECIMAL(10,2) | Default: `0.00`, CHECK >= 0 | Estimated item cost |
  | `notes` | TEXT | Blank | Notes & confirmation codes |
  | `is_completed` | BOOLEAN | Default: False | Completion status |

- **Check Constraints**: `cost >= 0`
- **Indexes**: B-Tree on `trip_stop_id`, `day_number`.

---

### 2.7 `budget_expense` (`Expense`)
- **Table Name**: `budget_expense`
- **Description**: Actual financial expense logged against a `Trip`.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | UUID | PK, Default: `uuid4` | Expense ID |
  | `trip_id` | UUID | FK -> `trips_trip.id`, `ON DELETE CASCADE` | Parent trip |
  | `itinerary_item_id` | BIGINT | FK -> `itinerary_itineraryitem.id`, `ON DELETE SET_NULL`, Nullable | Linked item (Optional) |
  | `title` | VARCHAR(255) | NOT NULL | Expense description |
  | `category` | VARCHAR(50) | Choices: LODGING, TRANSIT, FOOD, ACTIVITIES, SHOPPING, MISC | Expense category |
  | `amount` | DECIMAL(10,2) | NOT NULL, CHECK >= 0 | Amount spent |
  | `expense_date` | DATE | NOT NULL | Transaction date |
  | `notes` | TEXT | Blank | Receipt / notes |

- **Check Constraints**: `amount >= 0`
- **Indexes**: B-Tree on `trip_id`, `category`, `expense_date`.

---

### 2.8 `sharing_communitypost` (`CommunityPost`)
- **Table Name**: `sharing_communitypost`
- **Description**: Publicly shared trip story or read-only shareable itinerary link.
- **Fields**:
  | Field Name | Type | Constraints | Description |
  |---|---|---|---|
  | `id` | UUID | PK, Default: `uuid4` | Post / Share ID |
  | `author_id` | UUID | FK -> `accounts_user.id`, `ON DELETE CASCADE` | Post author |
  | `trip_id` | UUID | FK -> `trips_trip.id`, `ON DELETE SET_NULL`, Nullable | Linked trip |
  | `title` | VARCHAR(255) | NOT NULL | Title |
  | `content` | TEXT | Blank | Story text / summary |
  | `share_token` | VARCHAR(64) | Unique, Indexed | Public URL token |
  | `is_public` | BOOLEAN | Default: True | Visibility status |
  | `likes_count` | POSITIVE INT | Default: 0 | Engagement counter |

- **Unique Constraints**: `unique_together = ('share_token',)`
- **Indexes**: B-Tree on `author_id`, `is_public`, `share_token`.

---

## 3. Database Quality Verification Rules

1. **Normalization**: 3NF enforced. Master catalogs (`Destination`, `Activity`) are decoupled from specific trip schedules (`TripStop`, `ItineraryItem`).
2. **Foreign Key Integrity**:
   - `CASCADE` used for child entities owned directly by a parent (`Trip` -> `TripStop` -> `ItineraryItem`, `Trip` -> `Expense`).
   - `PROTECT` used for master catalog entities (`TripStop` -> `Destination`).
   - `SET_NULL` used for optional cross-references (`ItineraryItem` -> `Activity`, `Expense` -> `ItineraryItem`).
3. **Budget Calculations**: Computed dynamically via ORM aggregations (`Sum`) to prevent data inconsistency.
