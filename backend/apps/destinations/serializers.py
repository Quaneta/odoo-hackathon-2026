from rest_framework import serializers
from .models import Destination


class DestinationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Destination
        fields = [
            'id',
            'name',
            'country',
            'region',
            'city_code',
            'cost_index',
            'latitude',
            'longitude',
            'image_url',
        ]
