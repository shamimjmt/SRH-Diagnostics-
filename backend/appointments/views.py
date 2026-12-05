
import json
from datetime import date

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Appointment


@csrf_exempt
def create_appointment(request):

    if request.method != "POST":
        return JsonResponse(
            {"error": "Only POST requests are allowed"},
            status=405
        )

    try:
        data = json.loads(request.body)

        name = data.get("name", "").strip()
        mobile = data.get("mobile", "").strip()
        service = data.get("service", "").strip()
        preferred_date = data.get("preferred_date", "").strip()

        if not name or not mobile or not service or not preferred_date:
            return JsonResponse(
                {"error": "All fields are required"},
                status=400
            )

        # Validate the date
        appointment_date = date.fromisoformat(preferred_date)

        if appointment_date < date.today():
            return JsonResponse(
                {"error": "Please select a future date"},
                status=400
            )

        # Save appointment in database
        appointment = Appointment.objects.create(
            name=name,
            mobile=mobile,
            service=service,
            preferred_date=appointment_date
        )

        return JsonResponse({
            "message": "Appointment booked successfully",
            "appointment_id": appointment.id
        }, status=201)

    except ValueError:
        return JsonResponse(
            {"error": "Invalid date or JSON data"},
            status=400
        )

    except Exception:
        return JsonResponse(
            {"error": "Something went wrong while booking"},
            status=500
        )
