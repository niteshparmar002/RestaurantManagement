from django.urls import path
from .views import (
    TableListView, BookingCreateView, BookingListView, BookingDetailView,
    AvailabilityView, HelpRequestCreateView, HelpRequestListView, HelpRequestUpdateView
)

urlpatterns = [
    path('tables/', TableListView.as_view(), name='table-list'),
    path('', BookingListView.as_view(), name='booking-list'),
    path('create/', BookingCreateView.as_view(), name='booking-create'),
    path('<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('availability/', AvailabilityView.as_view(), name='booking-availability'),
    path('help/', HelpRequestCreateView.as_view(), name='help-request-create'),
    path('help/list/', HelpRequestListView.as_view(), name='help-request-list'),
    path('help/<int:pk>/', HelpRequestUpdateView.as_view(), name='help-request-update'),
]
