from rest_framework import serializers
from .models import Review, FeedbackQuestion, FeedbackResponse


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user', 'user_name', 'rating', 'comment', 'is_approved', 'created_at']
        read_only_fields = ['user', 'is_approved']


class FeedbackQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = FeedbackQuestion
        fields = ['id', 'question', 'is_active', 'order']


class FeedbackAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField()
    answer = serializers.ChoiceField(choices=['satisfactory', 'unsatisfactory'])


class SubmitFeedbackSerializer(serializers.Serializer):
    order_id = serializers.IntegerField(required=False, allow_null=True)
    answers = FeedbackAnswerSerializer(many=True)


class FeedbackResponseSerializer(serializers.ModelSerializer):
    question_text = serializers.CharField(source='question.question', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = FeedbackResponse
        fields = ['id', 'user', 'user_name', 'order', 'question', 'question_text', 'answer', 'created_at']
