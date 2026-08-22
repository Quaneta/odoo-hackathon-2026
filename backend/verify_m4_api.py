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
from apps.trips.models import Trip, TripStatus
from apps.itinerary.models import TripStop
from datetime import date

client = APIClient()

print("--- 1. GET /api/destinations/ ---")
res = client.get('/api/destinations/')
print(f"Status: {res.status_code}, Total Cities Count: {len(res.data)}")

print("\n--- 2. GET /api/destinations/?search=Tokyo ---")
res_search = client.get('/api/destinations/?search=Tokyo')
print(f"Status: {res_search.status_code}, Found: {len(res_search.data)}")
print(json.dumps(res_search.data, indent=2, default=str))

print("\n--- 3. GET /api/destinations/?region=Asia ---")
res_region = client.get('/api/destinations/?region=Asia')
print(f"Status: {res_region.status_code}, Cities in Asia: {len(res_region.data)}")

print("\n--- 4. GET /api/destinations/?cost=low ---")
res_cost = client.get('/api/destinations/?cost=low')
print(f"Status: {res_cost.status_code}, Low Cost Cities: {len(res_cost.data)}")

print("\n--- 5. GET /api/destinations/?popularity=high ---")
res_pop = client.get('/api/destinations/?popularity=high')
print(f"Status: {res_pop.status_code}, High Popularity Cities: {len(res_pop.data)}")

tokyo = Destination.objects.filter(city_code='TYO').first()

if tokyo:
    print(f"\n--- 6. GET /api/destinations/{tokyo.id}/ ---")
    res_detail = client.get(f'/api/destinations/{tokyo.id}/')
    print(f"Status: {res_detail.status_code}")
    print(json.dumps(res_detail.data, indent=2, default=str))

print("\n--- 7. POST /api/trips/<id>/stops/ ---")
user, _ = User.objects.get_or_create(username='devuser', email='dev@example.com')
trip = Trip.objects.create(
    user=user,
    title='Asian Exploration 2026',
    description='Trip across Tokyo and Bangkok',
    start_date=date(2026, 9, 1),
    end_date=date(2026, 9, 15),
    target_budget=4000.00
)

print(f"Created Test Trip UUID: {trip.id}")

if tokyo:
    stop_res1 = client.post(f'/api/trips/{trip.id}/stops/', {'destination_id': tokyo.id, 'stay_days': 5, 'notes': 'Visit Shibuya Crossing'}, format='json')
    print(f"Add Tokyo Stop Status: {stop_res1.status_code}")
    print(json.dumps(stop_res1.data, indent=2, default=str))

    print("\n--- Testing Duplicate City Stop ---")
    stop_res_dup = client.post(f'/api/trips/{trip.id}/stops/', {'destination_id': tokyo.id}, format='json')
    print(f"Duplicate Tokyo Stop Status: {stop_res_dup.status_code}")
    print(json.dumps(stop_res_dup.data, indent=2, default=str))

print("\n--- Testing Invalid Trip UUID ---")
res_inv_trip = client.post('/api/trips/00000000-0000-0000-0000-000000000000/stops/', {'destination_id': 1}, format='json')
print(f"Invalid Trip Status: {res_inv_trip.status_code}")

print("\n--- Testing Invalid City ID ---")
res_inv_city = client.post(f'/api/trips/{trip.id}/stops/', {'destination_id': 99999}, format='json')
print(f"Invalid City Status: {res_inv_city.status_code}")
print(json.dumps(res_inv_city.data, indent=2, default=str))
