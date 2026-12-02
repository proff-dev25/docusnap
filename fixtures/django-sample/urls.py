from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health),
    path('api/users/', views.user_list),
    path('api/users/<int:pk>/', views.user_detail),
    path('api/orders/<slug:code>/', views.order_by_code),
]
