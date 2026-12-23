import hashlib
import secrets
from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone


class OrganizationProfile(models.Model):
    name = models.CharField(max_length=200, default="Tharu Homestay Bhada Gau")
    tagline = models.CharField(max_length=255, blank=True)
    about = models.TextField()
    address = models.CharField(max_length=255, default="Ward 16, Bhada, Dhangadhi, Kailali")
    latitude = models.DecimalField(max_digits=9, decimal_places=6, default=28.704510)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, default=80.736820)
    phone = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)
    hero_image = models.ImageField(upload_to="org/", blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True)


class OrganizationMember(models.Model):
    name = models.CharField(max_length=120)
    role = models.CharField(max_length=120)
    bio = models.TextField(blank=True)
    photo = models.ImageField(upload_to="members/", blank=True, null=True)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "name"]


class NoticeProgram(models.Model):
    title = models.CharField(max_length=200)
    summary = models.TextField()
    event_date = models.DateField(blank=True, null=True)
    is_pinned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_pinned", "-created_at"]


class HomestayCottage(models.Model):
    house_number = models.CharField(max_length=30, help_text="e.g., Cottage #04")
    host_name = models.CharField(max_length=120)
    capacity_guests = models.PositiveIntegerField(default=4)
    rooms_count = models.PositiveIntegerField(default=2)
    nightly_rate_npr = models.PositiveIntegerField(default=1500, help_text="Per person / package rate in NPR")
    amenities = models.CharField(
        max_length=255,
        default="Traditional mud-plastered room, organic Tharu meals, courtyard access",
    )
    description = models.TextField(blank=True)
    photo = models.ImageField(upload_to="homestays/", blank=True, null=True)
    is_available = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "house_number"]

    def __str__(self):
        return f"{self.house_number} - {self.host_name}"


class GalleryPhoto(models.Model):
    CATEGORY_CHOICES = [
        ("dance", "Traditional Dance"),
        ("festival", "Festival & Ritual"),
        ("cuisine", "Tharu Cuisine"),
        ("village", "Village & Cottages"),
        ("craft", "Instruments & Attire"),
    ]

    title = models.CharField(max_length=140)
    year = models.PositiveIntegerField(default=2026, db_index=True, help_text="e.g. 2026 or 2083")
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="dance")
    caption = models.TextField(blank=True)
    image = models.ImageField(upload_to="gallery/")
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-year", "display_order", "-created_at"]

    def __str__(self):
        return f"[{self.year}] {self.title}"


class AdminPasswordResetOTP(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="admin_reset_otps",
    )
    code_hash = models.CharField(max_length=64)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @staticmethod
    def hash_code(user_id: int, code: str) -> str:
        raw = f"{user_id}:{code}:{settings.SECRET_KEY}".encode("utf-8")
        return hashlib.sha256(raw).hexdigest()

    @classmethod
    def issue_for_user(cls, user, ttl_minutes: int = 10):
        cls.objects.filter(user=user, used_at__isnull=True).update(used_at=timezone.now())
        code = f"{secrets.randbelow(1_000_000):06d}"
        record = cls.objects.create(
            user=user,
            code_hash=cls.hash_code(user.id, code),
            expires_at=timezone.now() + timedelta(minutes=ttl_minutes),
        )
        return record, code

    def is_valid(self, code: str) -> bool:
        if self.used_at is not None or timezone.now() > self.expires_at:
            return False
        if self.attempts >= 5:
            return False
        return secrets.compare_digest(self.code_hash, self.hash_code(self.user_id, code))
