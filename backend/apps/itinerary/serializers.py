from rest_framework import serializers
from .models import TripStop, ItineraryItem
from apps.activities.models import Activity
from apps.activities.serializers import ActivitySerializer
from apps.destinations.serializers import DestinationSerializer
from apps.destinations.models import Destination


class ItineraryItemSerializer(serializers.ModelSerializer):
    activity_details = ActivitySerializer(source='activity', read_only=True)
    display_name = serializers.ReadOnlyField()

    class Meta:
        model = ItineraryItem
        fields = [
            'id',
            'trip_stop',
            'activity',
            'activity_details',
            'custom_name',
            'category',
            'day_number',
            'start_time',
            'duration_minutes',
            'cost',
            'notes',
            'is_completed',
            'display_name',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TripStopSerializer(serializers.ModelSerializer):
    destination_details = DestinationSerializer(source='destination', read_only=True)
    destination = serializers.PrimaryKeyRelatedField(
        queryset=Destination.objects.all(),
        required=False
    )
    destination_id = serializers.PrimaryKeyRelatedField(
        queryset=Destination.objects.all(),
        source='destination',
        write_only=True,
        required=False
    )
    itinerary_items = ItineraryItemSerializer(many=True, read_only=True)

    class Meta:
        model = TripStop
        fields = [
            'id',
            'trip',
            'destination',
            'destination_id',
            'destination_details',
            'stop_order',
            'stay_days',
            'start_date',
            'end_date',
            'notes',
            'itinerary_items',
        ]
        read_only_fields = ['id', 'trip']
        extra_kwargs = {
            'stop_order': {'required': False},
        }

    def validate(self, attrs):
        if not attrs.get('destination') and not self.instance:
            raise serializers.ValidationError({'destination': 'Destination is required.'})
        return attrs


class AddActivityToStopSerializer(serializers.Serializer):
    activity_id = serializers.IntegerField(required=True)
    day_number = serializers.IntegerField(required=True, min_value=1)
    start_time = serializers.TimeField(required=False, allow_null=True)
    duration_minutes = serializers.IntegerField(required=False, min_value=1)
    cost = serializers.DecimalField(required=False, max_digits=10, decimal_places=2, min_value=0)
    notes = serializers.CharField(required=False, allow_blank=True, default='')

    def validate_activity_id(self, value):
        try:
            activity = Activity.objects.get(id=value)
        except Activity.DoesNotExist:
            raise serializers.ValidationError("Activity with this ID does not exist.")
        return value
