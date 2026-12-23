from django.contrib.auth import authenticate
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticatedOrReadOnly

from apps.chat.models import ChatMessage, ChatThread
from apps.culture.models import CultureShowcase
from .models import GalleryPhoto, HomestayCottage, NoticeProgram, OrganizationMember, OrganizationProfile
from .serializers import (
    ChatMessageSerializer,
    ChatThreadSerializer,
    CultureShowcaseSerializer,
    GalleryPhotoSerializer,
    HomestayCottageSerializer,
    NoticeProgramSerializer,
    OrganizationMemberSerializer,
    OrganizationProfileSerializer,
    HomestaySerializer,
    Homestay,
)

class HomestayCottageViewSet(viewsets.ModelViewSet):
    queryset = HomestayCottage.objects.all()
    serializer_class = HomestayCottageSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]
    
class HomestayViewSet(viewsets.ModelViewSet):
    queryset = Homestay.objects.all()
    serializer_class = HomestaySerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def admin_login_view(request):
    username = request.data.get("username", "")
    password = request.data.get("password", "")
    user = authenticate(request, username=username, password=password)
    if not user or not user.is_staff:
        return Response({"detail": "Invalid staff credentials."}, status=status.HTTP_401_UNAUTHORIZED)
    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "username": user.username,
    })


class OrganizationProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = OrganizationProfileSerializer

    def get_permissions(self):
        if self.request.method == "GET":
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get_object(self):
        obj, _ = OrganizationProfile.objects.get_or_create(
            pk=1,
            defaults={"about": "Community-run Dangaura Tharu homestay in Bhada Gau."},
        )
        return obj


class MemberViewSet(viewsets.ModelViewSet):
    queryset = OrganizationMember.objects.filter(is_active=True)
    serializer_class = OrganizationMemberSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


class NoticeViewSet(viewsets.ModelViewSet):
    queryset = NoticeProgram.objects.all()
    serializer_class = NoticeProgramSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


class CultureViewSet(viewsets.ModelViewSet):
    queryset = CultureShowcase.objects.all()
    serializer_class = CultureShowcaseSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


class GalleryPhotoViewSet(viewsets.ModelViewSet):
    queryset = GalleryPhoto.objects.all()
    serializer_class = GalleryPhotoSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def visitor_send_message(request):
    token = request.data.get("session_token", "").strip()
    name = request.data.get("visitor_name", "Guest").strip() or "Guest"
    contact = request.data.get("visitor_contact", "").strip()
    body = request.data.get("body", "").strip()
    if not token or not body:
        return Response({"detail": "session_token and body are required."}, status=400)
    thread, _ = ChatThread.objects.get_or_create(
        session_token=token,
        defaults={"visitor_name": name, "visitor_contact": contact},
    )
    if contact and not thread.visitor_contact:
        thread.visitor_contact = contact
        thread.save(update_fields=["visitor_contact"])
    msg = ChatMessage.objects.create(thread=thread, sender="visitor", body=body)
    return Response(ChatMessageSerializer(msg).data, status=201)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def visitor_thread_messages(request, session_token):
    thread = ChatThread.objects.filter(session_token=session_token).first()
    if not thread:
        return Response([])
    return Response(ChatMessageSerializer(thread.messages.all(), many=True).data)


class AdminChatThreadViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ChatThread.objects.prefetch_related("messages").order_by("-updated_at")
    serializer_class = ChatThreadSerializer
    permission_classes = [permissions.IsAdminUser]




@api_view(["POST"])
@permission_classes([permissions.IsAdminUser])
def admin_reply_message(request, thread_id):
    body = request.data.get("body", "").strip()
    if not body:
        return Response({"detail": "body is required."}, status=400)
    thread = ChatThread.objects.get(pk=thread_id)
    msg = ChatMessage.objects.create(thread=thread, sender="admin", body=body)
    thread.save(update_fields=["updated_at"])
    return Response(ChatMessageSerializer(msg).data, status=201)
