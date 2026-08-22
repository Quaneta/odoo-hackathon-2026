import secrets
from django.core.exceptions import PermissionDenied, ObjectDoesNotExist
from django.db import transaction
from .models import TripShare
from apps.trips.models import Trip
from apps.itinerary.models import TripStop, ItineraryItem
from apps.itinerary.serializers import TripStopSerializer
from apps.itinerary.services import ItineraryService


class SharingService:
    @classmethod
    def get_or_create_share_link(cls, trip, user):
        """
        Generates or retrieves a unique public share link for a trip.
        Enforces that only the trip owner can create/activate sharing.
        """
        if trip.user != user:
            raise PermissionDenied("You do not have permission to share this trip.")

        share, created = TripShare.objects.get_or_create(
            trip=trip,
            defaults={
                'share_token': secrets.token_urlsafe(24),
                'is_active': True,
            }
        )

        if not created and not share.is_active:
            share.is_active = True
            share.save(update_fields=['is_active', 'updated_at'])

        return share

    @classmethod
    def revoke_share_link(cls, trip, user):
        """
        Revokes public access to a trip.
        """
        if trip.user != user:
            raise PermissionDenied("You do not have permission to modify sharing for this trip.")

        if hasattr(trip, 'share_link'):
            share = trip.share_link
            share.is_active = False
            share.save(update_fields=['is_active', 'updated_at'])
            return share
        return None

    @classmethod
    def get_public_itinerary(cls, share_token):
        """
        Retrieves public, read-only trip data for an active share token.
        Zero private user data, zero private expenses or budgets are exposed.
        """
        try:
            share = TripShare.objects.select_related('trip', 'trip__user').get(
                share_token=share_token,
                is_active=True
            )
        except TripShare.DoesNotExist:
            raise ObjectDoesNotExist("Trip not found or no longer available.")

        trip = share.trip

        # Increment view count safely
        TripShare.objects.filter(id=share.id).update(views_count=share.views_count + 1)

        # Ensure trip stop dates are sequential and fresh
        ItineraryService.recalculate_trip_dates(trip)
        trip.refresh_from_db()

        stops = TripStop.objects.filter(trip=trip).select_related('destination').prefetch_related(
            'itinerary_items', 'itinerary_items__activity', 'itinerary_items__activity__destination'
        ).order_by('stop_order')

        stops_data = TripStopSerializer(stops, many=True).data

        total_duration_days = sum(s.stay_days for s in stops)
        if not total_duration_days and trip.start_date and trip.end_date:
            total_duration_days = (trip.end_date - trip.start_date).days + 1
        total_duration_days = max(1, total_duration_days or 1)

        total_activities = sum(s.itinerary_items.count() for s in stops)
        estimated_cost = sum(
            float(item.cost or 0) for s in stops for item in s.itinerary_items.all()
        )

        author_name = trip.user.first_name or trip.user.username or "GlobeTrotter Explorer"

        return {
            'trip_id': str(trip.id),
            'share_token': share.share_token,
            'public_url': f"/shared/trips/{share.share_token}",
            'title': trip.title,
            'description': trip.description,
            'start_date': str(trip.start_date) if trip.start_date else None,
            'end_date': str(trip.end_date) if trip.end_date else None,
            'total_duration_days': total_duration_days,
            'total_cities': len(stops),
            'total_activities': total_activities,
            'estimated_cost': round(estimated_cost, 2),
            'cover_image_url': trip.cover_image_url,
            'author_name': author_name,
            'is_public': share.is_active,
            'created_at': share.created_at.isoformat(),
            'stops': stops_data,
        }

    @classmethod
    @transaction.atomic
    def copy_shared_trip(cls, share_token, target_user):
        """
        Copies a shared trip to the target_user's account.
        Clones itinerary structure, stops, and activities.
        Does NOT copy the original owner's private info, expenses, or private budget.
        """
        try:
            share = TripShare.objects.select_related('trip').get(
                share_token=share_token,
                is_active=True
            )
        except TripShare.DoesNotExist:
            raise ObjectDoesNotExist("Trip not found or no longer available.")

        original_trip = share.trip

        # Determine copied trip title
        title_prefix = "Copy of " if target_user == original_trip.user else ""
        new_title = f"{title_prefix}{original_trip.title}".strip()

        # 1. Create new Trip owned by target_user
        new_trip = Trip.objects.create(
            user=target_user,
            title=new_title,
            description=original_trip.description,
            start_date=original_trip.start_date,
            end_date=original_trip.end_date,
            target_budget=original_trip.target_budget,
            cover_image_url=original_trip.cover_image_url,
            status='PLANNED',
        )

        # 2. Clone all stops and itinerary items
        for stop in original_trip.stops.order_by('stop_order'):
            new_stop = TripStop.objects.create(
                trip=new_trip,
                destination=stop.destination,
                stop_order=stop.stop_order,
                stay_days=stop.stay_days,
                start_date=stop.start_date,
                end_date=stop.end_date,
                notes=stop.notes,
            )

            for item in stop.itinerary_items.order_by('day_number', 'order', 'start_time'):
                ItineraryItem.objects.create(
                    trip_stop=new_stop,
                    activity=item.activity,
                    custom_name=item.custom_name,
                    category=item.category,
                    day_number=item.day_number,
                    order=item.order,
                    start_time=item.start_time,
                    duration_minutes=item.duration_minutes,
                    cost=item.cost,
                    notes=item.notes,
                    is_completed=False,
                )

        # 3. Recalculate trip dates on cloned trip
        ItineraryService.recalculate_trip_dates(new_trip)
        new_trip.refresh_from_db()

        return new_trip
