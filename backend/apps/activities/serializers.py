from rest_framework import serializers
from .models import Activity, ActivityCategory
from apps.destinations.serializers import DestinationSerializer


class ActivitySerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    destination_details = DestinationSerializer(source='destination', read_only=True)
    destination_name = serializers.CharField(source='destination.name', read_only=True)
    city_code = serializers.CharField(source='destination.city_code', read_only=True)
    country = serializers.CharField(source='destination.country', read_only=True)

    class Meta:
        model = Activity
        fields = [
            'id',
            'destination',
            'destination_name',
            'destination_details',
            'city_code',
            'country',
            'name',
            'description',
            'category',
            'category_display',
            'estimated_cost',
            'estimated_duration_minutes',
            'rating',
            'image_url',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']
