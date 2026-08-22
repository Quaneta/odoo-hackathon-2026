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
from apps.budget.models import Expense, ExpenseCategory


def run_milestone8_verification_tests():
    print("==================================================")
    print("RUNNING MILESTONE 8 BUDGET & COST BREAKDOWN TESTS")
    print("==================================================")

    client = APIClient()

    # 1. Setup Test Users
    user1, _ = User.objects.get_or_create(username='m8_traveler1', email='m8_traveler1@example.com')
    user2, _ = User.objects.get_or_create(username='m8_traveler2', email='m8_traveler2@example.com')

    # Setup Destination and Activity
    paris, _ = Destination.objects.get_or_create(
        city_code='PAR',
        defaults={'name': 'Paris', 'country': 'France', 'region': 'Europe', 'cost_index': 4}
    )
    eiffel, _ = Activity.objects.get_or_create(
        destination=paris,
        name='Eiffel Tower Tour',
        defaults={'category': ActivityCategory.SIGHTSEEING, 'estimated_cost': 50.0, 'estimated_duration_minutes': 120}
    )

    # 2. Create Trip for user1 with 6 days duration (2026-09-01 to 2026-09-06 = 6 days)
    trip = Trip.objects.create(
        user=user1,
        title='European Odyssey',
        description='A 6-day European adventure',
        start_date=date(2026, 9, 1),
        end_date=date(2026, 9, 6),
        target_budget=Decimal('40000.00'),
    )

    client.force_authenticate(user=user1)

    # Test 1: Fetch initial budget summary
    res = client.get(f'/api/trips/{trip.id}/budget/')
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    data = res.json()
    assert data['target_budget'] == 40000.0
    assert data['total_cost'] == 0.0
    assert data['remaining_budget'] == 40000.0
    assert data['trip_duration_days'] == 6
    assert data['average_cost_per_day'] == 0.0
    assert data['status'] == 'under_budget'
    assert data['is_over_budget'] is False
    print("[PASS] Test 1: Initial budget summary returned correctly.")

    # Test 2: Add expenses across 5 categories matching the prompt test scenario:
    # Transport = 8000, Accommodation = 15000, Activities = 5000, Meals = 6000, Miscellaneous = 2000
    expenses_to_add = [
        {'title': 'Flight Tickets', 'category': 'Transport', 'amount': 8000.0, 'date': '2026-09-01'},
        {'title': 'Hotel Grand', 'category': 'Accommodation', 'amount': 15000.0, 'date': '2026-09-01'},
        {'title': 'Museum & Tours', 'category': 'Activities', 'amount': 5000.0, 'date': '2026-09-02'},
        {'title': 'Dining & Bistro', 'category': 'Meals', 'amount': 6000.0, 'date': '2026-09-03'},
        {'title': 'Souvenirs', 'category': 'Miscellaneous', 'amount': 2000.0, 'date': '2026-09-04'},
    ]

    created_expenses = []
    for exp_data in expenses_to_add:
        resp = client.post(f'/api/trips/{trip.id}/expenses/', exp_data, format='json')
        assert resp.status_code == 201, f"Failed to create expense: {resp.data}"
        created_expenses.append(resp.json())

    assert len(created_expenses) == 5
    print("[PASS] Test 2: Successfully created 5 expenses across all canonical categories.")

    # Test 3: Verify calculations:
    # Total = 36,000
    # Remaining = 4,000
    # Average = 6,000 / day (36,000 / 6)
    # Utilization = 90% (36,000 / 40,000 * 100)
    # Status = 'near_budget' (>= 85% and <= 100%)
    res = client.get(f'/api/trips/{trip.id}/budget/')
    assert res.status_code == 200
    data = res.json()
    assert data['total_cost'] == 36000.0, f"Expected 36000.0, got {data['total_cost']}"
    assert data['remaining_budget'] == 4000.0, f"Expected 4000.0, got {data['remaining_budget']}"
    assert data['average_cost_per_day'] == 6000.0, f"Expected 6000.0, got {data['average_cost_per_day']}"
    assert data['budget_utilization'] == 90.0, f"Expected 90.0%, got {data['budget_utilization']}%"
    assert data['category_breakdown']['Transport'] == 8000.0
    assert data['category_breakdown']['Accommodation'] == 15000.0
    assert data['category_breakdown']['Activities'] == 5000.0
    assert data['category_breakdown']['Meals'] == 6000.0
    assert data['category_breakdown']['Miscellaneous'] == 2000.0
    assert data['status'] == 'near_budget'
    assert data['is_over_budget'] is False
    print("[PASS] Test 3: Authoritative calculations (Total 36,000, Remaining 4,000, Avg 6,000/day, 90%) verified perfectly.")

    # Test 4: Increase an expense so total > 40,000 and verify over-budget warning
    # Update 'Souvenirs' from 2,000 to 7,000 -> Total = 41,000, Remaining = -1,000, Over = 1,000
    misc_exp = next(e for e in created_expenses if e['category'] == 'Miscellaneous')
    patch_res = client.patch(f'/api/budget/expenses/{misc_exp["id"]}/', {'amount': 7000.0}, format='json')
    assert patch_res.status_code == 200

    res = client.get(f'/api/trips/{trip.id}/budget/')
    data = res.json()
    assert data['total_cost'] == 41000.0
    assert data['remaining_budget'] == -1000.0
    assert data['is_over_budget'] is True
    assert data['over_budget_amount'] == 1000.0
    assert data['status'] == 'over_budget'
    assert data['budget_utilization'] == 102.5
    print("[PASS] Test 4: Over-budget warning triggered properly when total (41,000) > target (40,000).")

    # Test 5: Update Target Budget from Rs.40,000 to Rs.50,000
    # Remaining = 9,000, is_over_budget = False, Utilization = 82% (under_budget)
    target_res = client.patch(f'/api/trips/{trip.id}/budget/', {'target_budget': 50000.0}, format='json')
    assert target_res.status_code == 200
    data = target_res.json()
    assert data['target_budget'] == 50000.0
    assert data['remaining_budget'] == 9000.0
    assert data['is_over_budget'] is False
    assert data['status'] == 'under_budget'
    print("[PASS] Test 5: Target budget update persisted and recalculated immediately.")

    # Test 6: Test Delete Expense
    # Delete the misc expense (7,000) -> Total = 34,000
    del_res = client.delete(f'/api/budget/expenses/{misc_exp["id"]}/')
    assert del_res.status_code == 204
    res = client.get(f'/api/trips/{trip.id}/budget/')
    data = res.json()
    assert data['total_cost'] == 34000.0
    assert data['category_breakdown']['Miscellaneous'] == 0.0
    print("[PASS] Test 6: Expense deletion updated budget totals seamlessly.")

    # Test 7: Validation tests (amount <= 0, missing fields)
    invalid_res = client.post(f'/api/trips/{trip.id}/expenses/', {
        'title': 'Bad Amount',
        'category': 'Meals',
        'amount': -100.0,
        'date': '2026-09-01'
    }, format='json')
    assert invalid_res.status_code == 400
    print("[PASS] Test 7: Negative expense amounts properly rejected with 400 Bad Request.")

    # Test 8: Security / Ownership tests: User 2 cannot access or modify User 1's budget
    client.force_authenticate(user=user2)
    unauthorized_res = client.get(f'/api/trips/{trip.id}/budget/')
    assert unauthorized_res.status_code == 404, f"Expected 404 for unauthorized trip access, got {unauthorized_res.status_code}"

    # Try modifying an expense of User 1 as User 2
    transport_exp = next(e for e in created_expenses if e['category'] == 'Transport')
    unauthorized_edit = client.patch(f'/api/budget/expenses/{transport_exp["id"]}/', {'amount': 99999.0}, format='json')
    assert unauthorized_edit.status_code == 404
    print("[PASS] Test 8: Unauthorized access and modification strictly blocked by backend security.")

    print("\n==================================================")
    print("ALL MILESTONE 8 BACKEND VERIFICATION TESTS PASSED!")
    print("==================================================")


if __name__ == '__main__':
    run_milestone8_verification_tests()
