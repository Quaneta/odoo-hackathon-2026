import os
import sys
import django
from decimal import Decimal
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
from apps.sharing.models import TripShare


def run_milestone10_verification_tests():
    print("==================================================")
    print("RUNNING MILESTONE 10 PUBLIC SHARING TESTS")
    print("==================================================")

    # 1. Setup Test Users
    owner, _ = User.objects.get_or_create(username='m10_owner', email='m10_owner@example.com')
    other_user, _ = User.objects.get_or_create(username='m10_copier', email='m10_copier@example.com')

    # Setup Destinations and Activities
    tokyo, _ = Destination.objects.get_or_create(
        city_code='TYO_M10',
        defaults={'name': 'Tokyo M10', 'country': 'Japan', 'region': 'Asia', 'cost_index': 4}
    )
    kyoto, _ = Destination.objects.get_or_create(
        city_code='KYO_M10',
        defaults={'name': 'Kyoto M10', 'country': 'Japan', 'region': 'Asia', 'cost_index': 3}
    )

    sensoji, _ = Activity.objects.get_or_create(
        destination=tokyo,
        name='Senso-ji Temple M10',
        defaults={'category': ActivityCategory.CULTURE, 'estimated_cost': 0.0, 'estimated_duration_minutes': 90}
    )
    fushimi, _ = Activity.objects.get_or_create(
        destination=kyoto,
        name='Fushimi Inari Shrine M10',
        defaults={'category': ActivityCategory.SIGHTSEEING, 'estimated_cost': 0.0, 'estimated_duration_minutes': 120}
    )

    # 2. Create Owner Trip with Stops & Activities
    trip = Trip.objects.create(
        user=owner,
        title='Japan Heritage Journey',
        description='A complete cultural route across Tokyo and Kyoto',
        start_date=date(2026, 10, 1),
        end_date=date(2026, 10, 5),
        target_budget=Decimal('35000.00'),
    )

    stop1 = TripStop.objects.create(
        trip=trip,
        destination=tokyo,
        stop_order=1,
        stay_days=2,
        start_date=date(2026, 10, 1),
        end_date=date(2026, 10, 2),
    )
    ItineraryItem.objects.create(
        trip_stop=stop1,
        activity=sensoji,
        day_number=1,
        order=1,
        cost=Decimal('500.00'),
        duration_minutes=90,
    )

    stop2 = TripStop.objects.create(
        trip=trip,
        destination=kyoto,
        stop_order=2,
        stay_days=3,
        start_date=date(2026, 10, 3),
        end_date=date(2026, 10, 5),
    )
    ItineraryItem.objects.create(
        trip_stop=stop2,
        activity=fushimi,
        day_number=1,
        order=1,
        cost=Decimal('700.00'),
        duration_minutes=120,
    )

    # Test 1: Unauthenticated request to generate share link MUST fail (401)
    unauth_client = APIClient()
    unauth_share = unauth_client.post(f'/api/trips/{trip.id}/share/')
    assert unauth_share.status_code == 401, f"Expected 401, got {unauth_share.status_code}"
    print("[PASS] Test 1: Unauthenticated user blocked from generating share links (401).")

    # Test 2: Non-owner cannot generate share link for another user's trip (404/403)
    other_client = APIClient()
    other_client.force_authenticate(user=other_user)
    non_owner_share = other_client.post(f'/api/trips/{trip.id}/share/')
    assert non_owner_share.status_code == 404, f"Expected 404, got {non_owner_share.status_code}"
    print("[PASS] Test 2: Non-owner blocked from generating share links for other users' trips.")

    # Test 3: Authenticated owner generates share link
    owner_client = APIClient()
    owner_client.force_authenticate(user=owner)
    share_res = owner_client.post(f'/api/trips/{trip.id}/share/')
    assert share_res.status_code == 200, f"Expected 200, got {share_res.status_code} {share_res.data}"
    share_data = share_res.json()
    assert share_data['is_active'] is True
    assert 'share_token' in share_data and len(share_data['share_token']) > 10
    share_token = share_data['share_token']
    print(f"[PASS] Test 3: Owner generated share link successfully (Token: {share_token}).")

    # Test 4: Idempotent call returns existing share token
    share_res_2 = owner_client.post(f'/api/trips/{trip.id}/share/')
    assert share_res_2.status_code == 200
    assert share_res_2.json()['share_token'] == share_token
    print("[PASS] Test 4: Idempotent share generation reuses existing active token.")

    # Test 5: Unauthenticated viewer opens public itinerary URL
    public_viewer = APIClient()
    public_res = public_viewer.get(f'/api/sharing/trips/{share_token}/')
    assert public_res.status_code == 200, f"Expected 200, got {public_res.status_code}"
    pub_data = public_res.json()

    assert pub_data['title'] == 'Japan Heritage Journey'
    assert pub_data['start_date'] == '2026-10-01'
    assert pub_data['end_date'] == '2026-10-05'
    assert pub_data['total_duration_days'] == 5
    assert pub_data['total_cities'] == 2
    assert pub_data['total_activities'] == 2
    assert pub_data['estimated_cost'] == 1200.0
    assert pub_data['author_name'] in ['m10_owner', '']
    assert len(pub_data['stops']) == 2
    assert pub_data['stops'][0]['destination_details']['name'] == 'Tokyo M10'
    assert pub_data['stops'][1]['destination_details']['name'] == 'Kyoto M10'

    # Security check: Zero private data leaked
    assert 'email' not in pub_data
    assert 'password' not in pub_data
    assert 'target_budget' not in pub_data
    assert 'expenses' not in pub_data
    print("[PASS] Test 5: Unauthenticated viewer can view complete public itinerary without data leakage.")

    # Test 6: Invalid / nonexistent token returns 404
    bad_token_res = public_viewer.get('/api/sharing/trips/nonexistent-invalid-token-12345/')
    assert bad_token_res.status_code == 404
    print("[PASS] Test 6: Invalid share token returns proper 404 Not Found.")

    # Test 7: Public viewer cannot modify trip stops or items (read-only enforced)
    unauth_mod = public_viewer.post(f'/api/trips/{trip.id}/stops/', {'destination_id': tokyo.id, 'stay_days': 1})
    assert unauth_mod.status_code == 401
    print("[PASS] Test 7: Public client mutation attempts strictly blocked by backend security.")

    # Test 8: Authenticated other_user copies the trip
    copier_client = APIClient()
    copier_client.force_authenticate(user=other_user)
    copy_res = copier_client.post(f'/api/sharing/trips/{share_token}/copy/')
    assert copy_res.status_code == 201, f"Expected 201, got {copy_res.status_code}"
    copy_data = copy_res.json()
    new_trip_id = copy_data['new_trip_id']

    # Verify cloned trip exists and belongs to other_user
    cloned_trip = Trip.objects.get(id=new_trip_id)
    assert cloned_trip.user == other_user
    assert cloned_trip.title == 'Japan Heritage Journey'
    assert cloned_trip.stops.count() == 2
    assert cloned_trip.stops.first().itinerary_items.count() == 1

    # Verify original trip remains completely unchanged
    original_trip = Trip.objects.get(id=trip.id)
    assert original_trip.user == owner
    assert original_trip.stops.count() == 2
    print("[PASS] Test 8: Authenticated user copied trip successfully; cloned trip belongs to new user and original is untouched.")

    # Test 9: Revoke share link
    revoke_res = owner_client.delete(f'/api/trips/{trip.id}/share/')
    assert revoke_res.status_code == 200
    assert revoke_res.json()['is_public'] is False

    # Verify public link is now inactive (404)
    revoked_public_res = public_viewer.get(f'/api/sharing/trips/{share_token}/')
    assert revoked_public_res.status_code == 404
    print("[PASS] Test 9: Revoked share link immediately becomes inaccessible (404).")

    print("\n==================================================")
    print("ALL MILESTONE 10 BACKEND VERIFICATION TESTS PASSED!")
    print("==================================================")


if __name__ == '__main__':
    run_milestone10_verification_tests()
