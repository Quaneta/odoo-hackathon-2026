from rest_framework import serializers
from .models import TripShare


class TripShareSerializer(serializers.ModelSerializer):
    trip_id = serializers.UUIDField(source='trip.id', read_only=True)
    trip_title = serializers.CharField(source='trip.title', read_only=True)
    public_id = serializers.CharField(source='share_token', read_only=True)
    public_url = serializers.SerializerMethodField()

    class Meta:
        model = TripShare
        fields = [
            'id',
            'trip_id',
            'trip_title',
            'share_token',
            'public_id',
            'public_url',
            'is_active',
            'views_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields

    def get_public_url(self, obj):
        return f"/shared/trips/{obj.share_token}"
