from django.db import models
from django.db.models import CheckConstraint, Q
from apps.activities.models import ActivityCategory


class TripStop(models.Model):
    trip = models.ForeignKey(
        'trips.Trip',
        on_delete=models.CASCADE,
        related_name='stops',
        db_index=True
    )
    destination = models.ForeignKey(
        'destinations.Destination',
        on_delete=models.PROTECT,
        related_name='trip_stops',
        db_index=True
    )
    stop_order = models.PositiveSmallIntegerField()
    stay_days = models.PositiveSmallIntegerField(default=1)
    start_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    notes = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['trip', 'stop_order']
        unique_together = ['trip', 'stop_order']
        constraints = [
            CheckConstraint(
                condition=Q(stay_days__gte=1),
                name='check_tripstop_stay_days_positive'
            )
        ]
        indexes = [
            models.Index(fields=['trip', 'stop_order']),
            models.Index(fields=['destination']),
        ]

    def __str__(self):
        return f"Stop {self.stop_order}: {self.destination.name} ({self.trip.title})"


class ItineraryItem(models.Model):
    trip_stop = models.ForeignKey(
        TripStop,
        on_delete=models.CASCADE,
        related_name='itinerary_items',
        db_index=True
    )
    activity = models.ForeignKey(
        'activities.Activity',
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='itinerary_references'
    )
    custom_name = models.CharField(max_length=255, blank=True, default='')
    category = models.CharField(
        max_length=50,
        choices=ActivityCategory.choices,
        default=ActivityCategory.SIGHTSEEING
    )
    day_number = models.PositiveSmallIntegerField(default=1, db_index=True)
    order = models.PositiveSmallIntegerField(default=0)
    start_time = models.TimeField(blank=True, null=True)
    duration_minutes = models.PositiveIntegerField(default=60)
    cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    notes = models.TextField(blank=True, default='')
    is_completed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['trip_stop', 'day_number', 'order', 'start_time']
        constraints = [
            CheckConstraint(
                condition=Q(cost__gte=0),
                name='check_itinerary_item_cost_positive'
            ),
            CheckConstraint(
                condition=Q(day_number__gte=1),
                name='check_itinerary_item_day_number_positive'
            )
        ]
        indexes = [
            models.Index(fields=['trip_stop', 'day_number']),
        ]

    @property
    def display_name(self):
        if self.custom_name:
            return self.custom_name
        if self.activity:
            return self.activity.name
        return "Unspecified Activity"

    def __str__(self):
        return f"Day {self.day_number}: {self.display_name}"
