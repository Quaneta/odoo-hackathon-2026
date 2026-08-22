from rest_framework import serializers
from .models import Destination


class DestinationSerializer(serializers.ModelSerializer):
    cost_rating = serializers.SerializerMethodField()

    class Meta:
        model = Destination
        fields = [
            'id',
            'name',
            'country',
            'region',
            'city_code',
            'description',
            'cost_index',
            'cost_rating',
            'popularity',
            'latitude',
            'longitude',
            'image_url',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'cost_rating', 'created_at', 'updated_at']

    def get_cost_rating(self, obj):
        return obj.cost_rating
