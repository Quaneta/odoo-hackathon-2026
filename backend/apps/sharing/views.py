from django.shortcuts import get_object_or_404
from django.core.exceptions import PermissionDenied, ObjectDoesNotExist
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny

from .models import TripShare
from .services import SharingService
from .serializers import TripShareSerializer
from apps.trips.models import Trip
from apps.trips.serializers import TripSerializer


class TripShareView(APIView):
    """
    Manage share status for a trip (Owner only).
    POST: Generate / enable share link
    GET: Retrieve existing share link
    DELETE: Revoke share link
    """
    permission_classes = [IsAuthenticated]

    def get_trip(self, trip_id, user):
        return get_object_or_404(Trip, id=trip_id, user=user)

    def post(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        share = SharingService.get_or_create_share_link(trip, request.user)
        serializer = TripShareSerializer(share)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def get(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        share = TripShare.objects.filter(trip=trip).first()
        if not share:
            return Response({
                'trip_id': str(trip.id),
                'is_public': False,
                'share_token': None,
                'public_url': None,
            }, status=status.HTTP_200_OK)
        return Response(TripShareSerializer(share).data, status=status.HTTP_200_OK)

    def delete(self, request, trip_id):
        trip = self.get_trip(trip_id, request.user)
        share = SharingService.revoke_share_link(trip, request.user)
        return Response({
            'message': 'Trip unshared successfully.',
            'is_public': False,
            'share_token': share.share_token if share else None,
        }, status=status.HTTP_200_OK)


class PublicTripItineraryView(APIView):
    """
    Public read-only itinerary view.
    Does NOT require authentication.
    """
    permission_classes = [AllowAny]

    def get(self, request, share_token):
        try:
            itinerary_data = SharingService.get_public_itinerary(share_token)
            return Response(itinerary_data, status=status.HTTP_200_OK)
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Trip not found or no longer available.'},
                status=status.HTTP_404_NOT_FOUND
            )


class CopySharedTripView(APIView):
    """
    Clones a public shared trip to the authenticated user's account.
    Requires authentication.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, share_token):
        try:
            new_trip = SharingService.copy_shared_trip(share_token, request.user)
            return Response({
                'message': 'Trip copied to your account successfully!',
                'trip': TripSerializer(new_trip).data,
                'new_trip_id': str(new_trip.id),
            }, status=status.HTTP_201_CREATED)
        except ObjectDoesNotExist:
            return Response(
                {'error': 'Trip not found or no longer available.'},
                status=status.HTTP_404_NOT_FOUND
            )
