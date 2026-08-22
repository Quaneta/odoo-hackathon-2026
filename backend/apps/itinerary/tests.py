import uuid
from datetime import date, time
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.destinations.models import Destination
from apps.activities.models import Activity, ActivityCategory
from apps.trips.models import Trip, TripStatus
from .models import TripStop, ItineraryItem


class ItineraryAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='itineraryuser',
            email='itinerary@example.com',
            password='Password123!'
        )
        self.trip = Trip.objects.create(
            user=self.user,
            title='Asia & Europe Adventure',
            description='Multi-city holiday',
            start_date=date(2026, 8, 1),
            end_date=date(2026, 8, 20),
            target_budget=5000.00,
            status=TripStatus.PLANNED
        )
        self.other_trip = Trip.objects.create(
            user=self.user,
            title='Weekend Getaway',
            start_date=date(2026, 9, 1),
            end_date=date(2026, 9, 3),
            target_budget=1000.00
        )
        self.tokyo = Destination.objects.create(
            name='Tokyo',
            country='Japan',
            region='Asia',
            city_code='TYO',
            cost_index=5,
            popularity=95
        )
        self.paris = Destination.objects.create(
            name='Paris',
            country='France',
            region='Europe',
            city_code='PAR',
            cost_index=5,
            popularity=98
        )
        self.tokyo_stop = TripStop.objects.create(
            trip=self.trip,
            destination=self.tokyo,
            stop_order=1,
            stay_days=3,
            notes='Stay at Shinjuku'
        )
        self.other_trip_stop = TripStop.objects.create(
            trip=self.other_trip,
            destination=self.paris,
            stop_order=1,
            stay_days=2
        )
        self.sensoji = Activity.objects.create(
            destination=self.tokyo,
            name='Senso-ji Temple Visit',
            category=ActivityCategory.SIGHTSEEING,
            estimated_cost=0.00,
            estimated_duration_minutes=120
        )
        self.eiffel = Activity.objects.create(
            destination=self.paris,
            name='Eiffel Tower Summit',
            category=ActivityCategory.SIGHTSEEING,
            estimated_cost=65.00,
            estimated_duration_minutes=180
        )
        self.item1 = ItineraryItem.objects.create(
            trip_stop=self.tokyo_stop,
            activity=self.sensoji,
            category=ActivityCategory.SIGHTSEEING,
            day_number=1,
            start_time=time(10, 0),
            duration_minutes=120,
            cost=0.00,
            notes='Morning temple visit'
        )

    # 1. LIST TESTS
    def test_get_trip_itinerary_valid(self):
        url = reverse('trip-itinerary', kwargs={'trip_id': self.trip.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['trip_id'], str(self.trip.id))
        self.assertEqual(len(response.data['stops']), 1)
        items = response.data['stops'][0]['itinerary_items']
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]['activity']['name'], 'Senso-ji Temple Visit')

    def test_get_trip_itinerary_invalid_trip(self):
        fake_uuid = uuid.uuid4()
        url = reverse('trip-itinerary', kwargs={'trip_id': fake_uuid})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_get_trip_itinerary_empty(self):
        empty_trip = Trip.objects.create(
            user=self.user,
            title='Empty Trip',
            start_date=date(2026, 10, 1),
            end_date=date(2026, 10, 5)
        )
        url = reverse('trip-itinerary', kwargs={'trip_id': empty_trip.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['stops']), 0)

    # 2. CREATE TESTS
    def test_create_itinerary_item_valid(self):
        url = reverse('trip-itinerary-item-create', kwargs={'trip_id': self.trip.id})
        payload = {
            'trip_stop_id': self.tokyo_stop.id,
            'activity_id': self.sensoji.id,
            'category': 'SIGHTSEEING',
            'day_number': 2,
            'start_time': '14:00:00',
            'duration_minutes': 90,
            'cost': 0.00,
            'notes': 'Afternoon visit'
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['day_number'], 2)

    def test_create_itinerary_item_mismatched_stop_and_trip(self):
        # Try attaching other_trip_stop (belonging to other_trip) to self.trip URL
        url = reverse('trip-itinerary-item-create', kwargs={'trip_id': self.trip.id})
        payload = {
            'trip_stop_id': self.other_trip_stop.id,
            'category': 'SIGHTSEEING',
            'day_number': 1
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('trip_stop_id', response.data)

    def test_create_itinerary_item_destination_activity_mismatch(self):
        # Try attaching Eiffel Tower (Paris) to Tokyo trip stop
        url = reverse('trip-itinerary-item-create', kwargs={'trip_id': self.trip.id})
        payload = {
            'trip_stop_id': self.tokyo_stop.id,
            'activity_id': self.eiffel.id,
            'category': 'SIGHTSEEING',
            'day_number': 1
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('activity_id', response.data)

    def test_create_itinerary_item_invalid_day_number(self):
        # stay_days for tokyo_stop is 3. day_number=5 exceeds stay_days
        url = reverse('trip-itinerary-item-create', kwargs={'trip_id': self.trip.id})
        payload = {
            'trip_stop_id': self.tokyo_stop.id,
            'day_number': 5
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('day_number', response.data)

    # 3. UPDATE TESTS
    def test_update_itinerary_item_valid(self):
        url = reverse('itinerary-item-detail', kwargs={'pk': self.item1.id})
        payload = {'notes': 'Updated morning notes', 'is_completed': True}
        response = self.client.patch(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['notes'], 'Updated morning notes')
        self.assertTrue(response.data['is_completed'])

    def test_update_itinerary_item_destination_mismatch(self):
        url = reverse('itinerary-item-detail', kwargs={'pk': self.item1.id})
        payload = {'activity_id': self.eiffel.id} # Paris activity for Tokyo stop
        response = self.client.patch(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('activity_id', response.data)

    # 4. DELETE TESTS
    def test_delete_itinerary_item_valid(self):
        url = reverse('itinerary-item-detail', kwargs={'pk': self.item1.id})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(ItineraryItem.objects.filter(pk=self.item1.id).exists())
        # Confirm parent TripStop and Destination still exist
        self.assertTrue(TripStop.objects.filter(pk=self.tokyo_stop.id).exists())
        self.assertTrue(Destination.objects.filter(pk=self.tokyo.id).exists())

    def test_delete_itinerary_item_invalid(self):
        url = reverse('itinerary-item-detail', kwargs={'pk': 999999})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
