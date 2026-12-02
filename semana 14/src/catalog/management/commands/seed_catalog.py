from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Category, Product


CATEGORIES = [
    ("Escritorio", "Accesorios para organizar y equipar el espacio de estudio."),
    ("Tecnología", "Dispositivos para trabajar con comodidad."),
    ("Movilidad", "Artículos para llevar el equipo y los accesorios."),
]

PRODUCTS = [
    (0, "Cuaderno de trabajo", "Cuaderno A5 de tapa dura y papel rayado.", 2490, 21, "notebook"),
    (0, "Lámpara de mesa", "Iluminación LED regulable para escritorio.", 8990, 8, "lamp"),
    (0, "Organizador modular", "Bandeja de escritorio con tres divisiones.", 3990, 16, "tray"),
    (1, "Teclado compacto", "Teclado inalámbrico para espacios pequeños.", 13990, 12, "keyboard"),
    (1, "Ratón inalámbrico", "Ratón ergonómico con receptor USB.", 5990, 15, "mouse"),
    (1, "Audífonos de estudio", "Audífonos con diadema ajustable.", 11990, 10, "headphones"),
    (2, "Mochila urbana", "Mochila con compartimiento para portátil.", 14990, 7, "backpack"),
    (2, "Botella térmica", "Botella de acero inoxidable de 500 ml.", 5490, 18, "bottle"),
]


class Command(BaseCommand):
    help = "Add the eight example products and their three categories."

    @transaction.atomic
    def handle(self, *args, **options):
        categories = [
            Category.objects.get_or_create(name=name, defaults={"description": description})[0]
            for name, description in CATEGORIES
        ]
        for category, name, description, cents, stock, slug in PRODUCTS:
            Product.objects.get_or_create(
                category=categories[category],
                name=name,
                defaults={
                    "description": description,
                    "price": Decimal(cents) / 100,
                    "stock": stock,
                    "image": f"/static/catalog/{slug}.png",
                },
            )
        self.stdout.write(self.style.SUCCESS(
            f"Categories: {Category.objects.count()} | Products: {Product.objects.count()}"
        ))

