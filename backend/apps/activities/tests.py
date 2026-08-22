from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Activity, ActivityCategory
from apps.destinations.models import Destination


class ActivityDiscoveryAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.paris = Destination.objects.create(
            name='Paris',
            country='France',
            region='Europe',
            city_code='PAR',
            cost_index=4
        )
        self.tokyo = Destination.objects.create(
            name='Tokyo',
            country='Japan',
            region='Asia',
            city_code='TYO',
            cost_index=4
        )
        self.eiffel = Activity.objects.create(
            destination=self.paris,
            name='Eiffel Tower Tour',
            description='Iconic Paris landmark view',
            category=ActivityCategory.SIGHTSEEING,
            estimated_cost=45.00,
            estimated_duration_minutes=120,
            rating=4.9,
        )
        self.louvre = Activity.objects.create(
            destination=self.paris,
            name='Louvre Museum Art Walk',
            description='See the Mona Lisa',
            category=ActivityCategory.CULTURE,
            estimated_cost=25.00,
            estimated_duration_minutes=180,
            rating=4.8,
        )
        self.sushi = Activity.objects.create(
            destination=self.tokyo,
            name='Tsukiji Sushi Experience',
            description='Fresh fish tasting',
            category=ActivityCategory.FOOD,
            estimated_cost=65.00,
            estimated_duration_minutes=90,
            rating=4.95,
        )

    def test_list_all_activities(self):
        res = self.client.get('/api/activities/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data), 3)

    def test_filter_by_destination_city_code(self):
        res = self.client.get('/api/activities/?destination=PAR')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        names = [a['name'] for a in res.data]
        self.assertIn('Eiffel Tower Tour', names)
        self.assertIn('Louvre Museum Art Walk', names)
        self.assertNotIn('Tsukiji Sushi Experience', names)

    def test_filter_by_destination_id(self):
        res = self.client.get(f'/api/activities/?destination={self.tokyo.id}')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        names = [a['name'] for a in res.data]
        self.assertIn('Tsukiji Sushi Experience', names)
        self.assertNotIn('Eiffel Tower Tour', names)

    def test_filter_by_keyword_search(self):
        res = self.client.get('/api/activities/?search=Mona Lisa')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['name'], 'Louvre Museum Art Walk')

    def test_filter_by_category(self):
        res = self.client.get('/api/activities/?category=FOOD')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        names = [a['name'] for a in res.data]
        self.assertIn('Tsukiji Sushi Experience', names)
        self.assertNotIn('Eiffel Tower Tour', names)

    def test_filter_by_cost_range(self):
        res = self.client.get('/api/activities/?min_cost=30&max_cost=50')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        names = [a['name'] for a in res.data]
        self.assertIn('Eiffel Tower Tour', names)
        self.assertNotIn('Louvre Museum Art Walk', names)
        self.assertNotIn('Tsukiji Sushi Experience', names)

    def test_filter_by_duration_range(self):
        res = self.client.get('/api/activities/?min_duration=150')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        names = [a['name'] for a in res.data]
        self.assertIn('Louvre Museum Art Walk', names)
        self.assertNotIn('Tsukiji Sushi Experience', names)

    def test_get_single_activity_detail(self):
        res = self.client.get(f'/api/activities/{self.eiffel.id}/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['name'], 'Eiffel Tower Tour')
        self.assertEqual(res.data['destination_name'], 'Paris')
