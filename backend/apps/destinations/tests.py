from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from .models import Destination


class DestinationAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.tokyo = Destination.objects.create(
            name='Tokyo',
            country='Japan',
            region='Asia',
            city_code='TYO',
            description='Capital of Japan',
            cost_index=5,
            popularity=95,
            latitude=35.6762,
            longitude=139.6503,
            image_url='https://example.com/tokyo.jpg'
        )
        self.bangkok = Destination.objects.create(
            name='Bangkok',
            country='Thailand',
            region='Asia',
            city_code='BKK',
            description='Capital of Thailand',
            cost_index=2,
            popularity=90,
            latitude=13.7563,
            longitude=100.5018,
            image_url='https://example.com/bangkok.jpg'
        )
        self.paris = Destination.objects.create(
            name='Paris',
            country='France',
            region='Europe',
            city_code='PAR',
            description='Capital of France',
            cost_index=5,
            popularity=98,
            latitude=48.8566,
            longitude=2.3522,
            image_url='https://example.com/paris.jpg'
        )
        self.prague = Destination.objects.create(
            name='Prague',
            country='Czech Republic',
            region='Europe',
            city_code='PRG',
            description='Capital of Czech Republic',
            cost_index=2,
            popularity=45,
            latitude=50.0755,
            longitude=14.4378,
            image_url='https://example.com/prague.jpg'
        )

    def test_city_list(self):
        url = reverse('destination-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 4)

    def test_search_filter(self):
        url = reverse('destination-list') + '?search=Tokyo'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Tokyo')

        url_country = reverse('destination-list') + '?search=Japan'
        response_country = self.client.get(url_country)
        self.assertEqual(response_country.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_country.data), 1)

    def test_region_filter(self):
        url = reverse('destination-list') + '?region=Asia'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        names = [c['name'] for c in response.data]
        self.assertIn('Tokyo', names)
        self.assertIn('Bangkok', names)

    def test_cost_filter(self):
        # Numeric cost_index filter
        url_low = reverse('destination-list') + '?cost_index=2'
        response_low = self.client.get(url_low)
        self.assertEqual(response_low.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_low.data), 2)

        # Label cost filter
        url_high = reverse('destination-list') + '?cost=high'
        response_high = self.client.get(url_high)
        self.assertEqual(response_high.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_high.data), 2)

    def test_popularity_filter(self):
        url_high_pop = reverse('destination-list') + '?popularity=high'
        response = self.client.get(url_high_pop)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)

        url_low_pop = reverse('destination-list') + '?popularity=low'
        response_low = self.client.get(url_low_pop)
        self.assertEqual(response_low.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response_low.data), 1)
        self.assertEqual(response_low.data[0]['name'], 'Prague')

    def test_combined_filters(self):
        url = reverse('destination-list') + '?region=Asia&cost_index=2'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Bangkok')

    def test_city_detail_valid(self):
        url = reverse('destination-detail', kwargs={'pk': self.tokyo.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Tokyo')
        self.assertEqual(response.data['cost_rating'], 'high')

    def test_city_detail_invalid(self):
        url = reverse('destination-detail', kwargs={'pk': 999999})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
