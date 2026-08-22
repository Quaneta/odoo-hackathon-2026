import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models


class TravelStyleChoices(models.TextChoices):
    BUDGET = 'Budget', 'Budget'
    BALANCED = 'Balanced', 'Balanced'
    LUXURY = 'Luxury', 'Luxury'
    ADVENTURE = 'Adventure', 'Adventure'
    RELAXED = 'Relaxed', 'Relaxed'


class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    bio = models.TextField(blank=True, default='')
    avatar_url = models.URLField(max_length=500, blank=True, null=True)
    preferred_currency = models.CharField(max_length=10, default='USD')
    travel_style = models.CharField(
        max_length=50,
        choices=TravelStyleChoices.choices,
        default=TravelStyleChoices.BALANCED
    )
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.username or self.email

