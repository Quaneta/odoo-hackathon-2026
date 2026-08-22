from datetime import timedelta
from django.db import transaction
from django.db.models import Max
from django.shortcuts import get_object_or_404

from .models import TripStop, ItineraryItem
from apps.trips.models import Trip


class ItineraryService:
    @staticmethod
    def recalculate_trip_dates(trip):
        """
        Recalculates sequential start and end dates for all stops in a trip,
        starting from trip.start_date. Also synchronizes trip.end_date if necessary.
        """
        stops = list(TripStop.objects.filter(trip=trip).order_by('stop_order'))
        if not stops or not trip.start_date:
            return stops

        current_start = trip.start_date
        total_days = 0

        for stop in stops:
            stay_days = max(1, stop.stay_days or 1)
            stop.stay_days = stay_days
            stop.start_date = current_start
            stop.end_date = current_start + timedelta(days=stay_days - 1)
            stop.save(update_fields=['start_date', 'end_date', 'stay_days'])
            
            total_days += stay_days
            current_start = stop.end_date + timedelta(days=1)

        # Synchronize trip end date if total stop duration expands beyond current trip duration
        if total_days > 0:
            calculated_trip_end = trip.start_date + timedelta(days=total_days - 1)
            if calculated_trip_end > trip.end_date or trip.end_date < trip.start_date:
                trip.end_date = calculated_trip_end
                trip.save(update_fields=['end_date'])

        return stops

    @staticmethod
    @transaction.atomic
    def reorder_stops(trip, stop_ids):
        """
        Reorders trip stops based on an ordered list of stop IDs.
        Avoids unique_together constraint conflicts by using a two-phase update.
        Recalculates calendar dates after reordering.
        """
        existing_stops = {stop.id: stop for stop in TripStop.objects.filter(trip=trip)}
        
        # Verify that provided stop_ids match all stops of the trip
        if set(stop_ids) != set(existing_stops.keys()):
            raise ValueError("Provided stop IDs do not match the trip's existing stops.")

        # Phase 1: Set temporary offset order to prevent unique constraint collisions
        for idx, stop_id in enumerate(stop_ids, start=1):
            stop = existing_stops[stop_id]
            stop.stop_order = 10000 + idx
            stop.save(update_fields=['stop_order'])

        # Phase 2: Set final sequential stop order
        for idx, stop_id in enumerate(stop_ids, start=1):
            stop = existing_stops[stop_id]
            stop.stop_order = idx
            stop.save(update_fields=['stop_order'])

        # Recalculate dates
        ItineraryService.recalculate_trip_dates(trip)
        return list(TripStop.objects.filter(trip=trip).order_by('stop_order'))

    @staticmethod
    @transaction.atomic
    def add_stop(trip, destination, stay_days=1, notes='', stop_order=None):
        """
        Adds a new city stop to the trip, automatically assigning stop_order and dates.
        """
        if stop_order is None:
            max_order = TripStop.objects.filter(trip=trip).aggregate(max_val=Max('stop_order'))['max_val']
            stop_order = (max_order or 0) + 1

        stay_days = max(1, int(stay_days or 1))
        stop = TripStop.objects.create(
            trip=trip,
            destination=destination,
            stop_order=stop_order,
            stay_days=stay_days,
            notes=notes or ''
        )

        ItineraryService.recalculate_trip_dates(trip)
        stop.refresh_from_db()
        return stop

    @staticmethod
    @transaction.atomic
    def update_stop(trip, stop_id, stay_days=None, notes=None, destination_id=None):
        """
        Updates a stop's stay duration, destination, or notes and recalculates subsequent dates.
        """
        stop = get_object_or_404(TripStop, id=stop_id, trip=trip)
        update_fields = []

        if stay_days is not None:
            stop.stay_days = max(1, int(stay_days))
            update_fields.append('stay_days')

        if notes is not None:
            stop.notes = notes
            update_fields.append('notes')

        if destination_id is not None:
            stop.destination_id = destination_id
            update_fields.append('destination_id')

        if update_fields:
            stop.save(update_fields=update_fields)

        ItineraryService.recalculate_trip_dates(trip)
        stop.refresh_from_db()
        return stop

    @staticmethod
    @transaction.atomic
    def delete_stop(trip, stop_id):
        """
        Deletes a stop, re-indexes remaining stops, and recalculates dates.
        """
        stop = get_object_or_404(TripStop, id=stop_id, trip=trip)
        stop.delete()

        # Re-index remaining stops sequentially
        remaining_stops = list(TripStop.objects.filter(trip=trip).order_by('stop_order'))
        for idx, s in enumerate(remaining_stops, start=1):
            s.stop_order = 10000 + idx
            s.save(update_fields=['stop_order'])

        for idx, s in enumerate(remaining_stops, start=1):
            s.stop_order = idx
            s.save(update_fields=['stop_order'])

        ItineraryService.recalculate_trip_dates(trip)
        return True

    @staticmethod
    @transaction.atomic
    def reorder_itinerary_items(user, item_ids):
        """
        Reorders a list of itinerary items within a day.
        """
        items = list(ItineraryItem.objects.filter(id__in=item_ids, trip_stop__trip__user=user))
        if len(items) != len(item_ids):
            raise ValueError("One or more itinerary item IDs are invalid or unauthorized.")

        item_map = {item.id: item for item in items}
        for order_idx, item_id in enumerate(item_ids, start=1):
            item = item_map[item_id]
            item.order = order_idx
            item.save(update_fields=['order'])

        return [item_map[iid] for iid in item_ids]
