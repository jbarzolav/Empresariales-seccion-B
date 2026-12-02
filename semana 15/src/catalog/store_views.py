from django.shortcuts import render

from .models import Category, Product


def storefront(request):
    """Render the current product catalog using Django's template engine."""
    return render(request, "catalog/storefront.html", {
        "categories": Category.objects.prefetch_related("products"),
        "products": Product.objects.select_related("category"),
    })
