from django.db import models
from django.db.models import CheckConstraint, Q


class ActivityCategory(models.TextChoices):
    LODGING = 'LODGING', 'Lodging'
    TRANSIT = 'TRANSIT', 'Transit'
    FOOD = 'FOOD', 'Food & Dining'
    SIGHTSEEING = 'SIGHTSEEING', 'Sightseeing'
    ADVENTURE = 'ADVENTURE', 'Adventure'
    SHOPPING = 'SHOPPING', 'Shopping'
    OTHER = 'OTHER', 'Other'


class Activity(models.Model):
    destination = models.ForeignKey(
        'destinations.Destination',
        on_delete=models.CASCADE,
        related_name='activities',
        db_index=True
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    category = models.CharField(
        max_length=50,
        choices=ActivityCategory.choices,
        default=ActivityCategory.SIGHTSEEING,
        db_index=True
    )
    estimated_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    estimated_duration_minutes = models.PositiveIntegerField(default=60)
    rating = models.DecimalField(max_digits=3, decimal_places=2, blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['destination', 'name']
        constraints = [
            CheckConstraint(
                condition=Q(estimated_cost__gte=0),
                name='check_activity_cost_positive'
            )
        ]
        indexes = [
            models.Index(fields=['destination', 'category']),
        ]

    def __str__(self):
        return f"{self.name} ({self.destination.name})"
