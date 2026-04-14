from django.db import models
from django.conf import settings


class Table(models.Model):
    number = models.PositiveIntegerField(unique=True)
    capacity = models.PositiveIntegerField()
    is_available = models.BooleanField(default=True)
    location = models.CharField(max_length=50, blank=True, help_text='e.g., Indoor, Outdoor, Terrace')

    class Meta:
        ordering = ['number']

    def __str__(self):
        return f"Table {self.number} (Seats {self.capacity})"


class Booking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    ]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bookings')
    table = models.ForeignKey(Table, on_delete=models.CASCADE, related_name='bookings')
    date = models.DateField()
    time = models.TimeField()
    duration = models.PositiveIntegerField(default=2, help_text='Duration in hours')
    guests = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    special_requests = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date', '-time']

    def __str__(self):
        return f"Booking #{self.id} - {self.user.username} on {self.date}"


class HelpRequest(models.Model):
    HELP_TYPE_CHOICES = [
        ('manage_order', 'Call a waiter to manage order'),
        ('general_help', 'Call a waiter for help'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('acknowledged', 'Acknowledged'),
        ('resolved', 'Resolved'),
    ]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='help_requests')
    table = models.ForeignKey(Table, on_delete=models.CASCADE, related_name='help_requests')
    help_type = models.CharField(max_length=20, choices=HELP_TYPE_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Help #{self.id} - Table {self.table.number} ({self.help_type})"
