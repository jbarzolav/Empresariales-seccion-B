from django.urls import path
from rest_framework.routers import DefaultRouter

from .store_views import storefront
from .views import CategoryViewSet, OrderViewSet, ProductViewSet

router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("products", ProductViewSet)
router.register("orders", OrderViewSet, basename="order")

urlpatterns = [path("", storefront, name="storefront")] + router.urls
