from django.urls import path
from .views import DestinationListView, FeaturedDestinationsView

urlpatterns = [
    path('', DestinationListView.as_view(), name='destination-list'),
    path('featured/', FeaturedDestinationsView.as_view(), name='destination-featured'),
]
