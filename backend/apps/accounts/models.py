import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    avatar_url = models.URLField(max_length=500, blank=True, null=True)
    preferred_currency = models.CharField(max_length=3, default='USD')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.username or self.email
