import os
import sys
import json
import django

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from apps.activities.models import Activity

client = APIClient()

print("--- 1. GET /api/activities/ ---")
res = client.get('/api/activities/')
print(f"Status: {res.status_code}, Total Activities Count: {len(res.data)}")

print("\n--- 2. GET /api/activities/?search=temple ---")
res_search = client.get('/api/activities/?search=temple')
print(f"Status: {res_search.status_code}, Found: {len(res_search.data)}")
print(json.dumps(res_search.data, indent=2, default=str))

print("\n--- 3. GET /api/activities/?destination=Tokyo ---")
res_dest = client.get('/api/activities/?destination=Tokyo')
print(f"Status: {res_dest.status_code}, Activities in Tokyo: {len(res_dest.data)}")

print("\n--- 4. GET /api/activities/?category=FOOD ---")
res_cat = client.get('/api/activities/?category=FOOD')
print(f"Status: {res_cat.status_code}, Food Activities: {len(res_cat.data)}")

print("\n--- 5. GET /api/activities/?cost=free ---")
res_cost = client.get('/api/activities/?cost=free')
print(f"Status: {res_cost.status_code}, Free Activities: {len(res_cost.data)}")

print("\n--- 6. GET /api/activities/?duration=short ---")
res_dur = client.get('/api/activities/?duration=short')
print(f"Status: {res_dur.status_code}, Short Duration Activities: {len(res_dur.data)}")

act = Activity.objects.first()
if act:
    print(f"\n--- 7. GET /api/activities/{act.id}/ ---")
    res_detail = client.get(f'/api/activities/{act.id}/')
    print(f"Status: {res_detail.status_code}")
    print(json.dumps(res_detail.data, indent=2, default=str))

print("\n--- 8. GET /api/activities/999999/ (Invalid ID 404 Test) ---")
res_404 = client.get('/api/activities/999999/')
print(f"Status: {res_404.status_code}")
