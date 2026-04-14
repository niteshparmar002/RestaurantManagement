from django.urls import path
from .views import CouponListCreateView, CouponDetailView, ValidateCouponView

urlpatterns = [
    path('', CouponListCreateView.as_view(), name='coupon-list'),
    path('<int:pk>/', CouponDetailView.as_view(), name='coupon-detail'),
    path('validate/', ValidateCouponView.as_view(), name='coupon-validate'),
]
