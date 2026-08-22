from django.urls import path
from .views import ActivityListAPIView, ActivityDetailAPIView

urlpatterns = [
    path('', ActivityListAPIView.as_view(), name='activity-list'),
    path('<int:pk>/', ActivityDetailAPIView.as_view(), name='activity-detail'),
]
