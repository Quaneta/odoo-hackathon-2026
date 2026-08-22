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
from apps.itinerary.services import ItineraryService

def run_milestone7_verification():
    print("==================================================")
    print("RUNNING MILESTONE 7 (ITINERARY VIEW) VERIFICATION")
    print("==================================================")

    client = APIClient()

    # 1. Setup User and Test Trip
    user, _ = User.objects.get_or_create(username='viewer_user', email='viewer@example.com')
    client.force_authenticate(user=user)

    trip = Trip.objects.create(
        user=user,
        title='Rajasthan Heritage Journey',
        description='A cultural exploration across Udaipur, Jodhpur, and Jaipur.',
        start_date=date(2026, 8, 25),
        end_date=date(2026, 8, 31),
        target_budget=25000.00
    )
    print(f"[TEST 1] Setup Trip: {trip.title} (ID: {trip.id})")

    # 2. Setup Destinations
    udaipur, _ = Destination.objects.get_or_create(
        name='Udaipur',
        country='India',
        defaults={'city_code': 'UDR', 'region': 'Asia', 'cost_index': 2}
    )
    jodhpur, _ = Destination.objects.get_or_create(
        name='Jodhpur',
        country='India',
        defaults={'city_code': 'JDH', 'region': 'Asia', 'cost_index': 2}
    )
    jaipur, _ = Destination.objects.get_or_create(
        name='Jaipur',
        country='India',
        defaults={'city_code': 'JAI', 'region': 'Asia', 'cost_index': 3}
    )

    # 3. Add Stops: Udaipur (2d), Jodhpur (2d), Jaipur (3d)
    stop1 = ItineraryService.add_stop(trip, udaipur, stay_days=2)
    stop2 = ItineraryService.add_stop(trip, jodhpur, stay_days=2)
    stop3 = ItineraryService.add_stop(trip, jaipur, stay_days=3)

    print(f"[TEST 2] Added 3 City Stops: Udaipur ({stop1.start_date} to {stop1.end_date}), Jodhpur ({stop2.start_date} to {stop2.end_date}), Jaipur ({stop3.start_date} to {stop3.end_date})")

    # 4. Add Activities
    # Day 1 Udaipur: City Palace, Lunch
    cp_act, _ = Activity.objects.get_or_create(
        destination=udaipur,
        name='City Palace',
        defaults={'category': ActivityCategory.SIGHTSEEING, 'estimated_cost': 300.0, 'estimated_duration_minutes': 120}
    )
    ItineraryItem.objects.create(
        trip_stop=stop1,
        activity=cp_act,
        day_number=1,
        order=1,
        start_time='09:00:00',
        duration_minutes=120,
        cost=300.00,
        notes='Pre-booked entry'
    )
    # Custom activity on Day 1 Udaipur
    ItineraryItem.objects.create(
        trip_stop=stop1,
        custom_name='Lunch Experience at Jagat Niwas',
        category='FOOD',
        day_number=1,
        order=2,
        start_time='13:00:00',
        duration_minutes=60,
        cost=500.00,
        notes='Rooftop lake view table'
    )
    # Day 2 Udaipur: Lake Pichola
    lp_act, _ = Activity.objects.get_or_create(
        destination=udaipur,
        name='Lake Pichola Sunset Boat Ride',
        defaults={'category': ActivityCategory.SIGHTSEEING, 'estimated_cost': 800.0, 'estimated_duration_minutes': 120}
    )
    ItineraryItem.objects.create(
        trip_stop=stop1,
        activity=lp_act,
        day_number=2,
        order=1,
        start_time='17:00:00',
        duration_minutes=120,
        cost=800.00
    )

    # Day 1 Jodhpur (Day 3 overall): Mehrangarh Fort
    fort_act, _ = Activity.objects.get_or_create(
        destination=jodhpur,
        name='Mehrangarh Fort',
        defaults={'category': ActivityCategory.SIGHTSEEING, 'estimated_cost': 200.0, 'estimated_duration_minutes': 180}
    )
    ItineraryItem.objects.create(
        trip_stop=stop2,
        activity=fort_act,
        day_number=1,
        order=1,
        start_time='10:00:00',
        duration_minutes=180,
        cost=200.00
    )

    print("[TEST 3] Created scheduled master and custom activities")

    # 5. Fetch Full Itinerary via API endpoint consumed by ItineraryView
    res = client.get(f'/api/trips/{trip.id}/itinerary/')
    assert res.status_code == 200, f"Failed to get itinerary: {res.data}"
    data = res.data

    # Verify Summary Data
    assert data['trip_title'] == 'Rajasthan Heritage Journey'
    assert data['total_duration_days'] == 7
    assert data['total_cities'] == 3
    assert data['total_activities'] == 4
    assert float(data['estimated_itinerary_cost']) == 1800.00
    print(f"[TEST 4] Verified Summary Metrics: 7 days, 3 cities, 4 activities, $1800.00 total estimated cost")

    # Verify City Stops Sequence
    stops_data = data['stops']
    assert len(stops_data) == 3
    assert stops_data[0]['destination_details']['name'] == 'Udaipur'
    assert stops_data[0]['start_date'] == '2026-08-25' and stops_data[0]['end_date'] == '2026-08-26'

    assert stops_data[1]['destination_details']['name'] == 'Jodhpur'
    assert stops_data[1]['start_date'] == '2026-08-27' and stops_data[1]['end_date'] == '2026-08-28'

    assert stops_data[2]['destination_details']['name'] == 'Jaipur'
    assert stops_data[2]['start_date'] == '2026-08-29' and stops_data[2]['end_date'] == '2026-08-31'
    print("[TEST 5] Verified City Stops sequence and consecutive non-overlapping dates")

    # Verify Activities in Udaipur Stop
    udr_items = stops_data[0]['itinerary_items']
    assert len(udr_items) == 3
    # Day 1 items in chronological order
    day1_items = [item for item in udr_items if item['day_number'] == 1]
    assert len(day1_items) == 2
    assert day1_items[0]['display_name'] == 'City Palace' and day1_items[0]['start_time'] == '09:00:00'
    assert day1_items[1]['display_name'] == 'Lunch Experience at Jagat Niwas' and day1_items[1]['start_time'] == '13:00:00'
    assert day1_items[1]['custom_name'] == 'Lunch Experience at Jagat Niwas'

    # Day 2 item
    day2_items = [item for item in udr_items if item['day_number'] == 2]
    assert len(day2_items) == 1
    assert day2_items[0]['display_name'] == 'Lake Pichola Sunset Boat Ride'
    print("[TEST 6] Verified Day-wise grouping and chronological activity sequencing")

    # Verify Empty Stop (Jaipur with 0 activities)
    jpr_items = stops_data[2]['itinerary_items']
    assert len(jpr_items) == 0
    print("[TEST 7] Verified stop with no activities renders gracefully")

    print("\n==================================================")
    print("ALL MILESTONE 7 VERIFICATION TESTS PASSED! (7/7)")
    print("==================================================")

if __name__ == '__main__':
    run_milestone7_verification()
