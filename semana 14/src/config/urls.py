"""URL configuration for the commerce and quiz applications."""

from django.contrib import admin
from django.urls import include, path

from quiz.api_views import router

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/catalog/", include("catalog.urls")),
    path("api/auth/", include("catalog.auth_urls")),
    path("api/", include(router.urls)),
    path("", include("quiz.urls")),
]
