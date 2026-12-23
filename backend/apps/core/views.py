from django.contrib.auth import authenticate, get_user_model
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from apps.chat.models import ChatMessage, ChatThread
from apps.culture.models import CultureShowcase
from .models import (
    AdminPasswordResetOTP,
    GalleryPhoto,
    HomestayCottage,
    NoticeProgram,
    OrganizationMember,
    OrganizationProfile,
)
from .serializers import (
    ChatMessageSerializer,
    ChatThreadSerializer,
    CultureShowcaseSerializer,
    GalleryPhotoSerializer,
    HomestayCottageSerializer,
    NoticeProgramSerializer,
    OrganizationMemberSerializer,
    OrganizationProfileSerializer,
)
from .utils.email_otp import send_otp_email

User = get_user_model()


class HomestayCottageViewSet(viewsets.ModelViewSet):
    queryset = HomestayCottage.objects.all()
    serializer_class = HomestayCottageSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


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


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def admin_forgot_password_request(request):
    identifier = (request.data.get("identifier") or request.data.get("username") or "").strip()
    if not identifier:
        return Response({"detail": "Username or email is required."}, status=status.HTTP_400_BAD_REQUEST)

    user = (
        User.objects.filter(is_active=True, is_staff=True)
        .filter(Q(username__iexact=identifier) | Q(email__iexact=identifier))
        .first()
    )

    if not user or not user.email:
        return Response(
            {"detail": "If a staff account with an email matches, an OTP has been sent."},
            status=status.HTTP_200_OK,
        )

    _, code = AdminPasswordResetOTP.issue_for_user(user, ttl_minutes=10)
    try:
        send_otp_email(user.email, user.username, code)
    except Exception:
        return Response(
            {"detail": "Could not send OTP email right now. Try again shortly."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    return Response(
        {"detail": "If a staff account with an email matches, an OTP has been sent."},
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def admin_forgot_password_reset(request):
    identifier = (request.data.get("identifier") or request.data.get("username") or "").strip()
    otp = (request.data.get("otp") or "").strip()
    new_password = request.data.get("new_password") or ""

    if not identifier or not otp or len(new_password) < 8:
        return Response(
            {"detail": "Identifier, 6-digit OTP, and a password (min 8 chars) are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = (
        User.objects.filter(is_active=True, is_staff=True)
        .filter(Q(username__iexact=identifier) | Q(email__iexact=identifier))
        .first()
    )

    if not user:
        return Response({"detail": "Invalid or expired OTP."}, status=status.HTTP_400_BAD_REQUEST)

    record = (
        AdminPasswordResetOTP.objects.filter(user=user, used_at__isnull=True)
        .order_by("-created_at")
        .first()
    )
    if not record or not record.is_valid(otp):
        if record and record.used_at is None:
            record.attempts += 1
            record.save(update_fields=["attempts"])
        return Response({"detail": "Invalid or expired OTP."}, status=status.HTTP_400_BAD_REQUEST)

    user.set_password(new_password)
    user.save(update_fields=["password"])
    record.used_at = timezone.now()
    record.save(update_fields=["used_at"])

    return Response({"detail": "Password updated. You can now sign in."}, status=status.HTTP_200_OK)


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
    thread = get_object_or_404(ChatThread, pk=thread_id)
    msg = ChatMessage.objects.create(thread=thread, sender="admin", body=body)
    thread.save(update_fields=["updated_at"])
    return Response(ChatMessageSerializer(msg).data, status=201)
