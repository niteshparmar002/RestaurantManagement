from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class Review(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField()
    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} - {self.rating} stars"


class FeedbackQuestion(models.Model):
    question = models.CharField(max_length=300)
    is_active = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0, help_text='Display order')

    class Meta:
        ordering = ['order']

    def __str__(self):
        return self.question


class FeedbackResponse(models.Model):
    ANSWER_CHOICES = [
        ('satisfactory', 'Satisfactory'),
        ('unsatisfactory', 'Unsatisfactory'),
    ]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='feedback_responses')
    order = models.ForeignKey('orders.Order', on_delete=models.CASCADE, related_name='feedback_responses', null=True, blank=True)
    question = models.ForeignKey(FeedbackQuestion, on_delete=models.CASCADE, related_name='responses')
    answer = models.CharField(max_length=15, choices=ANSWER_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ('user', 'order', 'question')

    def __str__(self):
        return f"{self.user.username} - {self.question.question}: {self.answer}"
