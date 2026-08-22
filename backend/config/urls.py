from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def health_check(request):
    return JsonResponse({'status': 'ok', 'message': 'GlobeTrotter API is running'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health-check'),
    path('api/auth/', include('apps.accounts.urls')),
    path('api/trips/', include('apps.trips.urls')),
    path('api/destinations/', include('apps.destinations.urls')),
    path('api/activities/', include('apps.activities.urls')),
    path('api/itinerary/', include('apps.itinerary.urls')),
    path('api/budget/', include('apps.budget.urls')),
    path('api/sharing/', include('apps.sharing.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
]
