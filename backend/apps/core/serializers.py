from rest_framework import serializers
from apps.chat.models import ChatMessage, ChatThread
from apps.culture.models import CultureShowcase
from .models import NoticeProgram, OrganizationMember, OrganizationProfile


class OrganizationProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrganizationProfile
        fields = "__all__"


class OrganizationMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrganizationMember
        fields = "__all__"


class NoticeProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = NoticeProgram
        fields = "__all__"


class CultureShowcaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = CultureShowcase
        fields = "__all__"


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = "__all__"


class ChatThreadSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatThread
        fields = ["id", "visitor_name", "visitor_contact", "session_token", "updated_at", "messages"]
