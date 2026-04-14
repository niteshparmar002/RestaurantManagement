from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsAdminUser
from .models import Review, FeedbackQuestion, FeedbackResponse
from .serializers import (
    ReviewSerializer, FeedbackQuestionSerializer,
    SubmitFeedbackSerializer, FeedbackResponseSerializer
)


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.is_admin_user:
            return Review.objects.all()
        return Review.objects.filter(is_approved=True)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [IsAdminUser()]
        return [permissions.AllowAny()]


class FeedbackQuestionListView(generics.ListCreateAPIView):
    """List active feedback questions (public) or create new ones (admin)."""
    serializer_class = FeedbackQuestionSerializer

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.is_admin_user:
            return FeedbackQuestion.objects.all()
        return FeedbackQuestion.objects.filter(is_active=True)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdminUser()]
        return [permissions.AllowAny()]


class FeedbackQuestionDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Admin can edit/delete feedback questions."""
    queryset = FeedbackQuestion.objects.all()
    serializer_class = FeedbackQuestionSerializer
    permission_classes = [IsAdminUser]


class SubmitFeedbackView(APIView):
    """Customer submits MCQ feedback for an order."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = SubmitFeedbackSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        order_id = data.get('order_id')
        order = None
        if order_id:
            from orders.models import Order
            order = Order.objects.filter(id=order_id, user=request.user).first()

        responses = []
        for answer_data in data['answers']:
            question = FeedbackQuestion.objects.filter(id=answer_data['question_id'], is_active=True).first()
            if not question:
                continue
            response, created = FeedbackResponse.objects.update_or_create(
                user=request.user,
                order=order,
                question=question,
                defaults={'answer': answer_data['answer']}
            )
            responses.append(response)

        return Response({
            "message": "Feedback submitted successfully",
            "responses": FeedbackResponseSerializer(responses, many=True).data
        }, status=status.HTTP_201_CREATED)


class FeedbackResponseListView(generics.ListAPIView):
    """Admin can view all feedback responses."""
    permission_classes = [IsAdminUser]
    serializer_class = FeedbackResponseSerializer

    def get_queryset(self):
        qs = FeedbackResponse.objects.select_related('user', 'question', 'order').all()
        order_id = self.request.query_params.get('order')
        if order_id:
            qs = qs.filter(order_id=order_id)
        return qs
