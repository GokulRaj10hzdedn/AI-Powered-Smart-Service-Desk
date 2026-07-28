from datetime import datetime, timedelta, timezone


def calculate_sla_due_at(priority: str):
    now = datetime.now(timezone.utc)

    if priority == "High":
        return now + timedelta(hours=4)

    if priority == "Medium":
        return now + timedelta(hours=24)

    if priority == "Low":
        return now + timedelta(days=3)

    return now + timedelta(hours=24)


def get_initial_sla_status():
    return "SLA Active"


def calculate_sla_status(sla_due_at, ticket_status: str):
    if not sla_due_at:
        return None

    if ticket_status in ["Resolved", "Closed"]:
        return "SLA Completed"

    now = datetime.now(timezone.utc)

    if sla_due_at.tzinfo is None:
        sla_due_at = sla_due_at.replace(tzinfo=timezone.utc)

    remaining_time = sla_due_at - now

    if remaining_time.total_seconds() <= 0:
        return "SLA Breached"

    total_seconds = remaining_time.total_seconds()

    if total_seconds <= 3600:
        return "SLA Near Breach"

    return "SLA Active"