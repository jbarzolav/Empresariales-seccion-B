from decimal import Decimal

from django.core.validators import URLValidator
from rest_framework import serializers

from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "description")


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        source="category", queryset=Category.objects.all(), write_only=True
    )
    price = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.00")
    )
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id", "name", "description", "price", "stock", "image", "image_url",
            "category", "category_id",
        )

    def validate_image(self, value):
        if value.startswith("/static/catalog/") and ".." not in value:
            return value
        URLValidator(schemes=["http", "https"])(value)
        return value

    def get_image_url(self, obj):
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image) if request else obj.image
