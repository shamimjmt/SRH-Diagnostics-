
from django.contrib import admin
from .models import Appointment


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "mobile",
        "service",
        "preferred_date",
        "status",
        "created_at",
    )

    list_filter = ("status", "preferred_date")

    search_fields = ("name", "mobile", "service")

    list_editable = ("status",)

    readonly_fields = ("created_at",)
