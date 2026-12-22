from django.db import models


class ChatThread(models.Model):
    visitor_name = models.CharField(max_length=120)
    visitor_contact = models.CharField(max_length=120, blank=True)
    session_token = models.CharField(max_length=64, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)


class ChatMessage(models.Model):
    SENDER_CHOICES = [("visitor", "Visitor"), ("admin", "Admin")]
    thread = models.ForeignKey(ChatThread, related_name="messages", on_delete=models.CASCADE)
    sender = models.CharField(max_length=10, choices=SENDER_CHOICES)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
