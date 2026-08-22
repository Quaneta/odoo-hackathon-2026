from django.urls import path
from .views import TripListCreateView, TripDetailView, TripSummaryView

urlpatterns = [
    path('', TripListCreateView.as_view(), name='trip-list-create'),
    path('summary/', TripSummaryView.as_view(), name='trip-summary'),
    path('<uuid:pk>/', TripDetailView.as_view(), name='trip-detail'),
]
