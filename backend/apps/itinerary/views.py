from django.shortcuts import get_object_or_404
from django.db.models import Max
from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import TripStop, ItineraryItem
from .services import ItineraryService
from .serializers import (
    TripStopSerializer,
    TripStopUpdateSerializer,
    ItineraryItemSerializer,
    AddActivityToStopSerializer,
    ReorderStopsSerializer,
    ReorderItemsSerializer,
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

    def create(self, request, *args, **kwargs):
        trip = self.get_trip()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        destination = serializer.validated_data['destination']
        stay_days = serializer.validated_data.get('stay_days', 1)
        notes = serializer.validated_data.get('notes', '')
        stop_order = serializer.validated_data.get('stop_order')

        stop = ItineraryService.add_stop(
            trip=trip,
            destination=destination,
            stay_days=stay_days,
            notes=notes,
            stop_order=stop_order
        )

        return Response(
            TripStopSerializer(stop).data,
            status=status.HTTP_201_CREATED
        )


class TripStopDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_trip_and_stop(self, trip_id, stop_id, user):
        trip = get_object_or_404(Trip, id=trip_id, user=user)
        stop = get_object_or_404(TripStop, id=stop_id, trip=trip)
        return trip, stop

    def get(self, request, trip_id, stop_id):
        trip, stop = self.get_trip_and_stop(trip_id, stop_id, request.user)
        return Response(TripStopSerializer(stop).data, status=status.HTTP_200_OK)

    def patch(self, request, trip_id, stop_id):
        trip, stop = self.get_trip_and_stop(trip_id, stop_id, request.user)
        serializer = TripStopUpdateSerializer(stop, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        stay_days = serializer.validated_data.get('stay_days')
        notes = serializer.validated_data.get('notes')
        destination = serializer.validated_data.get('destination')
        destination_id = destination.id if destination else None

        updated_stop = ItineraryService.update_stop(
            trip=trip,
            stop_id=stop.id,
            stay_days=stay_days,
            notes=notes,
            destination_id=destination_id
        )

        return Response(TripStopSerializer(updated_stop).data, status=status.HTTP_200_OK)

    def delete(self, request, trip_id, stop_id):
        trip, stop = self.get_trip_and_stop(trip_id, stop_id, request.user)
        ItineraryService.delete_stop(trip, stop.id)
        return Response(
            {'message': 'City stop removed and itinerary dates updated successfully.'},
            status=status.HTTP_204_NO_CONTENT
        )


class ReorderTripStopsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, trip_id):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)
        serializer = ReorderStopsSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        stop_ids = serializer.validated_data['stop_ids']
        try:
            reordered_stops = ItineraryService.reorder_stops(trip, stop_ids)
            return Response(
                TripStopSerializer(reordered_stops, many=True).data,
                status=status.HTTP_200_OK
            )
        except ValueError as err:
            return Response({'error': str(err)}, status=status.HTTP_400_BAD_REQUEST)


class AddActivityToStopView(APIView):
    permission_classes = [IsAuthenticated]

    def get_trip_and_stop(self, request, trip_id, stop_id=None):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)
        if not stop_id:
            stop_id = request.data.get('trip_stop_id') or request.query_params.get('trip_stop_id')
        if not stop_id:
            return trip, None
        stop = get_object_or_404(TripStop, id=stop_id, trip=trip)
        return trip, stop

    def get(self, request, trip_id, stop_id=None):
        trip, stop = self.get_trip_and_stop(request, trip_id, stop_id)
        if not stop:
            return Response({'error': 'trip_stop_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
        items = stop.itinerary_items.select_related('activity', 'activity__destination').order_by('day_number', 'order', 'start_time')
        serializer = ItineraryItemSerializer(items, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, trip_id, stop_id=None):
        trip, stop = self.get_trip_and_stop(request, trip_id, stop_id)
        if not stop:
            return Response({'trip_stop_id': 'trip_stop_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = AddActivityToStopSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        day_number = data['day_number']
        activity = data.get('_activity_instance')

        # Destination mismatch check for curated activity
        if activity and activity.destination_id != stop.destination_id:
            return Response(
                {'error': f"Activity destination ({activity.destination.name}) does not match stop destination ({stop.destination.name})."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Automatically adjust stay_days if added to a higher day number
        if day_number > stop.stay_days:
            ItineraryService.update_stop(trip, stop.id, stay_days=day_number)
            stop.refresh_from_db()

        cost = data.get('cost')
        if cost is None:
            cost = activity.estimated_cost if activity else 0.00

        duration = data.get('duration_minutes')
        if duration is None:
            duration = activity.estimated_duration_minutes if activity else 60

        category = data.get('category')
        if not category and activity:
            category = activity.category

        # Calculate default order
        max_order = ItineraryItem.objects.filter(
            trip_stop=stop,
            day_number=day_number
        ).aggregate(Max('order'))['order__max']
        item_order = data.get('order') or ((max_order or 0) + 1)

        item = ItineraryItem.objects.create(
            trip_stop=stop,
            activity=activity,
            custom_name=data.get('custom_name', '') if not activity else '',
            category=category or 'SIGHTSEEING',
            day_number=day_number,
            order=item_order,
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

    def patch(self, request, pk):
        item = get_object_or_404(
            ItineraryItem.objects.select_related('trip_stop__trip', 'activity'),
            pk=pk
        )
        if item.trip_stop.trip.user != request.user:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ItineraryItemSerializer(item, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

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


class ReorderItineraryItemsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ReorderItemsSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        item_ids = serializer.validated_data['item_ids']
        try:
            updated_items = ItineraryService.reorder_itinerary_items(request.user, item_ids)
            return Response(
                ItineraryItemSerializer(updated_items, many=True).data,
                status=status.HTTP_200_OK
            )
        except ValueError as err:
            return Response({'error': str(err)}, status=status.HTTP_400_BAD_REQUEST)


class TripItineraryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, trip_id):
        trip = get_object_or_404(Trip, id=trip_id, user=request.user)
        
        # Ensure sequential stop dates are up to date
        ItineraryService.recalculate_trip_dates(trip)
        trip.refresh_from_db()

        stops = TripStop.objects.filter(trip=trip).select_related('destination').prefetch_related(
            'itinerary_items', 'itinerary_items__activity', 'itinerary_items__activity__destination'
        ).order_by('stop_order')

        serializer = TripStopSerializer(stops, many=True)
        total_duration_days = sum(s.stay_days for s in stops)
        total_activities = sum(s.itinerary_items.count() for s in stops)

        return Response({
            'trip_id': str(trip.id),
            'trip_title': trip.title,
            'description': trip.description,
            'start_date': str(trip.start_date),
            'end_date': str(trip.end_date),
            'total_duration_days': total_duration_days or 1,
            'target_budget': float(trip.target_budget),
            'total_actual_expenses': float(trip.total_actual_expenses),
            'estimated_itinerary_cost': float(trip.estimated_itinerary_cost),
            'total_cities': len(stops),
            'total_activities': total_activities,
            'stops': serializer.data
        }, status=status.HTTP_200_OK)
