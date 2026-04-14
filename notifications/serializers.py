from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'notification_type', 'title', 'message', 'is_read', 'order', 'target_role', 'target_user', 'created_at']
        read_only_fields = ['id', 'notification_type', 'title', 'message', 'order', 'target_role', 'target_user', 'created_at']
