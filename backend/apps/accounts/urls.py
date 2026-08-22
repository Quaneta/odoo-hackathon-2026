from django.urls import path
from .views import SignupView, LoginView, MeView

urlpatterns = [
    path('signup/', SignupView.as_view(), name='auth-signup'),
    path('signup', SignupView.as_view()),
    path('register/', SignupView.as_view(), name='auth-register'),
    path('register', SignupView.as_view()),
    path('login/', LoginView.as_view(), name='auth-login'),
    path('login', LoginView.as_view()),
    path('me/', MeView.as_view(), name='auth-me'),
    path('me', MeView.as_view()),
]
