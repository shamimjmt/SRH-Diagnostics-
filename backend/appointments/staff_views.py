import csv
from django.http import HttpResponse
from django.contrib import messages
from django.contrib.auth.decorators import user_passes_test
from django.db.models import Q
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.views.decorators.http import require_POST

from .models import Appointment


def staff_member_required(view_func):
    """Allow only signed-in staff members and superusers."""
    return user_passes_test(
        lambda user: user.is_authenticated and user.is_staff,
        login_url="/admin/login/",
    )(view_func)


@staff_member_required
def staff_dashboard(request):
    # Start with all appointments.
    appointments = Appointment.objects.all()

    # Read filter values from the URL.
    search = request.GET.get("q", "").strip()
    status = request.GET.get("status", "").strip()
    preferred_date = request.GET.get("date", "").strip()
    period = request.GET.get("period", "").strip()

    # Search by customer name, mobile number, or service.
    if search:
        appointments = appointments.filter(
            Q(name__icontains=search)
            | Q(mobile__icontains=search)
            | Q(service__icontains=search)
        )

    # Filter by appointment status.
    valid_statuses = {
        choice[0] for choice in Appointment.STATUS_CHOICES
    }

    if status in valid_statuses:
        appointments = appointments.filter(status=status)

    # Filter by a specific date.
    if preferred_date:
        appointments = appointments.filter(
            preferred_date=preferred_date
        )

    # Today's and upcoming appointment counts.
    today = timezone.localdate()

    today_count = Appointment.objects.filter(
        preferred_date=today
    ).count()

    upcoming_count = Appointment.objects.filter(
        preferred_date__gt=today
    ).count()

    # Filter appointments by date period.
    if period == "today":
        appointments = appointments.filter(
            preferred_date=today
        )
    elif period == "upcoming":
        appointments = appointments.filter(
            preferred_date__gt=today
        )

    # Dashboard statistics and template values.
    context = {
        "appointments": appointments,
        "search": search,
        "selected_status": status,
        "selected_date": preferred_date,
        "selected_period": period,
        "today": today,
        "status_choices": Appointment.STATUS_CHOICES,

        "total_count": Appointment.objects.count(),
        "pending_count": Appointment.objects.filter(
            status="Pending"
        ).count(),
        "confirmed_count": Appointment.objects.filter(
            status="Confirmed"
        ).count(),
        "completed_count": Appointment.objects.filter(
            status="Completed"
        ).count(),
        "new_count": Appointment.objects.filter(
            is_reviewed=False
        ).count(),

        "today_count": today_count,
        "upcoming_count": upcoming_count,
    }

    return render(
        request,
        "appointments/staff_dashboard.html",
        context
    )


@staff_member_required
@require_POST
def update_appointment_status(request, appointment_id):
    appointment = get_object_or_404(
        Appointment,
        pk=appointment_id
    )

    new_status = request.POST.get("status", "")

    valid_statuses = {
        choice[0] for choice in Appointment.STATUS_CHOICES
    }

    if new_status not in valid_statuses:
        messages.error(
            request,
            "Please select a valid appointment status."
        )
    else:
        appointment.status = new_status
        appointment.save(update_fields=["status"])

        messages.success(
            request,
            f"Appointment #{appointment.pk} status updated to {new_status}."
        )

    return redirect("staff_dashboard")


@staff_member_required
@require_POST
def mark_appointment_reviewed(request, appointment_id):
    appointment = get_object_or_404(
        Appointment,
        pk=appointment_id
    )

    appointment.is_reviewed = True
    appointment.save(update_fields=["is_reviewed"])

    messages.success(
        request,
        f"Appointment #{appointment.pk} marked as reviewed."
    )

    return redirect("staff_dashboard")


@staff_member_required
def export_appointments_csv(request):
    """Export appointments matching the dashboard filters."""

    appointments = Appointment.objects.all()

    search = request.GET.get("q", "").strip()
    status = request.GET.get("status", "").strip()
    preferred_date = request.GET.get("date", "").strip()
    period = request.GET.get("period", "").strip()

    if search:
        appointments = appointments.filter(
            Q(name__icontains=search)
            | Q(mobile__icontains=search)
            | Q(service__icontains=search)
        )

    valid_statuses = {
        choice[0] for choice in Appointment.STATUS_CHOICES
    }

    if status in valid_statuses:
        appointments = appointments.filter(status=status)

    if preferred_date:
        appointments = appointments.filter(
            preferred_date=preferred_date
        )

    today = timezone.localdate()

    if period == "today":
        appointments = appointments.filter(preferred_date=today)
    elif period == "upcoming":
        appointments = appointments.filter(preferred_date__gt=today)

    response = HttpResponse(
        content_type="text/csv; charset=utf-8"
    )
    response.write("\ufeff")
    response["Content-Disposition"] = (
        'attachment; filename="srh_appointments.csv"'
    )

    writer = csv.writer(response)

    writer.writerow([
        "Appointment ID",
        "Customer Name",
        "Mobile",
        "Test / Service",
        "Preferred Date",
        "Status",
        "Booking Date",
    ])

    for appointment in appointments:
        writer.writerow([
            appointment.pk,
            appointment.name,
            appointment.mobile,
            appointment.service,
            appointment.preferred_date.strftime("%d-%m-%Y"),
            appointment.status,
            timezone.localtime(
                appointment.created_at
            ).strftime("%d-%m-%Y %I:%M %p"),
        ])

    return response
