from django.urls import path
from .views import (
    TripStopListCreateView,
    AddActivityToStopView,
    ItineraryItemDetailView,
    TripItineraryView,
)

urlpatterns = [
    path('items/<int:pk>/', ItineraryItemDetailView.as_view(), name='itinerary-item-detail'),
    path('trips/<uuid:trip_id>/', TripItineraryView.as_view(), name='itinerary-trip-view'),
    path('trips/<uuid:trip_id>/stops/', TripStopListCreateView.as_view(), name='itinerary-trip-stops'),
    path('trips/<uuid:trip_id>/stops/<int:stop_id>/activities/', AddActivityToStopView.as_view(), name='itinerary-stop-activities'),
]
