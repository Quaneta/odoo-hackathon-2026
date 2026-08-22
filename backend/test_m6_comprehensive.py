import os
import sys
import django
from datetime import date, timedelta

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from apps.accounts.models import User
from apps.destinations.models import Destination
from apps.activities.models import Activity, ActivityCategory
from apps.trips.models import Trip
from apps.itinerary.models import TripStop, ItineraryItem

def run_milestone6_comprehensive_tests():
    print("==================================================")
    print("RUNNING MILESTONE 6 COMPREHENSIVE VERIFICATION")
    print("==================================================")

    client = APIClient()

    # 1. Setup Test Users
    user1, _ = User.objects.get_or_create(username='traveler1', email='traveler1@example.com')
    user2, _ = User.objects.get_or_create(username='traveler2', email='traveler2@example.com')

    # Setup Destinations
    udaipur, _ = Destination.objects.get_or_create(
        city_code='UDR',
        defaults={'name': 'Udaipur', 'country': 'India', 'region': 'Asia', 'cost_index': 2}
    )
    jodhpur, _ = Destination.objects.get_or_create(
        city_code='JDH',
        defaults={'name': 'Jodhpur', 'country': 'India', 'region': 'Asia', 'cost_index': 2}
    )
    jaipur, _ = Destination.objects.get_or_create(
        city_code='JAI',
        defaults={'name': 'Jaipur', 'country': 'India', 'region': 'Asia', 'cost_index': 3}
    )

    # Setup Curated Master Activities
    city_palace, _ = Activity.objects.get_or_create(
        destination=udaipur,
        name='City Palace',
        defaults={'category': ActivityCategory.SIGHTSEEING, 'estimated_cost': 300.0, 'estimated_duration_minutes': 120}
    )
    lake_pichola, _ = Activity.objects.get_or_create(
        destination=udaipur,
        name='Lake Pichola Boat Ride',
        defaults={'category': ActivityCategory.SIGHTSEEING, 'estimated_cost': 800.0, 'estimated_duration_minutes': 120}
    )

    initial_master_activities_count = Activity.objects.count()

    # Authenticate as user1
    client.force_authenticate(user=user1)

    # 2. Create Trip (Start: 2026-08-25)
    trip = Trip.objects.create(
        user=user1,
        title='Rajasthan Explorer 2026',
        description='Ahmedabad to Rajasthan Roadtrip',
        start_date=date(2026, 8, 25),
        end_date=date(2026, 8, 31),
        target_budget=20000.00
    )
    print(f"[TEST 1] Created Trip: {trip.title} (ID: {trip.id})")

    # 3. Add Multiple City Stops: Udaipur (2 days), Jodhpur (2 days), Jaipur (3 days)
    res_stop1 = client.post(f'/api/trips/{trip.id}/stops/', {
        'destination_id': udaipur.id,
        'stay_days': 2
    }, format='json')
    assert res_stop1.status_code == 201, f"Stop 1 creation failed: {res_stop1.data}"
    stop1_id = res_stop1.data['id']

    res_stop2 = client.post(f'/api/trips/{trip.id}/stops/', {
        'destination_id': jodhpur.id,
        'stay_days': 2
    }, format='json')
    assert res_stop2.status_code == 201, f"Stop 2 creation failed: {res_stop2.data}"
    stop2_id = res_stop2.data['id']

    res_stop3 = client.post(f'/api/trips/{trip.id}/stops/', {
        'destination_id': jaipur.id,
        'stay_days': 3
    }, format='json')
    assert res_stop3.status_code == 201, f"Stop 3 creation failed: {res_stop3.data}"
    stop3_id = res_stop3.data['id']

    print(f"[TEST 2] Added 3 Stops: Udaipur (ID: {stop1_id}), Jodhpur (ID: {stop2_id}), Jaipur (ID: {stop3_id})")

    # 4. Verify Automatic Date Calculations
    itin_res = client.get(f'/api/trips/{trip.id}/itinerary/')
    assert itin_res.status_code == 200, f"Get itinerary failed: {itin_res.data}"
    stops_data = itin_res.data['stops']

    assert stops_data[0]['start_date'] == '2026-08-25' and stops_data[0]['end_date'] == '2026-08-26', f"Stop 1 dates incorrect: {stops_data[0]}"
    assert stops_data[1]['start_date'] == '2026-08-27' and stops_data[1]['end_date'] == '2026-08-28', f"Stop 2 dates incorrect: {stops_data[1]}"
    assert stops_data[2]['start_date'] == '2026-08-29' and stops_data[2]['end_date'] == '2026-08-31', f"Stop 3 dates incorrect: {stops_data[2]}"
    print("[TEST 3] Automatic date calculations verified: Udaipur (Aug 25-26), Jodhpur (Aug 27-28), Jaipur (Aug 29-31)")

    # 5. Change Udaipur Stay Days: 2 -> 3 days and verify cascading recalculation
    patch_stop1 = client.patch(f'/api/trips/{trip.id}/stops/{stop1_id}/', {
        'stay_days': 3
    }, format='json')
    assert patch_stop1.status_code == 200

    itin_res = client.get(f'/api/trips/{trip.id}/itinerary/')
    stops_data = itin_res.data['stops']
    assert stops_data[0]['start_date'] == '2026-08-25' and stops_data[0]['end_date'] == '2026-08-27'
    assert stops_data[1]['start_date'] == '2026-08-28' and stops_data[1]['end_date'] == '2026-08-29'
    assert stops_data[2]['start_date'] == '2026-08-30' and stops_data[2]['end_date'] == '2026-09-01'
    print("[TEST 4] Duration change from 2 to 3 days successfully recalculated all subsequent dates")

    # 6. Reorder Cities: Jaipur (stop3) -> first, Udaipur (stop1) -> second, Jodhpur (stop2) -> third
    reorder_res = client.post(f'/api/trips/{trip.id}/stops/reorder/', {
        'stop_ids': [stop3_id, stop1_id, stop2_id]
    }, format='json')
    assert reorder_res.status_code == 200

    itin_res = client.get(f'/api/trips/{trip.id}/itinerary/')
    stops_data = itin_res.data['stops']
    assert stops_data[0]['id'] == stop3_id and stops_data[0]['start_date'] == '2026-08-25' and stops_data[0]['end_date'] == '2026-08-27'
    assert stops_data[1]['id'] == stop1_id and stops_data[1]['start_date'] == '2026-08-28' and stops_data[1]['end_date'] == '2026-08-30'
    assert stops_data[2]['id'] == stop2_id and stops_data[2]['start_date'] == '2026-08-31' and stops_data[2]['end_date'] == '2026-09-01'
    print("[TEST 5] City reordering persisted and recalculated sequential dates correctly")

    # 7. Add Curated Activity to Udaipur (Stop 1)
    act1_res = client.post(f'/api/trips/{trip.id}/stops/{stop1_id}/activities/', {
        'activity_id': city_palace.id,
        'day_number': 1,
        'start_time': '09:00:00',
        'duration_minutes': 120,
        'cost': 300.00
    }, format='json')
    assert act1_res.status_code == 201, f"Failed to add curated activity: {act1_res.data}"
    act1_id = act1_res.data['id']

    # 8. Add Custom Activity to Udaipur (Stop 1)
    custom_act_res = client.post(f'/api/trips/{trip.id}/stops/{stop1_id}/activities/', {
        'custom_name': 'Lunch Experience at 1559 AD',
        'category': 'FOOD',
        'day_number': 1,
        'start_time': '13:00:00',
        'duration_minutes': 60,
        'cost': 500.00,
        'notes': 'Booked outdoor garden table'
    }, format='json')
    assert custom_act_res.status_code == 201, f"Failed to add custom activity: {custom_act_res.data}"
    custom_act_id = custom_act_res.data['id']

    # 9. Verify NO master activity dataset pollution
    assert Activity.objects.count() == initial_master_activities_count, "Master activity table was polluted by custom activity!"
    print("[TEST 6] Curated & Custom activities added successfully without master dataset pollution")

    # 10. Add Third Activity on Same Day & Reorder Activities
    act3_res = client.post(f'/api/trips/{trip.id}/stops/{stop1_id}/activities/', {
        'activity_id': lake_pichola.id,
        'day_number': 1,
        'start_time': '17:00:00',
        'duration_minutes': 120,
        'cost': 800.00
    }, format='json')
    assert act3_res.status_code == 201
    act3_id = act3_res.data['id']

    # Reorder activities: act3 -> first, act1 -> second, custom_act -> third
    reorder_act_res = client.post('/api/itinerary/items/reorder/', {
        'item_ids': [act3_id, act1_id, custom_act_id]
    }, format='json')
    assert reorder_act_res.status_code == 200

    # 11. Update Activity Time and Cost
    patch_act = client.patch(f'/api/itinerary/items/{act1_id}/', {
        'start_time': '10:00:00',
        'cost': 350.00,
        'notes': 'Audio guide included'
    }, format='json')
    assert patch_act.status_code == 200
    assert patch_act.data['start_time'] == '10:00:00'
    assert float(patch_act.data['cost']) == 350.00
    print("[TEST 7] Activity reordering and time/cost editing verified")

    # 12. Unauthorized Access Protection Test
    client.force_authenticate(user=user2)
    unauthorized_res = client.patch(f'/api/itinerary/items/{act1_id}/', {'cost': 0})
    assert unauthorized_res.status_code == 404, "User2 was able to modify User1's itinerary item!"

    unauthorized_stop = client.delete(f'/api/trips/{trip.id}/stops/{stop1_id}/')
    assert unauthorized_stop.status_code == 404, "User2 was able to delete User1's trip stop!"
    print("[TEST 8] Security and ownership checks verified")

    # 13. Re-authenticate as User1 and verify full persistence on refresh
    client.force_authenticate(user=user1)
    full_itin = client.get(f'/api/trips/{trip.id}/itinerary/')
    assert full_itin.status_code == 200
    assert full_itin.data['total_cities'] == 3
    assert full_itin.data['total_activities'] == 3
    print(f"[TEST 9] Final Itinerary Estimated Cost: ${full_itin.data['estimated_itinerary_cost']:.2f}")

    print("\n==================================================")
    print("ALL MILESTONE 6 TESTS PASSED SUCCESSFULLY! (9/9)")
    print("==================================================")

if __name__ == '__main__':
    run_milestone6_comprehensive_tests()
