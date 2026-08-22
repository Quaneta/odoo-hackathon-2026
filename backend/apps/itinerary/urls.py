from django.urls import path
from .views import ItineraryItemDetailView

urlpatterns = [
    path('items/<int:pk>/', ItineraryItemDetailView.as_view(), name='itinerary-item-detail'),
]
