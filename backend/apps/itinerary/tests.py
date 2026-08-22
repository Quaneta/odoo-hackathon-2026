from datetime import date, timedelta
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from .models import TripStop, ItineraryItem
from apps.trips.models import Trip
from apps.destinations.models import Destination
from apps.activities.models import Activity, ActivityCategory

User = get_user_model()


class ItineraryAndActivityAttachmentTests(TestCase):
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
        self.trip_a = Trip.objects.create(
            user=self.user_a,
            title='Alice Europe Adventure',
            start_date=date.today() + timedelta(days=10),
            end_date=date.today() + timedelta(days=20),
            target_budget=3000.00,
        )
        self.stop_paris = TripStop.objects.create(
            trip=self.trip_a,
            destination=self.paris,
            stop_order=1,
            stay_days=3,
        )
        self.eiffel = Activity.objects.create(
            destination=self.paris,
            name='Eiffel Tower Experience',
            description='Summit visit',
            category=ActivityCategory.SIGHTSEEING,
            estimated_cost=45.00,
            estimated_duration_minutes=120,
            rating=4.9,
        )

    def test_create_trip_stop(self):
        tokyo = Destination.objects.create(
            name='Tokyo',
            country='Japan',
            region='Asia',
            city_code='TYO',
            cost_index=4
        )
        payload = {
            'destination_id': tokyo.id,
            'stay_days': 4,
        }
        res = self.client.post(f'/api/trips/{self.trip_a.id}/stops/', payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['stay_days'], 4)
        self.assertEqual(TripStop.objects.filter(trip=self.trip_a).count(), 2)

    def test_add_activity_to_stop_successful(self):
        payload = {
            'activity_id': self.eiffel.id,
            'day_number': 2,
            'notes': 'Book tickets in advance',
        }
        url = f'/api/trips/{self.trip_a.id}/stops/{self.stop_paris.id}/activities/'
        res = self.client.post(url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['activity'], self.eiffel.id)
        self.assertEqual(res.data['day_number'], 2)
        self.assertEqual(float(res.data['cost']), 45.00)
        self.assertTrue(ItineraryItem.objects.filter(trip_stop=self.stop_paris, activity=self.eiffel).exists())

    def test_add_activity_invalid_activity_id_rejected(self):
        payload = {
            'activity_id': 99999,
            'day_number': 1,
        }
        url = f'/api/trips/{self.trip_a.id}/stops/{self.stop_paris.id}/activities/'
        res = self.client.post(url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('activity_id', res.data)

    def test_user_cannot_add_activity_to_another_users_trip(self):
        trip_b = Trip.objects.create(
            user=self.user_b,
            title='Bob Private Trip',
            start_date=date.today() + timedelta(days=5),
            end_date=date.today() + timedelta(days=15),
        )
        stop_b = TripStop.objects.create(
            trip=trip_b,
            destination=self.paris,
            stop_order=1,
            stay_days=2,
        )
        payload = {
            'activity_id': self.eiffel.id,
            'day_number': 1,
        }
        # Alice tries to attach activity to Bob's trip -> 404
        url = f'/api/trips/{trip_b.id}/stops/{stop_b.id}/activities/'
        res = self.client.post(url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_remove_activity_from_itinerary(self):
        item = ItineraryItem.objects.create(
            trip_stop=self.stop_paris,
            activity=self.eiffel,
            day_number=1,
            cost=45.00,
        )
        res = self.client.delete(f'/api/itinerary/items/{item.id}/')
        self.assertEqual(res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(ItineraryItem.objects.filter(id=item.id).exists())
        # Ensure master activity is NOT deleted
        self.assertTrue(Activity.objects.filter(id=self.eiffel.id).exists())

    def test_unauthorized_user_cannot_delete_itinerary_item(self):
        item = ItineraryItem.objects.create(
            trip_stop=self.stop_paris,
            activity=self.eiffel,
            day_number=1,
            cost=45.00,
        )
        # Authenticate as Bob
        self.client.force_authenticate(user=self.user_b)
        res = self.client.delete(f'/api/itinerary/items/{item.id}/')
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(ItineraryItem.objects.filter(id=item.id).exists())

    def test_get_trip_itinerary_hierarchy(self):
        ItineraryItem.objects.create(
            trip_stop=self.stop_paris,
            activity=self.eiffel,
            day_number=1,
            cost=45.00,
        )
        res = self.client.get(f'/api/trips/{self.trip_a.id}/itinerary/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['trip_title'], 'Alice Europe Adventure')
        self.assertEqual(len(res.data['stops']), 1)
        self.assertEqual(len(res.data['stops'][0]['itinerary_items']), 1)
