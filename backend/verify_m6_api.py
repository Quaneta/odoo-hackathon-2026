import os
import sys
import json
import django

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.destinations.models import Destination
from apps.activities.models import Activity
from apps.trips.models import Trip
from apps.itinerary.models import TripStop, ItineraryItem
from datetime import date

client = APIClient()

print("--- 1. Setup Test Data ---")
user, _ = User.objects.get_or_create(username='m6user', email='m6@example.com')
trip = Trip.objects.create(
    user=user,
    title='Grand Tour of Europe 2026',
    description='Paris and Rome Itinerary',
    start_date=date(2026, 9, 1),
    end_date=date(2026, 9, 10),
    target_budget=3500.00
)
tokyo = Destination.objects.filter(city_code='TYO').first()
paris = Destination.objects.filter(city_code='PAR').first()

paris_stop = TripStop.objects.create(
    trip=trip,
    destination=paris,
    stop_order=1,
    stay_days=4,
    notes='Hotel in Le Marais'
)

eiffel_act = Activity.objects.filter(destination=paris).first()
tokyo_act = Activity.objects.filter(destination=tokyo).first()

print(f"Created Trip UUID: {trip.id}")
print(f"Created Paris Stop ID: {paris_stop.id}")

print("\n--- 2. POST /api/trips/<trip_id>/itinerary/items/ (Add Valid Eiffel Tower Item) ---")
post_res = client.post(f'/api/trips/{trip.id}/itinerary/items/', {
    'trip_stop_id': paris_stop.id,
    'activity_id': eiffel_act.id if eiffel_act else None,
    'category': 'SIGHTSEEING',
    'day_number': 1,
    'start_time': '10:00:00',
    'duration_minutes': 180,
    'cost': 65.00,
    'notes': 'Booked morning entry'
}, format='json')
print(f"Status: {post_res.status_code}")
print(json.dumps(post_res.data, indent=2, default=str))

item_id = post_res.data.get('id')

print("\n--- 3. Testing Destination Mismatch (Tokyo Activity on Paris Stop) ---")
mismatch_res = client.post(f'/api/trips/{trip.id}/itinerary/items/', {
    'trip_stop_id': paris_stop.id,
    'activity_id': tokyo_act.id if tokyo_act else None,
    'category': 'SIGHTSEEING',
    'day_number': 1
}, format='json')
print(f"Status: {mismatch_res.status_code}")
print(json.dumps(mismatch_res.data, indent=2, default=str))

print("\n--- 4. GET /api/trips/<trip_id>/itinerary/ (Fetch Full Nested Itinerary) ---")
get_res = client.get(f'/api/trips/{trip.id}/itinerary/')
print(f"Status: {get_res.status_code}")
print(json.dumps(get_res.data, indent=2, default=str))

if item_id:
    print(f"\n--- 5. PATCH /api/itinerary/items/{item_id}/ (Update Item) ---")
    patch_res = client.patch(f'/api/itinerary/items/{item_id}/', {
        'notes': 'Updated: Purchased fast-pass ticket',
        'is_completed': True
    }, format='json')
    print(f"Status: {patch_res.status_code}")
    print(json.dumps(patch_res.data, indent=2, default=str))

    print(f"\n--- 6. DELETE /api/itinerary/items/{item_id}/ ---")
    del_res = client.delete(f'/api/itinerary/items/{item_id}/')
    print(f"Status: {del_res.status_code}")
