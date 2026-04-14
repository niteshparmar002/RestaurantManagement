from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, UserSerializer, UserProfileUpdateSerializer, StaffSerializer
from .permissions import IsAdminUser, IsHeadChef

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "message": "Registration successful",
            "user": UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)


class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return UserProfileUpdateSerializer
        return UserSerializer


class CustomerListView(generics.ListAPIView):
    """List all customers - admin only, for filter dropdowns."""
    permission_classes = [IsAdminUser]
    serializer_class = UserSerializer

    def get_queryset(self):
        return User.objects.filter(role='customer').order_by('first_name', 'username')


class StaffListCreateView(generics.ListCreateAPIView):
    """Admin can list and create staff members. Head chef can list (read-only)."""
    serializer_class = StaffSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        # GET: allow admin or head chef
        return [(IsAdminUser | IsHeadChef)()]

    def get_queryset(self):
        qs = User.objects.exclude(role='customer').order_by('role', 'first_name')
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        return qs


class StaffDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Admin can view, update and delete staff members."""
    permission_classes = [IsAdminUser]
    serializer_class = StaffSerializer

    def get_queryset(self):
        return User.objects.exclude(role='customer')
