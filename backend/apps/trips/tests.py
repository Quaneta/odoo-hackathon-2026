import uuid
from datetime import date, timedelta
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import Trip, TripStatus

User = get_user_model()


class TripCRUDAndSecurityTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user_a = User.objects.create_user(
            username='user_a',
            email='user_a@example.com',
            password='password123',
            first_name='Alice',
        )
        self.user_b = User.objects.create_user(
            username='user_b',
            email='user_b@example.com',
            password='password123',
            first_name='Bob',
        )
        self.client.force_authenticate(user=self.user_a)

    def test_create_trip_successful(self):
        payload = {
            'title': 'Tokyo Culinary Voyage',
            'description': 'Sampling ramen and sushi across Tokyo',
            'start_date': str(date.today() + timedelta(days=15)),
            'end_date': str(date.today() + timedelta(days=25)),
            'target_budget': '4000.00',
            'cover_image_url': 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26',
        }
        response = self.client.post('/api/trips/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], payload['title'])
        self.assertEqual(response.data['status'], TripStatus.PLANNED)
        self.assertTrue(Trip.objects.filter(id=response.data['id'], user=self.user_a).exists())

    def test_create_trip_invalid_dates_rejected(self):
        payload = {
            'title': 'Invalid Date Trip',
            'start_date': '2026-10-20',
            'end_date': '2026-10-10',  # End before start
        }
        response = self.client.post('/api/trips/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('end_date', response.data)

    def test_list_trips_user_scoped(self):
        Trip.objects.create(
            user=self.user_a,
            title='Alice Trip 1',
            start_date=date.today() + timedelta(days=5),
            end_date=date.today() + timedelta(days=10),
        )
        Trip.objects.create(
            user=self.user_b,
            title='Bob Secret Trip',
            start_date=date.today() + timedelta(days=5),
            end_date=date.today() + timedelta(days=10),
        )
        response = self.client.get('/api/trips/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Alice Trip 1')

    def test_search_and_status_filter(self):
        Trip.objects.create(
            user=self.user_a,
            title='Kyoto Temples',
            description='Cultural tour',
            start_date=date.today() + timedelta(days=5),
            end_date=date.today() + timedelta(days=10),
            status=TripStatus.PLANNED,
        )
        Trip.objects.create(
            user=self.user_a,
            title='Rome Highlights',
            description='Ancient history',
            start_date=date.today() - timedelta(days=20),
            end_date=date.today() - timedelta(days=10),
            status=TripStatus.COMPLETED,
        )

        # Search by keyword
        res_search = self.client.get('/api/trips/?search=temples')
        self.assertEqual(len(res_search.data), 1)
        self.assertEqual(res_search.data[0]['title'], 'Kyoto Temples')

        # Filter by status
        res_status = self.client.get('/api/trips/?status=COMPLETED')
        self.assertEqual(len(res_status.data), 1)
        self.assertEqual(res_status.data[0]['title'], 'Rome Highlights')

    def test_get_single_trip(self):
        trip = Trip.objects.create(
            user=self.user_a,
            title='Get Single Trip',
            start_date=date.today() + timedelta(days=1),
            end_date=date.today() + timedelta(days=5),
        )
        response = self.client.get(f'/api/trips/{trip.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['id'], str(trip.id))

    def test_update_trip_patch(self):
        trip = Trip.objects.create(
            user=self.user_a,
            title='Original Title',
            start_date=date.today() + timedelta(days=1),
            end_date=date.today() + timedelta(days=5),
            target_budget=1000.00,
        )
        patch_payload = {
            'title': 'Updated Title',
            'target_budget': '1500.00',
        }
        response = self.client.patch(f'/api/trips/{trip.id}/', patch_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        trip.refresh_from_db()
        self.assertEqual(trip.title, 'Updated Title')
        self.assertEqual(float(trip.target_budget), 1500.00)

    def test_delete_trip_successful(self):
        trip = Trip.objects.create(
            user=self.user_a,
            title='Trip to Delete',
            start_date=date.today() + timedelta(days=1),
            end_date=date.today() + timedelta(days=5),
        )
        response = self.client.delete(f'/api/trips/{trip.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Trip.objects.filter(id=trip.id).exists())

    def test_user_cannot_access_or_modify_other_user_trip(self):
        bob_trip = Trip.objects.create(
            user=self.user_b,
            title='Bob Private Trip',
            start_date=date.today() + timedelta(days=1),
            end_date=date.today() + timedelta(days=5),
        )
        # Alice tries to GET Bob's trip -> 404
        get_res = self.client.get(f'/api/trips/{bob_trip.id}/')
        self.assertEqual(get_res.status_code, status.HTTP_404_NOT_FOUND)

        # Alice tries to PATCH Bob's trip -> 404
        patch_res = self.client.patch(f'/api/trips/{bob_trip.id}/', {'title': 'Hacked'}, format='json')
        self.assertEqual(patch_res.status_code, status.HTTP_404_NOT_FOUND)

        # Alice tries to DELETE Bob's trip -> 404
        del_res = self.client.delete(f'/api/trips/{bob_trip.id}/')
        self.assertEqual(del_res.status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(Trip.objects.filter(id=bob_trip.id).exists())

    def test_unauthenticated_requests_blocked(self):
        self.client.force_authenticate(user=None)
        response = self.client.get('/api/trips/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
