from django.urls import path
from .views import (
    TripStopListCreateView,
    TripStopDetailView,
    ReorderTripStopsView,
    AddActivityToStopView,
    ItineraryItemDetailView,
    ReorderItineraryItemsView,
    TripItineraryView,
)

urlpatterns = [
    path('items/<int:pk>/', ItineraryItemDetailView.as_view(), name='itinerary-item-detail'),
    path('items/reorder/', ReorderItineraryItemsView.as_view(), name='itinerary-items-reorder'),
    path('trips/<uuid:trip_id>/', TripItineraryView.as_view(), name='itinerary-trip-view'),
    path('trips/<uuid:trip_id>/stops/', TripStopListCreateView.as_view(), name='itinerary-trip-stops'),
    path('trips/<uuid:trip_id>/stops/<int:stop_id>/', TripStopDetailView.as_view(), name='itinerary-trip-stop-detail'),
    path('trips/<uuid:trip_id>/stops/reorder/', ReorderTripStopsView.as_view(), name='itinerary-trip-stops-reorder'),
    path('trips/<uuid:trip_id>/stops/<int:stop_id>/activities/', AddActivityToStopView.as_view(), name='itinerary-stop-activities'),
    path('trips/<uuid:trip_id>/items/', AddActivityToStopView.as_view(), name='itinerary-items-create'),
]
