from django.db import models


class GalleryImage(models.Model):
    CATEGORY_CHOICES = [
        ('food', 'Food'),
        ('interior', 'Interior'),
        ('events', 'Events'),
        ('staff', 'Staff'),
    ]
    title = models.CharField(max_length=200)
    image = models.ImageField(upload_to='gallery/')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='food')
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title
