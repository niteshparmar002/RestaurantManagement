from django.contrib import admin
from .models import Category, MenuItem


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['name']


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'price', 'is_available', 'is_featured', 'is_vegetarian']
    list_filter = ['category', 'is_available', 'is_featured', 'is_vegetarian']
    search_fields = ['name', 'description']
    list_editable = ['is_available', 'is_featured', 'price']
