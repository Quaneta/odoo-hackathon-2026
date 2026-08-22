from rest_framework import serializers
from apps.destinations.models import Destination
from apps.destinations.serializers import DestinationSerializer
from .models import Activity, ActivityCategory


class ActivitySerializer(serializers.ModelSerializer):
    destination = DestinationSerializer(read_only=True)
    destination_id = serializers.PrimaryKeyRelatedField(
        queryset=Destination.objects.all(),
        source='destination',
        write_only=True
    )
    cost_rating = serializers.SerializerMethodField()
    duration_category = serializers.SerializerMethodField()

    class Meta:
        model = Activity
        fields = [
            'id',
            'destination',
            'destination_id',
            'name',
            'description',
            'category',
            'estimated_cost',
            'cost_rating',
            'estimated_duration_minutes',
            'duration_category',
            'rating',
            'image_url',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'cost_rating', 'duration_category']

    def get_cost_rating(self, obj):
        return obj.cost_rating

    def get_duration_category(self, obj):
        return obj.duration_category
