from rest_framework import serializers
from decimal import Decimal
from .models import Expense, ExpenseCategory
from .services import BudgetService
from apps.trips.models import Trip


class ExpenseSerializer(serializers.ModelSerializer):
    description = serializers.CharField(source='title', required=False)
    date = serializers.DateField(source='expense_date', required=False)
    trip_id = serializers.UUIDField(source='trip.id', read_only=True)

    class Meta:
        model = Expense
        fields = [
            'id',
            'trip',
            'trip_id',
            'itinerary_item',
            'title',
            'description',
            'category',
            'amount',
            'expense_date',
            'date',
            'notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'trip', 'created_at', 'updated_at']
        extra_kwargs = {
            'title': {'required': False},
            'expense_date': {'required': False},
            'amount': {'required': True},
        }

    def validate_amount(self, value):
        if value <= Decimal('0.00'):
            raise serializers.ValidationError("Expense amount must be greater than 0.")
        return value

    def validate_category(self, value):
        normalized = BudgetService.normalize_category(value)
        return normalized

    def validate(self, attrs):
        # Support description as alias of title
        if not attrs.get('title') and not self.instance:
            raise serializers.ValidationError({'title': 'Expense title / description is required.'})

        # Support date as alias of expense_date
        if not attrs.get('expense_date') and not self.instance:
            raise serializers.ValidationError({'expense_date': 'Expense date is required.'})

        return attrs


class TargetBudgetSerializer(serializers.Serializer):
    target_budget = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal('0.00'))

    def update(self, instance, validated_data):
        instance.target_budget = validated_data.get('target_budget', instance.target_budget)
        instance.save()
        return instance
