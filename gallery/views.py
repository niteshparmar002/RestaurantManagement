from rest_framework import viewsets, permissions
from accounts.permissions import IsAdminUser
from .models import GalleryImage
from .serializers import GalleryImageSerializer


class GalleryViewSet(viewsets.ModelViewSet):
    queryset = GalleryImage.objects.filter(is_active=True)
    serializer_class = GalleryImageSerializer
    filterset_fields = ['category']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsAdminUser()]
        return [permissions.AllowAny()]
