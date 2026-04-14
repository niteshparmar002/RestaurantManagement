from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from accounts.permissions import IsAdminUser, IsHallManager
from .models import Table, Booking, HelpRequest
from .serializers import TableSerializer, BookingSerializer, CreateBookingSerializer, HelpRequestSerializer, CreateHelpRequestSerializer


class TableListView(generics.ListCreateAPIView):
    queryset = Table.objects.all()
    serializer_class = TableSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [permissions.AllowAny()]


class BookingCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CreateBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        booking = Booking.objects.create(
            user=request.user,
            table=data['table'],
            date=data['date'],
            time=data['time'],
            duration=data.get('duration', 2),
            guests=data['guests'],
            special_requests=data.get('special_requests', ''),
        )
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class BookingListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_admin_user or user.is_hall_manager:
            qs = Booking.objects.select_related('user', 'table').all()
            status_filter = self.request.query_params.get('status')
            if status_filter:
                qs = qs.filter(status=status_filter)
            date_filter = self.request.query_params.get('date')
            if date_filter:
                qs = qs.filter(date=date_filter)
            return qs
        return Booking.objects.filter(user=user)


class BookingDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_admin_user or user.is_hall_manager:
            return Booking.objects.all()
        return Booking.objects.filter(user=user)

    def update(self, request, *args, **kwargs):
        booking = self.get_object()
        user = request.user
        new_status = request.data.get('status')

        # Customers can only edit pending bookings
        if not (user.is_admin_user or user.is_hall_manager):
            if booking.status != 'pending' and not new_status:
                return Response({"error": "Only pending bookings can be edited"}, status=status.HTTP_400_BAD_REQUEST)

        if new_status:
            user = request.user
            # Manager/admin can confirm, reject(cancel), or complete
            if user.is_admin_user or user.is_hall_manager:
                if new_status not in ('confirmed', 'cancelled', 'completed'):
                    return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)
            else:
                # Customer can only cancel pending bookings
                if new_status != 'cancelled':
                    return Response({"error": "You can only cancel bookings"}, status=status.HTTP_403_FORBIDDEN)
                if booking.status == 'cancelled':
                    return Response({"error": "Booking is already cancelled"}, status=status.HTTP_400_BAD_REQUEST)
                if booking.status == 'confirmed':
                    return Response({"error": "Confirmed bookings cannot be cancelled. Please contact the manager."}, status=status.HTTP_400_BAD_REQUEST)

            # Notify on status change
            from notifications.models import Notification
            if new_status == 'confirmed' and booking.status == 'pending':
                Notification.objects.create(
                    notification_type='general',
                    title='Booking Confirmed',
                    message=f'Your booking #{booking.id} on {booking.date} at {booking.time} (Table {booking.table.number}) has been confirmed.',
                    target_user=booking.user,
                )
            elif new_status == 'cancelled':
                if user.is_admin_user or user.is_hall_manager:
                    Notification.objects.create(
                        notification_type='general',
                        title='Booking Rejected',
                        message=f'Your booking #{booking.id} on {booking.date} at {booking.time} has been rejected by the manager.',
                        target_user=booking.user,
                    )
                else:
                    Notification.objects.create(
                        notification_type='general',
                        title='Booking Cancellation',
                        message=f'Booking #{booking.id} by {booking.user.first_name or booking.user.username} on {booking.date} at {booking.time} (Table {booking.table.number}) has been cancelled by customer.',
                        target_role='hall_manager',
                    )

        return super().update(request, *args, **kwargs)


class AvailabilityView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        date = request.query_params.get('date')
        guests = request.query_params.get('guests', 2)
        if not date:
            return Response({"error": "Date is required"}, status=status.HTTP_400_BAD_REQUEST)

        tables = Table.objects.filter(capacity__gte=int(guests), is_available=True)
        booked_tables = Booking.objects.filter(
            date=date, status__in=['pending', 'confirmed']
        ).values_list('table_id', flat=True)

        available = tables.exclude(id__in=booked_tables)
        return Response({
            "date": date,
            "guests": guests,
            "available_tables": TableSerializer(available, many=True).data
        })


class HelpRequestCreateView(APIView):
    """Customer requests help - notifies hall manager with table number."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CreateHelpRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        # Accept either table ID or table number
        table = Table.objects.filter(id=data['table']).first()
        if not table:
            table = Table.objects.filter(number=data['table']).first()
        if not table:
            return Response({"error": "Table not found"}, status=status.HTTP_400_BAD_REQUEST)
        help_request = HelpRequest.objects.create(
            user=request.user,
            table=table,
            help_type=data['help_type'],
        )

        # Notify hall manager
        from notifications.models import Notification
        help_label = "manage order" if data['help_type'] == 'manage_order' else "general help"
        Notification.objects.create(
            notification_type='help_request',
            title=f'Help Request - Table {table.number}',
            message=f"Table {table.number} is requesting a waiter to {help_label}.",
            target_role='hall_manager',
        )

        return Response(HelpRequestSerializer(help_request).data, status=status.HTTP_201_CREATED)


class HelpRequestListView(generics.ListAPIView):
    """Hall manager sees all pending help requests."""
    permission_classes = [IsHallManager]
    serializer_class = HelpRequestSerializer

    def get_queryset(self):
        qs = HelpRequest.objects.select_related('user', 'table').all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class HelpRequestUpdateView(APIView):
    """Hall manager acknowledges/resolves a help request."""
    permission_classes = [IsHallManager]

    def patch(self, request, pk):
        help_request = get_object_or_404(HelpRequest, id=pk)
        new_status = request.data.get('status')
        if new_status not in ('acknowledged', 'resolved'):
            return Response({"error": "Status must be 'acknowledged' or 'resolved'"}, status=status.HTTP_400_BAD_REQUEST)
        help_request.status = new_status
        help_request.save()
        return Response(HelpRequestSerializer(help_request).data)
