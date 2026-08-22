from django.urls import path
from .views import (
    TripBudgetSummaryView,
    TripTargetBudgetUpdateView,
    TripExpenseListCreateView,
    ExpenseDetailView,
)

urlpatterns = [
    path('trips/<uuid:trip_id>/', TripBudgetSummaryView.as_view(), name='budget-trip-summary'),
    path('trips/<uuid:trip_id>/target/', TripTargetBudgetUpdateView.as_view(), name='budget-trip-target'),
    path('trips/<uuid:trip_id>/expenses/', TripExpenseListCreateView.as_view(), name='budget-trip-expenses'),
    path('expenses/<uuid:pk>/', ExpenseDetailView.as_view(), name='budget-expense-detail'),
]
