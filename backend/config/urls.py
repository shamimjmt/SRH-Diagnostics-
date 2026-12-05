from django.contrib import admin
from django.urls import path, include
from appointments import staff_views

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/', include('appointments.urls')),

    path('staff/', staff_views.staff_dashboard, name='staff_dashboard'),

    path(
        'staff/appointments/<int:appointment_id>/status/',
        staff_views.update_appointment_status,
        name='update_appointment_status'
    ),
    path(
    'staff/appointments/<int:appointment_id>/review/',
    staff_views.mark_appointment_reviewed,
    name='mark_appointment_reviewed'
    ),
]