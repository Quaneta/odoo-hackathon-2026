from django.shortcuts import get_object_or_404
from django.db.models import Max
from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import TripStop, ItineraryItem
from .serializers import (
    TripStopSerializer,
    ItineraryItemSerializer,
    AddActivityToStopSerializer,
)
from apps.trips.models import Trip
from apps.activities.models import Activity


class TripStopListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TripStopSerializer

    def get_trip(self):
        trip_id = self.kwargs.get('trip_id')
        return get_object_or_404(Trip, id=trip_id, user=self.request.user)

    def get_queryset(self):
        trip = self.get_trip()
        return TripStop.objects.filter(trip=trip).select_related('destination').prefetch_related(
            'itinerary_items', 'itinerary_items__activity'
        ).order_by('stop_order')

    def perform_create(self, serializer):
        trip = self.get_trip()
        # Auto-compute next stop order if not specified
        existing_max = TripStop.objects.filter(trip=trip).aggregate(max_order=Max('stop_order'))['max_order']
        next_order = (existing_max or 0) + 1
        serializer.save(trip=trip, stop_order=serializer.validated_data.get('stop_order', next_order))


class AddActivityToStopView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, trip_id, stop_id):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)
        stop = get_object_or_404(TripStop, id=stop_id, trip=trip)
        items = stop.itinerary_items.select_related('activity', 'activity__destination').order_by('day_number', 'start_time')
        serializer = ItineraryItemSerializer(items, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, trip_id, stop_id):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)
        stop = get_object_or_404(TripStop, id=stop_id, trip=trip)

        serializer = AddActivityToStopSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        activity = Activity.objects.get(id=data['activity_id'])
        day_number = data['day_number']

        # Adjust stay_days on stop if day_number exceeds it
        if day_number > stop.stay_days:
            stop.stay_days = day_number
            stop.save(update_fields=['stay_days'])

        cost = data.get('cost')
        if cost is None:
            cost = activity.estimated_cost

        duration = data.get('duration_minutes')
        if duration is None:
            duration = activity.estimated_duration_minutes

        item = ItineraryItem.objects.create(
            trip_stop=stop,
            activity=activity,
            category=activity.category,
            day_number=day_number,
            start_time=data.get('start_time'),
            duration_minutes=duration,
            cost=cost,
            notes=data.get('notes', ''),
        )

        return Response(
            ItineraryItemSerializer(item).data,
            status=status.HTTP_201_CREATED
        )


class ItineraryItemDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        item = get_object_or_404(
            ItineraryItem.objects.select_related('trip_stop__trip', 'activity'),
            pk=pk
        )
        if item.trip_stop.trip.user != request.user:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(ItineraryItemSerializer(item).data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        item = get_object_or_404(
            ItineraryItem.objects.select_related('trip_stop__trip', 'activity'),
            pk=pk
        )
        if item.trip_stop.trip.user != request.user:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Deletes the itinerary item relation, NOT the master activity record
        item.delete()
        return Response(
            {'message': 'Activity removed from itinerary successfully.'},
            status=status.HTTP_204_NO_CONTENT
        )


class TripItineraryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, trip_id):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)
        stops = TripStop.objects.filter(trip=trip).select_related('destination').prefetch_related(
            'itinerary_items', 'itinerary_items__activity', 'itinerary_items__activity__destination'
        ).order_by('stop_order')

        serializer = TripStopSerializer(stops, many=True)
        return Response({
            'trip_id': str(trip.id),
            'trip_title': trip.title,
            'start_date': str(trip.start_date),
            'end_date': str(trip.end_date),
            'target_budget': float(trip.target_budget),
            'total_actual_expenses': float(trip.total_actual_expenses),
            'stops': serializer.data
        }, status=status.HTTP_200_OK)
