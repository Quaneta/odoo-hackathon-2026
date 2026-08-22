from datetime import date
from django.db.models import Sum, Q
from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Trip, TripStatus
from .serializers import TripSerializer


class TripListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TripSerializer

    def get_queryset(self):
        queryset = Trip.objects.filter(user=self.request.user).order_by('-start_date', '-created_at')
        
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )

        status_param = self.request.query_params.get('status')
        if status_param and status_param.upper() != 'ALL':
            queryset = queryset.filter(status__iexact=status_param)

        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TripDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = TripSerializer

    def get_queryset(self):
        return Trip.objects.filter(user=self.request.user)


class TripSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_trips = Trip.objects.filter(user=request.user)
        total_trips = user_trips.count()
        
        today = date.today()
        upcoming_trips = user_trips.filter(start_date__gte=today, status=TripStatus.PLANNED).count()
        active_trips = user_trips.filter(status=TripStatus.ACTIVE).count()
        completed_trips = user_trips.filter(status=TripStatus.COMPLETED).count()

        total_budget = user_trips.aggregate(total=Sum('target_budget'))['total'] or 0.00
        
        return Response({
            'total_trips': total_trips,
            'upcoming_trips': upcoming_trips,
            'active_trips': active_trips,
            'completed_trips': completed_trips,
            'total_budget': float(total_budget),
        }, status=status.HTTP_200_OK)
