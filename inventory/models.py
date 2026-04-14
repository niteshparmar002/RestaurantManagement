from django.db import models


class InventoryItem(models.Model):
    name = models.CharField(max_length=200, unique=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    unit = models.CharField(max_length=20, help_text='e.g., kg, liters, pieces')
    low_stock_threshold = models.DecimalField(max_digits=10, decimal_places=2, default=10)
    cost_per_unit = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    supplier = models.CharField(max_length=200, blank=True)
    last_restocked = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} - {self.quantity} {self.unit}"

    @property
    def is_low_stock(self):
        return self.quantity <= self.low_stock_threshold
