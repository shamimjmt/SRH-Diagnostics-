
from django.urls import path
from . import views, staff_views

urlpatterns = [
    path(
        "appointments/",
        views.create_appointment,
        name="create_appointment",
    ),

    path(
        "staff/export/csv/",
        staff_views.export_appointments_csv,
        name="export_appointments_csv",
    ),
]
