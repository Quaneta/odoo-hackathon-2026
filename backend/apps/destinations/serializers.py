from rest_framework import serializers
from .models import Destination


class DestinationSerializer(serializers.ModelSerializer):
    cost_rating = serializers.ReadOnlyField()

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
        ]
