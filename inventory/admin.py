from django.contrib import admin
from .models import InventoryItem


@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    list_display = ['name', 'quantity', 'unit', 'is_low_stock', 'cost_per_unit', 'supplier', 'last_restocked']
    list_filter = ['supplier']
    search_fields = ['name', 'supplier']

    def is_low_stock(self, obj):
        return obj.is_low_stock
    is_low_stock.boolean = True
