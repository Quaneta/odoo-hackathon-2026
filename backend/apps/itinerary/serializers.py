from rest_framework import serializers
from .models import TripStop, ItineraryItem
from apps.activities.models import Activity, ActivityCategory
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
            'order',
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
    itinerary_items = serializers.SerializerMethodField()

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
        read_only_fields = ['id', 'trip', 'start_date', 'end_date']
        extra_kwargs = {
            'stop_order': {'required': False},
        }

    def get_itinerary_items(self, obj):
        items = obj.itinerary_items.all().order_by('day_number', 'order', 'start_time')
        return ItineraryItemSerializer(items, many=True).data

    def validate(self, attrs):
        if not attrs.get('destination') and not self.instance:
            raise serializers.ValidationError({'destination': 'Destination is required.'})
        return attrs


class TripStopUpdateSerializer(serializers.ModelSerializer):
    destination_id = serializers.PrimaryKeyRelatedField(
        queryset=Destination.objects.all(),
        source='destination',
        required=False
    )

    class Meta:
        model = TripStop
        fields = ['destination_id', 'stay_days', 'notes', 'stop_order']
        extra_kwargs = {
            'stay_days': {'min_value': 1},
        }


class AddActivityToStopSerializer(serializers.Serializer):
    activity_id = serializers.IntegerField(required=False, allow_null=True)
    custom_name = serializers.CharField(required=False, allow_blank=True, max_length=255)
    category = serializers.ChoiceField(choices=ActivityCategory.choices, default=ActivityCategory.SIGHTSEEING, required=False)
    day_number = serializers.IntegerField(required=True, min_value=1)
    start_time = serializers.TimeField(required=False, allow_null=True)
    duration_minutes = serializers.IntegerField(required=False, min_value=1)
    cost = serializers.DecimalField(required=False, max_digits=10, decimal_places=2, min_value=0)
    notes = serializers.CharField(required=False, allow_blank=True, default='')
    order = serializers.IntegerField(required=False, min_value=0, default=0)

    def validate(self, data):
        activity_id = data.get('activity_id')
        custom_name = data.get('custom_name')

        if not activity_id and not (custom_name and custom_name.strip()):
            raise serializers.ValidationError("Either a valid activity_id or custom_name must be provided.")

        if activity_id:
            try:
                activity = Activity.objects.get(id=activity_id)
                data['_activity_instance'] = activity
            except Activity.DoesNotExist:
                raise serializers.ValidationError({'activity_id': "Activity with this ID does not exist."})

        return data


class ReorderStopsSerializer(serializers.Serializer):
    stop_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=False,
        help_text="Ordered list of Stop IDs"
    )


class ReorderItemsSerializer(serializers.Serializer):
    item_ids = serializers.ListField(
        child=serializers.IntegerField(),
        allow_empty=False,
        help_text="Ordered list of Itinerary Item IDs"
    )
