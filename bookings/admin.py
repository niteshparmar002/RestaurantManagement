from django.contrib import admin
from .models import Table, Booking, HelpRequest


@admin.register(Table)
class TableAdmin(admin.ModelAdmin):
    list_display = ['number', 'capacity', 'location', 'is_available']
    list_filter = ['is_available', 'location']
    list_editable = ['is_available']


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'table', 'date', 'time', 'guests', 'status']
    list_filter = ['status', 'date']
    search_fields = ['user__username']
    list_editable = ['status']


@admin.register(HelpRequest)
class HelpRequestAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'table', 'help_type', 'status', 'created_at']
    list_filter = ['help_type', 'status']
    list_editable = ['status']
