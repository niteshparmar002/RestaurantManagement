from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('staff', 'Staff'),
        ('customer', 'Customer'),
        ('head_chef', 'Head Chef'),
        ('chef', 'Chef'),
        ('hall_manager', 'Hall Manager'),
    ]
    role = models.CharField(max_length=15, choices=ROLE_CHOICES, default='customer')
    phone = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    specialty = models.CharField(max_length=100, blank=True, help_text='Chef specialty e.g., Grills, Desserts')

    def __str__(self):
        return self.username

    @property
    def is_admin_user(self):
        return self.role == 'admin' or self.is_superuser

    @property
    def is_staff_user(self):
        return self.role in ('admin', 'staff', 'head_chef', 'chef', 'hall_manager') or self.is_superuser

    @property
    def is_head_chef(self):
        return self.role == 'head_chef' or self.is_admin_user

    @property
    def is_chef(self):
        return self.role in ('chef', 'head_chef')

    @property
    def is_hall_manager(self):
        return self.role == 'hall_manager' or self.is_admin_user
