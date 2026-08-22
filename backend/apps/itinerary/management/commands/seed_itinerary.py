from django.core.management.base import BaseCommand
from apps.trips.models import Trip
from apps.itinerary.models import TripStop, ItineraryItem
from apps.activities.models import Activity, ActivityCategory


class Command(BaseCommand):
    help = 'Seeds itinerary items for existing trips idempotently'

    def handle(self, *args, **options):
        trips = Trip.objects.all()
        if not trips.exists():
            self.stdout.write(
                self.style.WARNING("No trips found in database. Skipping itinerary seeding.")
            )
            return

        created_count = 0
        updated_count = 0

        for trip in trips:
            stops = TripStop.objects.filter(trip=trip).select_related('destination')
            for stop in stops:
                # Find available activities for this stop's destination
                activities = list(Activity.objects.filter(destination=stop.destination))
                
                # Create sample itinerary items for days of the stay
                for day in range(1, stop.stay_days + 1):
                    # Activity item 1
                    act1 = activities[0] if activities else None
                    item1_name = act1.name if act1 else f"Explore {stop.destination.name}"
                    cat1 = act1.category if act1 else ActivityCategory.SIGHTSEEING
                    cost1 = act1.estimated_cost if act1 else 0.00

                    obj1, created1 = ItineraryItem.objects.update_or_create(
                        trip_stop=stop,
                        day_number=day,
                        start_time='09:30:00',
                        defaults={
                            'activity': act1,
                            'custom_name': '' if act1 else item1_name,
                            'category': cat1,
                            'duration_minutes': 120,
                            'cost': cost1,
                            'notes': f"Morning activity in {stop.destination.name}",
                            'is_completed': False,
                        }
                    )
                    if created1:
                        created_count += 1
                    else:
                        updated_count += 1

                    # Activity item 2 (Afternoon food/sightseeing)
                    if len(activities) > 1:
                        act2 = activities[1]
                        obj2, created2 = ItineraryItem.objects.update_or_create(
                            trip_stop=stop,
                            day_number=day,
                            start_time='14:00:00',
                            defaults={
                                'activity': act2,
                                'custom_name': '',
                                'category': act2.category,
                                'duration_minutes': 90,
                                'cost': act2.estimated_cost,
                                'notes': f"Afternoon activity in {stop.destination.name}",
                                'is_completed': False,
                            }
                        )
                        if created2:
                            created_count += 1
                        else:
                            updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully seeded itinerary items. Created: {created_count}, Updated: {updated_count}"
            )
        )
