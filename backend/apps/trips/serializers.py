from rest_framework import serializers
from .models import Trip, TripStatus


class TripSerializer(serializers.ModelSerializer):
    total_actual_expenses = serializers.ReadOnlyField()
    estimated_itinerary_cost = serializers.ReadOnlyField()
    remaining_budget = serializers.ReadOnlyField()
    stops_count = serializers.SerializerMethodField()
    name = serializers.CharField(source='title', required=False)

    class Meta:
        model = Trip
        fields = [
            'id',
            'title',
            'name',
            'description',
            'start_date',
            'end_date',
            'target_budget',
            'cover_image_url',
            'status',
            'total_actual_expenses',
            'estimated_itinerary_cost',
            'remaining_budget',
            'stops_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {
            'title': {'required': False},
            'start_date': {'required': True},
            'end_date': {'required': True},
        }

    def get_stops_count(self, obj):
        return obj.stops.count() if hasattr(obj, 'stops') else 0

    def validate(self, attrs):
        # Support either title or name
        if not attrs.get('title') and not self.instance:
            raise serializers.ValidationError({'title': 'Trip name is required.'})

        start = attrs.get('start_date') or (self.instance.start_date if self.instance else None)
        end = attrs.get('end_date') or (self.instance.end_date if self.instance else None)

        if start and end and end < start:
            raise serializers.ValidationError({'end_date': 'End date cannot be before start date.'})

        budget = attrs.get('target_budget')
        if budget is not None and budget < 0:
            raise serializers.ValidationError({'target_budget': 'Target budget cannot be negative.'})

        return attrs
