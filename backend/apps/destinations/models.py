from django.db import models


class Destination(models.Model):
    name = models.CharField(max_length=255)
    country = models.CharField(max_length=255, db_index=True)
    region = models.CharField(max_length=255, db_index=True)
    city_code = models.CharField(max_length=10, unique=True, db_index=True)
    description = models.TextField(blank=True, default='')
    cost_index = models.IntegerField(default=3, db_index=True)
    popularity = models.IntegerField(default=50, db_index=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, blank=True, null=True)
    image_url = models.URLField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['country', 'name']
        unique_together = ['name', 'country']
        indexes = [
            models.Index(fields=['country', 'region']),
            models.Index(fields=['cost_index']),
            models.Index(fields=['popularity']),
        ]

    @property
    def cost_rating(self):
        if self.cost_index <= 2:
            return 'low'
        elif self.cost_index == 3:
            return 'medium'
        else:
            return 'high'

    def __str__(self):
        return f"{self.name}, {self.country}"

    @property
    def cost_rating(self):
        if self.cost_index <= 2:
            return 'low'
        elif self.cost_index <= 3:
            return 'medium'
        else:
            return 'high'
