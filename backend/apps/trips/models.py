import uuid
from django.conf import settings
from django.db import models
from django.db.models import CheckConstraint, F, Q, Sum


class TripStatus(models.TextChoices):
    PLANNED = 'PLANNED', 'Planned'
    ACTIVE = 'ACTIVE', 'Active'
    COMPLETED = 'COMPLETED', 'Completed'
    CANCELLED = 'CANCELLED', 'Cancelled'


class Trip(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='trips',
        db_index=True
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    start_date = models.DateField(db_index=True)
    end_date = models.DateField()
    target_budget = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    cover_image_url = models.URLField(max_length=500, blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=TripStatus.choices,
        default=TripStatus.PLANNED
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-start_date', '-created_at']
        constraints = [
            CheckConstraint(
                condition=Q(end_date__gte=F('start_date')),
                name='check_trip_dates'
            ),
            CheckConstraint(
                condition=Q(target_budget__gte=0),
                name='check_trip_target_budget_positive'
            )
        ]
        indexes = [
            models.Index(fields=['user', 'start_date']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.title} ({self.start_date} to {self.end_date})"

    @property
    def total_actual_expenses(self):
        result = self.expenses.aggregate(total=Sum('amount'))['total']
        return result or 0.00

    @property
    def estimated_itinerary_cost(self):
        result = self.stops.aggregate(
            total=Sum('itinerary_items__cost')
        )['total']
        return result or 0.00

    @property
    def remaining_budget(self):
        return float(self.target_budget) - float(self.total_actual_expenses)
