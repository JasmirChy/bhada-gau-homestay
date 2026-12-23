from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve
from rest_framework.routers import DefaultRouter

from apps.core.views import (
    admin_forgot_password_request,
    admin_forgot_password_reset,
    admin_login_view,
    AdminChatThreadViewSet,
    CultureViewSet,
    GalleryPhotoViewSet,
    HomestayCottageViewSet,
    MemberViewSet,
    NoticeViewSet,
    OrganizationProfileView,
    admin_login_view,
    admin_reply_message,
    visitor_send_message,
    visitor_thread_messages,
)

router = DefaultRouter()
router.register("members", MemberViewSet, basename="members")
router.register("notices", NoticeViewSet, basename="notices")
router.register("culture", CultureViewSet, basename="culture")
router.register("admin/chats", AdminChatThreadViewSet, basename="admin-chats")
router.register("homestays", HomestayCottageViewSet, basename="homestays")
router.register("gallery", GalleryPhotoViewSet, basename="gallery")


urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/auth/admin/login/", admin_login_view),
    path("api/profile/", OrganizationProfileView.as_view()),
    path("api/chat/send/", visitor_send_message),
    path("api/chat/thread/<str:session_token>/", visitor_thread_messages),
    path("api/admin/chats/<int:thread_id>/reply/", admin_reply_message),
    path("api/", include(router.urls)),
     path("api/auth/admin/login/", admin_login_view),
    path("api/auth/admin/forgot-password/", admin_forgot_password_request),
    path("api/auth/admin/reset-password/", admin_forgot_password_reset),
    re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
]
