from django.db.models import Q
from rest_framework import generics, status
from rest_framework.response import Response

from .models import Activity, ActivityCategory
from .serializers import ActivitySerializer


class ActivityListAPIView(generics.ListAPIView):
    """
    GET /api/activities/
    List activities with support for search, destination, category, cost, duration filters, and ordering.
    Uses select_related('destination') for optimal database performance.
    """
    serializer_class = ActivitySerializer

    def get_queryset(self):
        queryset = Activity.objects.select_related('destination').all()
        params = self.request.query_params

        # 1. Search filter (activity name or description)
        search = params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        # 2. Destination filter (by ID or city name)
        dest_param = params.get('destination', '').strip()
        if dest_param:
            if dest_param.isdigit():
                queryset = queryset.filter(destination_id=int(dest_param))
            else:
                queryset = queryset.filter(destination__name__iexact=dest_param)

        # 3. Category filter
        category = params.get('category', '').strip().upper()
        if category:
            # Match against choice values or labels
            valid_categories = dict(ActivityCategory.choices)
            matched_key = None
            for key, label in valid_categories.items():
                if category in (key.upper(), label.upper()):
                    matched_key = key
                    break
            if matched_key:
                queryset = queryset.filter(category=matched_key)
            else:
                queryset = queryset.filter(category__iexact=category)

        # 4. Cost filter (keyword: free, budget, moderate, premium OR max_cost numeric)
        cost_param = params.get('cost', '').strip().lower()
        max_cost = params.get('max_cost')
        if cost_param:
            if cost_param == 'free':
                queryset = queryset.filter(estimated_cost=0)
            elif cost_param == 'budget':
                queryset = queryset.filter(estimated_cost__gt=0, estimated_cost__lte=25.00)
            elif cost_param == 'moderate':
                queryset = queryset.filter(estimated_cost__gt=25.00, estimated_cost__lte=100.00)
            elif cost_param == 'premium':
                queryset = queryset.filter(estimated_cost__gt=100.00)
        elif max_cost:
            try:
                queryset = queryset.filter(estimated_cost__lte=float(max_cost))
            except ValueError:
                pass

        # 5. Duration filter (keyword: short, medium, long OR max_duration numeric)
        duration_param = params.get('duration', '').strip().lower()
        max_duration = params.get('max_duration')
        if duration_param:
            if duration_param == 'short':
                queryset = queryset.filter(estimated_duration_minutes__lte=60)
            elif duration_param == 'medium':
                queryset = queryset.filter(estimated_duration_minutes__gt=60, estimated_duration_minutes__lte=180)
            elif duration_param == 'long':
                queryset = queryset.filter(estimated_duration_minutes__gt=180)
        elif max_duration:
            try:
                queryset = queryset.filter(estimated_duration_minutes__lte=int(max_duration))
            except ValueError:
                pass

        # 6. Ordering
        ordering = params.get('ordering', '').strip()
        valid_orderings = [
            'name', '-name',
            'rating', '-rating',
            'estimated_cost', '-estimated_cost',
            'estimated_duration_minutes', '-estimated_duration_minutes',
            'created_at', '-created_at'
        ]
        if ordering in valid_orderings:
            queryset = queryset.order_by(ordering)

        return queryset


class ActivityDetailAPIView(generics.RetrieveAPIView):
    """
    GET /api/activities/<int:pk>/
    Retrieve activity detail by ID.
    Returns 404 Not Found if activity does not exist.
    """
    queryset = Activity.objects.select_related('destination').all()
    serializer_class = ActivitySerializer
