from datetime import date, timedelta
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from .models import TripStop, ItineraryItem
from .services import ItineraryService
from apps.trips.models import Trip
from apps.destinations.models import Destination
from apps.activities.models import Activity, ActivityCategory

User = get_user_model()


class ItineraryServiceAndAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user_a = User.objects.create_user(
            username='user_alice',
            email='alice@example.com',
            password='password123',
        )
        self.user_b = User.objects.create_user(
            username='user_bob',
            email='bob@example.com',
            password='password123',
        )
        self.client.force_authenticate(user=self.user_a)

        self.paris = Destination.objects.create(
            name='Paris',
            country='France',
            region='Europe',
            city_code='PAR',
            cost_index=4
        )
        self.rome = Destination.objects.create(
            name='Rome',
            country='Italy',
            region='Europe',
            city_code='ROM',
            cost_index=3
        )
        self.barcelona = Destination.objects.create(
            name='Barcelona',
            country='Spain',
            region='Europe',
            city_code='BCN',
            cost_index=3
        )

        self.start_date = date(2026, 8, 25)
        self.trip_a = Trip.objects.create(
            user=self.user_a,
            title='Alice European Tour',
            start_date=self.start_date,
            end_date=self.start_date + timedelta(days=7),
            target_budget=3000.00,
        )

        self.eiffel = Activity.objects.create(
            destination=self.paris,
            name='Eiffel Tower Tour',
            description='Summit visit',
            category=ActivityCategory.SIGHTSEEING,
            estimated_cost=45.00,
            estimated_duration_minutes=120,
            rating=4.9,
        )
        self.louvre = Activity.objects.create(
            destination=self.paris,
            name='Louvre Museum',
            description='Art gallery',
            category=ActivityCategory.CULTURE,
            estimated_cost=25.00,
            estimated_duration_minutes=180,
            rating=4.8,
        )

    def test_automatic_date_calculation_multi_stop(self):
        """Test adding multiple stops calculates sequential non-overlapping dates."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        stop2 = ItineraryService.add_stop(self.trip_a, self.rome, stay_days=2)
        stop3 = ItineraryService.add_stop(self.trip_a, self.barcelona, stay_days=3)

        self.assertEqual(stop1.start_date, date(2026, 8, 25))
        self.assertEqual(stop1.end_date, date(2026, 8, 26))

        self.assertEqual(stop2.start_date, date(2026, 8, 27))
        self.assertEqual(stop2.end_date, date(2026, 8, 28))

        self.assertEqual(stop3.start_date, date(2026, 8, 29))
        self.assertEqual(stop3.end_date, date(2026, 8, 31))

    def test_stop_duration_change_recalculates_subsequent_dates(self):
        """Changing duration of stop 1 recalculates stop 2 and stop 3 dates."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        stop2 = ItineraryService.add_stop(self.trip_a, self.rome, stay_days=2)
        stop3 = ItineraryService.add_stop(self.trip_a, self.barcelona, stay_days=3)

        # Update Paris stay_days from 2 to 3 via API
        res = self.client.patch(f'/api/trips/{self.trip_a.id}/stops/{stop1.id}/', {
            'stay_days': 3
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        stop1.refresh_from_db()
        stop2.refresh_from_db()
        stop3.refresh_from_db()

        self.assertEqual(stop1.start_date, date(2026, 8, 25))
        self.assertEqual(stop1.end_date, date(2026, 8, 27))

        self.assertEqual(stop2.start_date, date(2026, 8, 28))
        self.assertEqual(stop2.end_date, date(2026, 8, 29))

        self.assertEqual(stop3.start_date, date(2026, 8, 30))
        self.assertEqual(stop3.end_date, date(2026, 9, 1))

    def test_reorder_stops_recalculates_dates(self):
        """Reordering stops updates stop_order and shifts dates sequentially."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        stop2 = ItineraryService.add_stop(self.trip_a, self.rome, stay_days=2)
        stop3 = ItineraryService.add_stop(self.trip_a, self.barcelona, stay_days=3)

        # Reorder to: Barcelona (3 days), Paris (2 days), Rome (2 days)
        res = self.client.post(f'/api/trips/{self.trip_a.id}/stops/reorder/', {
            'stop_ids': [stop3.id, stop1.id, stop2.id]
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

        stop1.refresh_from_db()
        stop2.refresh_from_db()
        stop3.refresh_from_db()

        self.assertEqual(stop3.stop_order, 1)
        self.assertEqual(stop3.start_date, date(2026, 8, 25))
        self.assertEqual(stop3.end_date, date(2026, 8, 27))

        self.assertEqual(stop1.stop_order, 2)
        self.assertEqual(stop1.start_date, date(2026, 8, 28))
        self.assertEqual(stop1.end_date, date(2026, 8, 29))

        self.assertEqual(stop2.stop_order, 3)
        self.assertEqual(stop2.start_date, date(2026, 8, 30))
        self.assertEqual(stop2.end_date, date(2026, 8, 31))

    def test_delete_stop_reindexes_and_recalculates(self):
        """Deleting a stop removes it and re-indexes remaining stops and dates."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        stop2 = ItineraryService.add_stop(self.trip_a, self.rome, stay_days=2)
        stop3 = ItineraryService.add_stop(self.trip_a, self.barcelona, stay_days=3)

        res = self.client.delete(f'/api/trips/{self.trip_a.id}/stops/{stop2.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)

        self.assertFalse(TripStop.objects.filter(id=stop2.id).exists())
        stop1.refresh_from_db()
        stop3.refresh_from_db()

        self.assertEqual(stop1.stop_order, 1)
        self.assertEqual(stop3.stop_order, 2)
        self.assertEqual(stop3.start_date, date(2026, 8, 27))
        self.assertEqual(stop3.end_date, date(2026, 8, 29))

    def test_custom_activity_creation(self):
        """User can create custom itinerary activity without master Activity record."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        initial_activity_count = Activity.objects.count()

        payload = {
            'custom_name': 'Sunset Picnic at Seine River',
            'category': 'RELAXATION',
            'day_number': 1,
            'start_time': '18:30:00',
            'duration_minutes': 90,
            'cost': '15.50',
            'notes': 'Bring wine and cheese'
        }
        res = self.client.post(f'/api/trips/{self.trip_a.id}/stops/{stop1.id}/activities/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['display_name'], 'Sunset Picnic at Seine River')
        self.assertIsNone(res.data['activity'])
        self.assertEqual(float(res.data['cost']), 15.50)

        # Ensure NO new master activity was created
        self.assertEqual(Activity.objects.count(), initial_activity_count)

    def test_patch_itinerary_item_schedule_and_cost(self):
        """Updating item time, duration, cost, and notes via PATCH."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        item = ItineraryItem.objects.create(
            trip_stop=stop1,
            activity=self.eiffel,
            day_number=1,
            start_time='09:00:00',
            duration_minutes=120,
            cost=45.00
        )

        patch_res = self.client.patch(f'/api/itinerary/items/{item.id}/', {
            'start_time': '10:30:00',
            'duration_minutes': 150,
            'cost': 55.00,
            'notes': 'Fast track entry upgraded',
            'is_completed': True
        }, format='json')

        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        item.refresh_from_db()
        self.assertEqual(str(item.start_time), '10:30:00')
        self.assertEqual(item.duration_minutes, 150)
        self.assertEqual(float(item.cost), 55.00)
        self.assertTrue(item.is_completed)

    def test_reorder_activities_within_day(self):
        """Reordering activities updates order/sequence properly."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        item1 = ItineraryItem.objects.create(trip_stop=stop1, activity=self.eiffel, day_number=1, order=1)
        item2 = ItineraryItem.objects.create(trip_stop=stop1, activity=self.louvre, day_number=1, order=2)

        res = self.client.post('/api/itinerary/items/reorder/', {
            'item_ids': [item2.id, item1.id]
        }, format='json')

        self.assertEqual(res.status_code, status.HTTP_200_OK)
        item1.refresh_from_db()
        item2.refresh_from_db()
        self.assertEqual(item2.order, 1)
        self.assertEqual(item1.order, 2)

    def test_unauthorized_user_cannot_modify_trip_stops_or_items(self):
        """User B cannot reorder, patch, or delete User A's stops or items."""
        stop1 = ItineraryService.add_stop(self.trip_a, self.paris, stay_days=2)
        item1 = ItineraryItem.objects.create(trip_stop=stop1, activity=self.eiffel, day_number=1)

        self.client.force_authenticate(user=self.user_b)

        # Try to delete stop
        del_stop_res = self.client.delete(f'/api/trips/{self.trip_a.id}/stops/{stop1.id}/')
        self.assertEqual(del_stop_res.status_code, status.HTTP_404_NOT_FOUND)

        # Try to patch item
        patch_item_res = self.client.patch(f'/api/itinerary/items/{item1.id}/', {'cost': 100})
        self.assertEqual(patch_item_res.status_code, status.HTTP_404_NOT_FOUND)
