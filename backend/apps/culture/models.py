from django.db import models


class CultureShowcase(models.Model):
    CATEGORY_CHOICES = [
        ("dance", "Traditional Dance"),
        ("festival", "Festival & Ritual"),
        ("cuisine", "Tharu Cuisine"),
        ("craft", "Art & Architecture"),
    ]
    title = models.CharField(max_length=160)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="dance")
    season_or_occasion = models.CharField(max_length=120, blank=True)
    description = models.TextField()
    image = models.ImageField(upload_to="culture/", blank=True, null=True)
    featured = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-featured", "title"]
