from django.db import models
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import Destination
from .serializers import DestinationSerializer

CURATED_DESTINATIONS = [
    {
        'name': 'Paris',
        'country': 'France',
        'region': 'Europe',
        'city_code': 'PAR',
        'cost_index': 4,
        'latitude': 48.8566,
        'longitude': 2.3522,
        'image_url': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80',
    },
    {
        'name': 'Tokyo',
        'country': 'Japan',
        'region': 'Asia',
        'city_code': 'TYO',
        'cost_index': 4,
        'latitude': 35.6762,
        'longitude': 139.6503,
        'image_url': 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80',
    },
    {
        'name': 'Rome',
        'country': 'Italy',
        'region': 'Europe',
        'city_code': 'ROM',
        'cost_index': 3,
        'latitude': 41.9028,
        'longitude': 12.4964,
        'image_url': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80',
    },
    {
        'name': 'New York City',
        'country': 'United States',
        'region': 'North America',
        'city_code': 'NYC',
        'cost_index': 5,
        'latitude': 40.7128,
        'longitude': -74.0060,
        'image_url': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80',
    },
    {
        'name': 'Bali',
        'country': 'Indonesia',
        'region': 'Asia',
        'city_code': 'DPS',
        'cost_index': 2,
        'latitude': -8.4095,
        'longitude': 115.1889,
        'image_url': 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    },
    {
        'name': 'Barcelona',
        'country': 'Spain',
        'region': 'Europe',
        'city_code': 'BCN',
        'cost_index': 3,
        'latitude': 41.3851,
        'longitude': 2.1734,
        'image_url': 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80',
    },
]


def seed_destinations_if_empty():
    if Destination.objects.count() == 0:
        for dest in CURATED_DESTINATIONS:
            Destination.objects.get_or_create(
                city_code=dest['city_code'],
                defaults=dest
            )


class DestinationListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = DestinationSerializer

    def get_queryset(self):
        seed_destinations_if_empty()
        queryset = Destination.objects.all()
        region = self.request.query_params.get('region')
        search = self.request.query_params.get('search')
        cost_index = self.request.query_params.get('cost_index')
        cost = self.request.query_params.get('cost')
        popularity = self.request.query_params.get('popularity')
        
        if region:
            queryset = queryset.filter(region__iexact=region)
        if search:
            queryset = queryset.filter(models.Q(name__icontains=search) | models.Q(country__icontains=search))
        if cost_index:
            try:
                queryset = queryset.filter(cost_index=int(cost_index))
            except (ValueError, TypeError):
                pass
        if cost:
            cost_str = cost.lower()
            if cost_str in ['low', 'budget', 'cheap']:
                queryset = queryset.filter(cost_index__lte=2)
            elif cost_str in ['medium', 'moderate']:
                queryset = queryset.filter(cost_index=3)
            elif cost_str in ['high', 'expensive', 'luxury']:
                queryset = queryset.filter(cost_index__gte=4)
        if popularity:
            pop_str = popularity.lower()
            if pop_str == 'high':
                queryset = queryset.filter(popularity__gte=70)
            elif pop_str == 'medium':
                queryset = queryset.filter(popularity__gte=40, popularity__lt=70)
            elif pop_str == 'low':
                queryset = queryset.filter(popularity__lt=50)
            
        return queryset


class DestinationDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = DestinationSerializer
    queryset = Destination.objects.all()


class FeaturedDestinationsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        seed_destinations_if_empty()
        destinations = Destination.objects.all()[:6]
        serializer = DestinationSerializer(destinations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

