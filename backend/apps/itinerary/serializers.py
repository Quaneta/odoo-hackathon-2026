from rest_framework import serializers
from apps.activities.models import Activity, ActivityCategory
from apps.activities.serializers import ActivitySerializer
from apps.destinations.serializers import DestinationSerializer
from .models import TripStop, ItineraryItem


class ItineraryItemSerializer(serializers.ModelSerializer):
    activity = ActivitySerializer(read_only=True)
    activity_id = serializers.PrimaryKeyRelatedField(
        queryset=Activity.objects.select_related('destination').all(),
        source='activity',
        write_only=True,
        required=False,
        allow_null=True,
        error_messages={'does_not_exist': 'Selected activity does not exist.'}
    )
    trip_stop_id = serializers.PrimaryKeyRelatedField(
        queryset=TripStop.objects.select_related('trip', 'destination').all(),
        source='trip_stop',
        write_only=True,
        error_messages={'does_not_exist': 'Selected trip stop does not exist.'}
    )
    display_name = serializers.ReadOnlyField()

    class Meta:
        model = ItineraryItem
        fields = [
            'id',
            'trip_stop_id',
            'activity',
            'activity_id',
            'custom_name',
            'display_name',
            'category',
            'day_number',
            'start_time',
            'duration_minutes',
            'cost',
            'notes',
            'is_completed',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'display_name', 'created_at', 'updated_at']

    def validate(self, data):
        trip = self.context.get('trip')
        trip_stop = data.get('trip_stop') or getattr(self.instance, 'trip_stop', None)
        activity = data.get('activity') or (getattr(self.instance, 'activity', None) if 'activity' not in data else None)
        day_number = data.get('day_number') if 'day_number' in data else getattr(self.instance, 'day_number', 1)
        cost = data.get('cost') if 'cost' in data else getattr(self.instance, 'cost', 0)

        # 1. Validate Trip Stop belongs to requested Trip (when trip context is present)
        if trip and trip_stop and trip_stop.trip_id != trip.id:
            raise serializers.ValidationError({
                'trip_stop_id': f"TripStop '{trip_stop.id}' does not belong to Trip '{trip.id}'."
            })

        # 2. Destination Consistency: Activity destination must match TripStop destination
        if activity and trip_stop:
            if activity.destination_id != trip_stop.destination_id:
                raise serializers.ValidationError({
                    'activity_id': f"Activity '{activity.name}' belongs to '{activity.destination.name}', which does not match TripStop destination '{trip_stop.destination.name}'."
                })

        # 3. Day Number Range Validation (1 <= day_number <= stay_days)
        if trip_stop and day_number is not None:
            if day_number < 1:
                raise serializers.ValidationError({'day_number': 'Day number must be at least 1.'})
            if day_number > trip_stop.stay_days:
                raise serializers.ValidationError({
                    'day_number': f"Day number {day_number} exceeds the stay duration of {trip_stop.stay_days} day(s) for this city stop."
                })

        # 4. Non-negative cost validation
        if cost is not None and cost < 0:
            raise serializers.ValidationError({'cost': 'Cost cannot be negative.'})

        return data


class TripStopItinerarySerializer(serializers.ModelSerializer):
    destination = DestinationSerializer(read_only=True)
    itinerary_items = serializers.SerializerMethodField()

    class Meta:
        model = TripStop
        fields = [
            'id',
            'stop_order',
            'stay_days',
            'start_date',
            'end_date',
            'notes',
            'destination',
            'itinerary_items',
        ]

    def get_itinerary_items(self, obj):
        # Sort itinerary items deterministically by day_number and start_time
        items = obj.itinerary_items.all().order_by('day_number', 'start_time', 'id')
        return ItineraryItemSerializer(items, many=True, context=self.context).data
