from django.db.models import Prefetch
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.trips.models import Trip
from .models import TripStop, ItineraryItem
from .serializers import ItineraryItemSerializer, TripStopItinerarySerializer


class TripItineraryView(APIView):
    """
    GET /api/trips/<uuid:trip_id>/itinerary/
    Retrieves full day-by-day itinerary for a trip, grouped by TripStop.
    Optimized via select_related & prefetch_related to avoid N+1 queries.
    """
    def get(self, request, trip_id):
        trip = get_object_or_404(Trip, pk=trip_id)

        # JWT/Auth Architecture Note:
        # Once M1 authentication is enabled:
        # if request.user.is_authenticated and trip.user != request.user:
        #     return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        stops = TripStop.objects.filter(trip=trip).select_related('destination').prefetch_related(
            Prefetch(
                'itinerary_items',
                queryset=ItineraryItem.objects.select_related('activity', 'activity__destination').order_by('day_number', 'start_time', 'id')
            )
        ).order_by('stop_order')

        serializer = TripStopItinerarySerializer(stops, many=True, context={'request': request})
        return Response({
            'trip_id': str(trip.id),
            'trip_title': trip.title,
            'stops': serializer.data
        }, status=status.HTTP_200_OK)


class CreateItineraryItemView(APIView):
    """
    POST /api/trips/<uuid:trip_id>/itinerary/items/
    Adds an ItineraryItem to a trip stop for the specified trip.
    """
    def post(self, request, trip_id):
        trip = get_object_or_404(Trip, pk=trip_id)

        serializer = ItineraryItemSerializer(
            data=request.data,
            context={'request': request, 'trip': trip}
        )
        if serializer.is_valid():
            item = serializer.save()
            return Response(
                ItineraryItemSerializer(item, context={'request': request}).data,
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ItineraryItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET /api/itinerary/items/<int:pk>/
    PATCH /api/itinerary/items/<int:pk>/
    DELETE /api/itinerary/items/<int:pk>/
    Update or delete an existing itinerary item.
    """
    queryset = ItineraryItem.objects.select_related('trip_stop', 'trip_stop__destination', 'activity').all()
    serializer_class = ItineraryItemSerializer

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(
            instance,
            data=request.data,
            partial=partial,
            context={'request': request, 'trip': instance.trip_stop.trip}
        )
        if serializer.is_valid():
            self.perform_update(serializer)
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
