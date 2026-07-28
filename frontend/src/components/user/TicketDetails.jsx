import { SLA_STATUS_COLORS, TICKET_STATUS_COLORS } from "../../utils/constants";
import FeedbackForm from "./FeedbackForm";
import TicketChat from "./TicketChat";

const TicketDetails = ({ ticket, onRefresh }) => {
  if (!ticket) {
    return (
      <div className="flex h-full items-center justify-center bg-white p-8 text-center">
        <div>
          <span className="material-symbols-outlined mb-3 text-5xl text-outline">
            confirmation_number
          </span>
          <h2 className="text-xl font-bold text-on-surface">Select a ticket</h2>
          <p className="mt-2 text-on-surface-variant">
            Choose a ticket from the left side to view details.
          </p>
        </div>
      </div>
    );
  }

  const statusClass =
    TICKET_STATUS_COLORS[ticket.status] ||
    "bg-surface-container-high text-on-surface";

  const slaClass =
    SLA_STATUS_COLORS[ticket.sla_status] ||
    "bg-surface-container-high text-on-surface";

  return (
    <div className="h-full overflow-y-auto bg-white p-6 custom-scrollbar">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-outline-variant/20 pb-5 md:flex-row md:items-start">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-surface-container-high px-2 py-1 text-xs font-bold text-on-surface-variant">
              Ticket #{ticket.id}
            </span>

            <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass}`}>
              {ticket.status}
            </span>

            {ticket.sla_status && (
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${slaClass}`}>
                {ticket.sla_status}
              </span>
            )}
          </div>

          <h2 className="text-3xl font-bold text-primary">{ticket.subject}</h2>
          <p className="mt-2 max-w-3xl text-on-surface-variant">
            {ticket.description}
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            Request Type
          </p>
          <p className="mt-1 text-lg font-bold text-on-surface">
            {ticket.request_type || "Not classified"}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            Priority
          </p>
          <p className="mt-1 text-lg font-bold text-on-surface">
            {ticket.priority || "Not set"}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">
            Assigned Agent
          </p>
          <p className="mt-1 text-lg font-bold text-on-surface">
            {ticket.assigned_to_id ? `Agent ID ${ticket.assigned_to_id}` : "Unassigned"}
          </p>
        </div>
      </section>

      {ticket.ai_reason && (
        <section className="ai-gradient-bg mt-5 rounded-xl border border-secondary-container/40 p-5">
          <div className="mb-2 flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined">auto_awesome</span>
            <span className="font-bold">AI Classification</span>
          </div>

          <p className="text-on-surface-variant">{ticket.ai_reason}</p>

          {ticket.ai_confidence !== null && ticket.ai_confidence !== undefined && (
            <p className="mt-2 text-sm font-bold text-primary">
              Confidence: {Math.round(ticket.ai_confidence * 100)}%
            </p>
          )}
        </section>
      )}

      {ticket.status === "Closed" && (
        <>
          <section className="mt-5 rounded-xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-center gap-2 text-green-700">
              <span className="material-symbols-outlined">check_circle</span>
              <p className="font-bold">Ticket closed</p>
            </div>
            <p className="mt-2 text-sm text-green-700">
              This ticket is closed. You can submit feedback for this support
              experience.
            </p>
          </section>

          <FeedbackForm ticketId={ticket.id} onSubmitted={onRefresh} />
        </>
      )}

      <TicketChat ticket={ticket} onReplyAdded={onRefresh} />
    </div>
  );
};

export default TicketDetails;