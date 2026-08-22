from django.urls import path
from .views import TripListCreateView, TripDetailView, TripSummaryView
from apps.itinerary.views import (
    TripStopListCreateView,
    TripStopDetailView,
    ReorderTripStopsView,
    AddActivityToStopView,
    TripItineraryView,
)

from apps.budget.views import (
    TripBudgetSummaryView,
    TripExpenseListCreateView,
)
from apps.sharing.views import TripShareView

urlpatterns = [
    path('', TripListCreateView.as_view(), name='trip-list-create'),
    path('summary/', TripSummaryView.as_view(), name='trip-summary'),
    path('<uuid:pk>/', TripDetailView.as_view(), name='trip-detail'),
    path('<uuid:trip_id>/stops/', TripStopListCreateView.as_view(), name='trip-stops-list-create'),
    path('<uuid:trip_id>/stops/<int:stop_id>/', TripStopDetailView.as_view(), name='trip-stop-detail'),
    path('<uuid:trip_id>/stops/reorder/', ReorderTripStopsView.as_view(), name='trip-stops-reorder'),
    path('<uuid:trip_id>/stops/<int:stop_id>/activities/', AddActivityToStopView.as_view(), name='trip-stop-activities'),
    path('<uuid:trip_id>/itinerary/', TripItineraryView.as_view(), name='trip-itinerary'),
    path('<uuid:trip_id>/itinerary/items/', AddActivityToStopView.as_view(), name='trip-itinerary-items'),
    path('<uuid:trip_id>/budget/', TripBudgetSummaryView.as_view(), name='trip-budget-summary'),
    path('<uuid:trip_id>/expenses/', TripExpenseListCreateView.as_view(), name='trip-expenses-list-create'),
    path('<uuid:trip_id>/share/', TripShareView.as_view(), name='trip-share'),
    path('<uuid:trip_id>/share', TripShareView.as_view(), name='trip-share-no-slash'),
]
