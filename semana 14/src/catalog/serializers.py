from decimal import Decimal

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.validators import URLValidator
from rest_framework import serializers

from .models import Category, Order, OrderItem, Product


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


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "is_staff")
        read_only_fields = fields


class CredentialSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        user = authenticate(
            request=self.context.get("request"),
            username=attrs["email"].strip().lower(),
            password=attrs["password"],
        )
        if user is None:
            raise serializers.ValidationError("Correo o contraseña incorrectos.")
        attrs["user"] = user
        return attrs


class RegistrationSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Este correo ya tiene una cuenta.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        email = validated_data["email"]
        user = User.objects.create_user(username=email, email=email, password=validated_data["password"])
        return user


class OrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), source="product"
    )
    quantity = serializers.IntegerField(min_value=1)


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ("id", "product", "product_name", "quantity", "unit_price", "subtotal")


class OrderSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    lines = OrderItemInputSerializer(many=True, write_only=True)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ("id", "user", "created_at", "status", "items", "lines", "total")
        read_only_fields = ("id", "user", "created_at", "status", "items", "total")

    def get_total(self, order):
        return sum((item.subtotal for item in order.items.all()), start=Decimal("0.00"))

    def create(self, validated_data):
        from django.db import transaction
        from rest_framework.exceptions import APIException

        class StockConflict(APIException):
            status_code = 409
            default_detail = "No hay existencias suficientes para completar el pedido."
            default_code = "insufficient_stock"

        lines = validated_data.pop("lines")
        if not lines:
            raise serializers.ValidationError({"lines": "Agrega al menos un producto."})
        with transaction.atomic():
            order = Order.objects.create(user=self.context["request"].user)
            for line in lines:
                product = Product.objects.select_for_update().get(pk=line["product"].pk)
                quantity = line["quantity"]
                if product.stock < quantity:
                    raise StockConflict({"stock": f"{product.name}: quedan {product.stock} unidades y se solicitaron {quantity}."})
                OrderItem.objects.create(
                    order=order, product=product, quantity=quantity, unit_price=product.price
                )
                product.stock -= quantity
                product.save(update_fields=("stock",))
        return order
