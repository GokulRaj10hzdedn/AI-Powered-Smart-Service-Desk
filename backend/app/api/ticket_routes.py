from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db, require_admin, require_agent
from app.models.user_model import User
from app.schemas.ticket_schema import (
    AgentQueueStatsResponse,
    AssignTicketRequest,
    DuplicateTicketCheckRequest,
    DuplicateTicketCheckResponse,
    EscalateTicketRequest,
    InternalNoteRequest,
    TicketCreateRequest,
    TicketDetailResponse,
    TicketMessageResponse,
    TicketReplyRequest,
    TicketResponse,
    TicketUpdateStatusRequest
)
from app.services.ticket_service import (
    add_internal_note,
    add_ticket_reply,
    assign_ticket_to_agent_by_admin,
    claim_ticket_by_agent,
    create_ticket,
    get_agent_queue_stats,
    get_all_tickets_for_admin,
    get_assigned_tickets_for_agent,
    get_department_queue_for_agent,
    get_unassigned_department_tickets,
    get_user_ticket_detail,
    get_user_tickets,
    update_ticket_status
)

from app.services.duplicate_ticket_service import (
    check_duplicate_ticket,
    rebuild_ticket_vector_store_from_db
)

from app.services.escalation_service import (
    escalate_ticket,
    get_escalated_tickets_for_admin,
    get_escalated_tickets_for_agent,
    run_auto_escalation_check
)


router = APIRouter(
    prefix="/api/tickets",
    tags=["Tickets"]
)


@router.post("/", response_model=TicketResponse)
def create_new_ticket(
    request: TicketCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return create_ticket(db, request, current_user)


@router.get("/my", response_model=list[TicketResponse])
def list_my_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_user_tickets(db, current_user)


@router.get("/agent/assigned", response_model=list[TicketResponse])
def list_agent_assigned_tickets(
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    return get_assigned_tickets_for_agent(db, current_agent)


@router.get("/agent/queue", response_model=list[TicketResponse])
def list_agent_department_queue(
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    return get_department_queue_for_agent(db, current_agent)


@router.get("/agent/unassigned", response_model=list[TicketResponse])
def list_unassigned_department_tickets(
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    return get_unassigned_department_tickets(db, current_agent)


@router.get("/agent/queue-stats", response_model=AgentQueueStatsResponse)
def agent_queue_stats(
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    return get_agent_queue_stats(db, current_agent)


@router.patch("/agent/claim/{ticket_id}", response_model=TicketResponse)
def claim_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    return claim_ticket_by_agent(db, ticket_id, current_agent)


@router.get("/admin/all", response_model=list[TicketResponse])
def list_all_tickets_admin(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_tickets_for_admin(db)


@router.patch("/admin/assign/{ticket_id}", response_model=TicketResponse)
def admin_assign_ticket_to_agent(
    ticket_id: int,
    request: AssignTicketRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return assign_ticket_to_agent_by_admin(
        db=db,
        ticket_id=ticket_id,
        agent_id=request.agent_id,
        current_user=current_admin
    )

@router.post("/check-duplicate", response_model=DuplicateTicketCheckResponse)
def check_duplicate_before_create(
    request: DuplicateTicketCheckRequest,
    current_user: User = Depends(get_current_user)
):
    return check_duplicate_ticket(request.subject, request.description)


@router.post("/admin/rebuild-ticket-vector-store")
def admin_rebuild_ticket_vector_store(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return rebuild_ticket_vector_store_from_db(db)


@router.patch("/{ticket_id}/escalate", response_model=TicketResponse)
def escalate_ticket_route(
    ticket_id: int,
    request: EscalateTicketRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return escalate_ticket(
        db=db,
        ticket_id=ticket_id,
        escalation_level=request.escalation_level,
        reason=request.reason,
        current_user=current_user
    )


@router.post("/escalation/auto-check")
def auto_escalation_check(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return run_auto_escalation_check(db, current_user)


@router.get("/admin/escalated", response_model=list[TicketResponse])
def admin_get_escalated_tickets(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_escalated_tickets_for_admin(db)


@router.get("/agent/escalated", response_model=list[TicketResponse])
def agent_get_escalated_tickets(
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    return get_escalated_tickets_for_agent(db, current_agent)


@router.get("/{ticket_id}", response_model=TicketDetailResponse)
def get_ticket_detail(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_user_ticket_detail(db, ticket_id, current_user)


@router.post("/{ticket_id}/reply", response_model=TicketMessageResponse)
def reply_to_ticket(
    ticket_id: int,
    request: TicketReplyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return add_ticket_reply(db, ticket_id, request.message, current_user)


@router.post("/{ticket_id}/internal-note", response_model=TicketMessageResponse)
def add_note_to_ticket(
    ticket_id: int,
    request: InternalNoteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return add_internal_note(db, ticket_id, request.message, current_user)


@router.patch("/{ticket_id}/status", response_model=TicketResponse)
def change_ticket_status(
    ticket_id: int,
    request: TicketUpdateStatusRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return update_ticket_status(db, ticket_id, request.status, current_user)