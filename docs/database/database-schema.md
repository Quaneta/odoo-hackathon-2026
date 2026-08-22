# GlobeTrotter - Database Schema

## PostgreSQL Data Schema

### `accounts_user`
- `id` (UUID / BigInt, Primary Key)
- `email` (VARCHAR 255, Unique)
- `first_name` (VARCHAR 150)
- `last_name` (VARCHAR 150)
- `avatar_url` (VARCHAR 500, Nullable)
- `preferred_currency` (VARCHAR 10, Default: 'USD')
- `created_at` (TIMESTAMP)

### `trips_trip`
- `id` (UUID / BigInt, Primary Key)
- `user_id` (FK -> accounts_user)
- `title` (VARCHAR 255)
- `description` (TEXT)
- `start_date` (DATE)
- `end_date` (DATE)
- `target_budget` (DECIMAL 12, 2)
- `cover_image_url` (VARCHAR 500)
- `created_at` (TIMESTAMP)

### `destinations_city`
- `id` (BigInt, Primary Key)
- `name` (VARCHAR 255)
- `country` (VARCHAR 255)
- `region` (VARCHAR 255)
- `cost_index` (INTEGER)
- `image_url` (VARCHAR 500)

### `itinerary_citystop`
- `id` (BigInt, Primary Key)
- `trip_id` (FK -> trips_trip)
- `city_id` (FK -> destinations_city)
- `order` (INTEGER)
- `stay_days` (INTEGER)

### `itinerary_activityitem`
- `id` (BigInt, Primary Key)
- `city_stop_id` (FK -> itinerary_citystop)
- `activity_name` (VARCHAR 255)
- `category` (VARCHAR 100)
- `scheduled_day` (INTEGER)
- `start_time` (TIME)
- `duration_minutes` (INTEGER)
- `cost` (DECIMAL 10, 2)
