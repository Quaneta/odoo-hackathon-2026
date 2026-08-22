from django.urls import path
from .views import DestinationListView, DestinationDetailView, FeaturedDestinationsView

urlpatterns = [
    path('', DestinationListView.as_view(), name='destination-list'),
    path('<int:pk>/', DestinationDetailView.as_view(), name='destination-detail'),
    path('featured/', FeaturedDestinationsView.as_view(), name='destination-featured'),
    path('<int:pk>/', DestinationDetailView.as_view(), name='destination-detail'),
]
