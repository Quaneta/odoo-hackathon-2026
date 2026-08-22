import uuid
from django.db import models
from django.db.models import CheckConstraint, Q


class ExpenseCategory(models.TextChoices):
    TRANSPORT = 'Transport', 'Transport'
    ACCOMMODATION = 'Accommodation', 'Accommodation'
    ACTIVITIES = 'Activities', 'Activities'
    MEALS = 'Meals', 'Meals'
    MISCELLANEOUS = 'Miscellaneous', 'Miscellaneous'


class Expense(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    trip = models.ForeignKey(
        'trips.Trip',
        on_delete=models.CASCADE,
        related_name='expenses',
        db_index=True
    )
    itinerary_item = models.ForeignKey(
        'itinerary.ItineraryItem',
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='expenses'
    )
    title = models.CharField(max_length=255)
    category = models.CharField(
        max_length=50,
        choices=ExpenseCategory.choices,
        default=ExpenseCategory.MISCELLANEOUS,
        db_index=True
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    expense_date = models.DateField(db_index=True)
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-expense_date', '-created_at']
        constraints = [
            CheckConstraint(
                condition=Q(amount__gte=0),
                name='check_expense_amount_positive'
            )
        ]
        indexes = [
            models.Index(fields=['trip', 'category']),
            models.Index(fields=['trip', 'expense_date']),
        ]

    def __str__(self):
        return f"{self.title} ({self.category}): ${self.amount} on {self.expense_date}"

    @property
    def description(self):
        return self.title
