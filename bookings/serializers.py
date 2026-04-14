from rest_framework import serializers
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Table, Booking, HelpRequest


class TableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Table
        fields = '__all__'


class BookingSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    table_number = serializers.IntegerField(source='table.number', read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'user', 'user_name', 'table', 'table_number',
            'date', 'time', 'duration', 'guests', 'status',
            'special_requests', 'created_at'
        ]
        read_only_fields = ['user']


class CreateBookingSerializer(serializers.Serializer):
    date = serializers.DateField()
    time = serializers.TimeField()
    guests = serializers.IntegerField(min_value=1)
    duration = serializers.IntegerField(min_value=1, max_value=5, default=2)
    special_requests = serializers.CharField(required=False, allow_blank=True)

    def validate_date(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError("Cannot book in the past.")
        return value

    def validate(self, attrs):
        date = attrs['date']
        time = attrs['time']
        guests = attrs['guests']
        duration = attrs.get('duration', 2)

        booking_start = datetime.combine(date, time)
        booking_end = booking_start + timedelta(hours=duration)

        available_tables = Table.objects.filter(
            capacity__gte=guests, is_available=True
        ).order_by('capacity')

        for table in available_tables:
            conflicts = Booking.objects.filter(
                table=table, date=date,
                status__in=['pending', 'confirmed']
            ).exclude(pk=self.instance.pk if self.instance else None)

            has_conflict = False
            for existing in conflicts:
                existing_start = datetime.combine(existing.date, existing.time)
                existing_end = existing_start + timedelta(hours=existing.duration)
                if booking_start < existing_end and booking_end > existing_start:
                    has_conflict = True
                    break

            if not has_conflict:
                attrs['table'] = table
                return attrs

        raise serializers.ValidationError("No available tables for the requested time and party size.")


class HelpRequestSerializer(serializers.ModelSerializer):
    table_number = serializers.IntegerField(source='table.number', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = HelpRequest
        fields = ['id', 'user', 'user_name', 'table', 'table_number', 'help_type', 'status', 'created_at']
        read_only_fields = ['user']


class CreateHelpRequestSerializer(serializers.Serializer):
    table = serializers.IntegerField()
    help_type = serializers.ChoiceField(choices=['manage_order', 'general_help'])
