from rest_framework import viewsets
from accounts.permissions import IsStaffUser
from .models import InventoryItem
from .serializers import InventoryItemSerializer


class InventoryViewSet(viewsets.ModelViewSet):
    queryset = InventoryItem.objects.all()
    serializer_class = InventoryItemSerializer
    permission_classes = [IsStaffUser]
    filterset_fields = ['supplier']
    search_fields = ['name', 'supplier']
