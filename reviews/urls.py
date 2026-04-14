from django.urls import path
from .views import (
    ReviewListCreateView, ReviewDetailView,
    FeedbackQuestionListView, FeedbackQuestionDetailView,
    SubmitFeedbackView, FeedbackResponseListView
)

urlpatterns = [
    path('', ReviewListCreateView.as_view(), name='review-list'),
    path('<int:pk>/', ReviewDetailView.as_view(), name='review-detail'),
    path('feedback/questions/', FeedbackQuestionListView.as_view(), name='feedback-question-list'),
    path('feedback/questions/<int:pk>/', FeedbackQuestionDetailView.as_view(), name='feedback-question-detail'),
    path('feedback/submit/', SubmitFeedbackView.as_view(), name='submit-feedback'),
    path('feedback/responses/', FeedbackResponseListView.as_view(), name='feedback-response-list'),
]
