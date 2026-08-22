from decimal import Decimal
from datetime import date
from django.db.models import Sum, Q
from .models import Expense, ExpenseCategory
from apps.itinerary.models import ItineraryItem


class BudgetService:
    CATEGORY_CHOICES = [
        ExpenseCategory.TRANSPORT,
        ExpenseCategory.ACCOMMODATION,
        ExpenseCategory.ACTIVITIES,
        ExpenseCategory.MEALS,
        ExpenseCategory.MISCELLANEOUS,
    ]

    CATEGORY_MAP = {
        'transport': ExpenseCategory.TRANSPORT,
        'transit': ExpenseCategory.TRANSPORT,
        'flight': ExpenseCategory.TRANSPORT,
        'train': ExpenseCategory.TRANSPORT,
        'car': ExpenseCategory.TRANSPORT,
        'accommodation': ExpenseCategory.ACCOMMODATION,
        'lodging': ExpenseCategory.ACCOMMODATION,
        'hotel': ExpenseCategory.ACCOMMODATION,
        'stay': ExpenseCategory.ACCOMMODATION,
        'activities': ExpenseCategory.ACTIVITIES,
        'activity': ExpenseCategory.ACTIVITIES,
        'sightseeing': ExpenseCategory.ACTIVITIES,
        'adventure': ExpenseCategory.ACTIVITIES,
        'culture': ExpenseCategory.ACTIVITIES,
        'relaxation': ExpenseCategory.ACTIVITIES,
        'meals': ExpenseCategory.MEALS,
        'meal': ExpenseCategory.MEALS,
        'food': ExpenseCategory.MEALS,
        'dining': ExpenseCategory.MEALS,
        'food & dining': ExpenseCategory.MEALS,
        'miscellaneous': ExpenseCategory.MISCELLANEOUS,
        'misc': ExpenseCategory.MISCELLANEOUS,
        'shopping': ExpenseCategory.MISCELLANEOUS,
        'other': ExpenseCategory.MISCELLANEOUS,
    }

    @classmethod
    def normalize_category(cls, category_input):
        if not category_input:
            return ExpenseCategory.MISCELLANEOUS

        cleaned = str(category_input).strip()
        # Direct match with choices
        for choice in cls.CATEGORY_CHOICES:
            if cleaned.lower() == choice.value.lower():
                return choice.value

        # Alias lookup
        lowered = cleaned.lower()
        if lowered in cls.CATEGORY_MAP:
            return cls.CATEGORY_MAP[lowered].value

        return ExpenseCategory.MISCELLANEOUS

    @classmethod
    def calculate_trip_budget(cls, trip):
        """
        Calculates authoritative budget metrics for a given trip.
        Ensures zero double-counting of activities and expenses.
        """
        # Initialize category totals
        category_totals = {
            ExpenseCategory.TRANSPORT.value: Decimal('0.00'),
            ExpenseCategory.ACCOMMODATION.value: Decimal('0.00'),
            ExpenseCategory.ACTIVITIES.value: Decimal('0.00'),
            ExpenseCategory.MEALS.value: Decimal('0.00'),
            ExpenseCategory.MISCELLANEOUS.value: Decimal('0.00'),
        }

        # 1. Sum recorded manual expenses
        expenses = Expense.objects.filter(trip=trip).select_related('itinerary_item')
        linked_itinerary_item_ids = set()

        for exp in expenses:
            norm_cat = cls.normalize_category(exp.category)
            category_totals[norm_cat] += exp.amount
            if exp.itinerary_item_id:
                linked_itinerary_item_ids.add(exp.itinerary_item_id)

        # 2. Add unlinked itinerary item costs to Activities category (avoid double-counting)
        unlinked_items = ItineraryItem.objects.filter(
            trip_stop__trip=trip,
            cost__gt=0
        ).exclude(id__in=linked_itinerary_item_ids)

        for item in unlinked_items:
            category_totals[ExpenseCategory.ACTIVITIES.value] += item.cost

        # 3. Total Trip Cost
        total_cost = sum(category_totals.values())
        total_cost_float = float(total_cost)

        # 4. Calculate Trip Duration in Days
        duration_days = 1
        if trip.start_date and trip.end_date:
            diff = (trip.end_date - trip.start_date).days + 1
            duration_days = max(1, diff)
        else:
            stops_days = sum(s.stay_days for s in trip.stops.all())
            duration_days = max(1, stops_days)

        # 5. Average Cost Per Day
        average_cost_per_day = round(total_cost_float / duration_days, 2)

        # 6. Target & Remaining Budget
        target_budget_float = float(trip.target_budget or 0.0)
        remaining_budget = round(target_budget_float - total_cost_float, 2)

        # 7. Budget Utilization %
        if target_budget_float > 0:
            budget_utilization = round((total_cost_float / target_budget_float) * 100.0, 2)
            budget_utilization = max(0.0, budget_utilization)
        else:
            budget_utilization = 0.0

        # 8. Budget Status & Warning State
        if target_budget_float > 0 and total_cost_float > target_budget_float:
            status = 'over_budget'
            is_over_budget = True
            over_budget_amount = round(total_cost_float - target_budget_float, 2)
        elif target_budget_float > 0 and total_cost_float >= (target_budget_float * 0.85):
            status = 'near_budget'
            is_over_budget = False
            over_budget_amount = 0.0
        else:
            status = 'under_budget'
            is_over_budget = False
            over_budget_amount = 0.0

        # 9. Category Percentages
        category_breakdown = {k: float(v) for k, v in category_totals.items()}
        category_percentages = {}
        for k, v in category_breakdown.items():
            if total_cost_float > 0:
                pct = round((v / total_cost_float) * 100.0, 2)
            else:
                pct = 0.0
            category_percentages[k] = max(0.0, pct)

        return {
            'trip_id': str(trip.id),
            'trip_title': trip.title,
            'start_date': str(trip.start_date) if trip.start_date else None,
            'end_date': str(trip.end_date) if trip.end_date else None,
            'trip_duration_days': duration_days,
            'target_budget': target_budget_float,
            'total_cost': total_cost_float,
            'remaining_budget': remaining_budget,
            'budget_utilization': budget_utilization,
            'average_cost_per_day': average_cost_per_day,
            'status': status,
            'is_over_budget': is_over_budget,
            'over_budget_amount': over_budget_amount,
            'category_breakdown': category_breakdown,
            'category_percentages': category_percentages,
            'expenses_count': expenses.count(),
        }
