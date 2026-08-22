from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from apps.destinations.models import Destination
from .models import Activity, ActivityCategory


class ActivityAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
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

        self.sensoji = Activity.objects.create(
            destination=self.tokyo,
            name='Senso-ji Temple Tour',
            description='Ancient Buddhist temple in Asakusa',
            category=ActivityCategory.SIGHTSEEING,
            estimated_cost=0.00,
            estimated_duration_minutes=120,
            rating=4.8
        )
        self.sushi = Activity.objects.create(
            destination=self.tokyo,
            name='Tsukiji Sushi Tasting',
            description='Fresh seafood market food tour',
            category=ActivityCategory.FOOD,
            estimated_cost=35.00,
            estimated_duration_minutes=90,
            rating=4.9
        )
        self.eiffel = Activity.objects.create(
            destination=self.paris,
            name='Eiffel Tower Summit',
            description='Panoramic views of Paris',
            category=ActivityCategory.SIGHTSEEING,
            estimated_cost=65.00,
            estimated_duration_minutes=180,
            rating=4.9
        )
        self.biking = Activity.objects.create(
            destination=self.paris,
            name='Paris Night Bike Ride',
            description='Guided night cycling along the Seine',
            category=ActivityCategory.ADVENTURE,
            estimated_cost=120.00,
            estimated_duration_minutes=240,
            rating=4.6
        )

    def test_activity_list(self):
        url = reverse('activity-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 4)

    def test_activity_search_partial_case_insensitive(self):
        url = reverse('activity-list') + '?search=temple'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Senso-ji Temple Tour')

        url_desc = reverse('activity-list') + '?search=SEINE'
        response_desc = self.client.get(url_desc)
        self.assertEqual(response_desc.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_desc.data), 1)

    def test_category_filter(self):
        url = reverse('activity-list') + '?category=Food'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['category'], 'FOOD')

    def test_cost_filter(self):
        url_free = reverse('activity-list') + '?cost=free'
        res_free = self.client.get(url_free)
        self.assertEqual(res_free.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_free.data), 1)
        self.assertEqual(res_free.data[0]['cost_rating'], 'free')

        url_moderate = reverse('activity-list') + '?cost=moderate'
        res_mod = self.client.get(url_moderate)
        self.assertEqual(res_mod.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_mod.data), 2)

        url_premium = reverse('activity-list') + '?cost=premium'
        res_prem = self.client.get(url_premium)
        self.assertEqual(res_prem.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_prem.data), 1)

    def test_duration_filter(self):
        url_medium = reverse('activity-list') + '?duration=medium'
        res_med = self.client.get(url_medium)
        self.assertEqual(res_med.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_med.data), 3)

        url_long = reverse('activity-list') + '?duration=long'
        res_long = self.client.get(url_long)
        self.assertEqual(res_long.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_long.data), 1)

    def test_destination_filter(self):
        url_dest_id = reverse('activity-list') + f'?destination={self.tokyo.id}'
        res_id = self.client.get(url_dest_id)
        self.assertEqual(res_id.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_id.data), 2)

        url_dest_name = reverse('activity-list') + '?destination=Paris'
        res_name = self.client.get(url_dest_name)
        self.assertEqual(res_name.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res_name.data), 2)

    def test_combined_filters(self):
        url = reverse('activity-list') + f'?destination={self.tokyo.id}&category=FOOD&cost=moderate'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Tsukiji Sushi Tasting')

    def test_ordering(self):
        url = reverse('activity-list') + '?ordering=-rating'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        ratings = [float(a['rating']) for a in response.data]
        self.assertEqual(ratings, sorted(ratings, reverse=True))

    def test_activity_detail_valid(self):
        url = reverse('activity-detail', kwargs={'pk': self.sensoji.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Senso-ji Temple Tour')
        self.assertEqual(response.data['destination']['name'], 'Tokyo')

    def test_activity_detail_invalid(self):
        url = reverse('activity-detail', kwargs={'pk': 999999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
