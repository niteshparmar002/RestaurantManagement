from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(generics.ListAPIView):
    """List notifications for the current user based on their role or direct targeting."""
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        user = self.request.user
        from django.db.models import Q
        return Notification.objects.filter(
            Q(target_user=user) | Q(target_role=user.role)
        )


class MarkNotificationReadView(APIView):
    """Mark a single notification as read."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        from django.db.models import Q
        notification = Notification.objects.filter(
            Q(target_user=request.user) | Q(target_role=request.user.role),
            id=pk
        ).first()
        if not notification:
            return Response({"error": "Not found"}, status=404)
        notification.is_read = True
        notification.save()
        return Response(NotificationSerializer(notification).data)


class MarkAllReadView(APIView):
    """Mark all notifications as read for the current user."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        from django.db.models import Q
        Notification.objects.filter(
            Q(target_user=request.user) | Q(target_role=request.user.role),
            is_read=False
        ).update(is_read=True)
        return Response({"message": "All notifications marked as read"})


class UnreadCountView(APIView):
    """Get count of unread notifications."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from django.db.models import Q
        count = Notification.objects.filter(
            Q(target_user=request.user) | Q(target_role=request.user.role),
            is_read=False
        ).count()
        return Response({"unread_count": count})
