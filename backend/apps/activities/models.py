from django.db import models
from django.db.models import CheckConstraint, Q


class ActivityCategory(models.TextChoices):
    CULTURE = 'CULTURE', 'Culture'
    FOOD = 'FOOD', 'Food & Dining'
    ADVENTURE = 'ADVENTURE', 'Adventure'
    SIGHTSEEING = 'SIGHTSEEING', 'Sightseeing'
    RELAXATION = 'RELAXATION', 'Relaxation'
    LODGING = 'LODGING', 'Lodging'
    TRANSIT = 'TRANSIT', 'Transit'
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
    estimated_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, db_index=True)
    estimated_duration_minutes = models.PositiveIntegerField(default=60, db_index=True)
    rating = models.DecimalField(max_digits=3, decimal_places=2, blank=True, null=True, db_index=True)
    image_url = models.URLField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['destination', 'name']
        unique_together = ['destination', 'name']
        constraints = [
            CheckConstraint(
                condition=Q(estimated_cost__gte=0),
                name='check_activity_cost_positive'
            )
        ]
        indexes = [
            models.Index(fields=['destination', 'category']),
            models.Index(fields=['estimated_cost']),
            models.Index(fields=['rating']),
        ]

    def __str__(self):
        return f"{self.name} ({self.destination.name})"

    @property
    def cost_rating(self):
        cost = float(self.estimated_cost)
        if cost == 0:
            return 'free'
        elif cost <= 25.00:
            return 'budget'
        elif cost <= 100.00:
            return 'moderate'
        else:
            return 'premium'

    @property
    def duration_category(self):
        mins = self.estimated_duration_minutes
        if mins <= 60:
            return 'short'
        elif mins <= 180:
            return 'medium'
        else:
            return 'long'
