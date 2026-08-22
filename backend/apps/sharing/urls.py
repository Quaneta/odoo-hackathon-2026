from django.urls import path
from .views import (
    TripShareView,
    PublicTripItineraryView,
    CopySharedTripView,
)

urlpatterns = [
    path('trips/<str:share_token>/', PublicTripItineraryView.as_view(), name='public-trip-detail'),
    path('trips/<str:share_token>/copy/', CopySharedTripView.as_view(), name='public-trip-copy'),
]
