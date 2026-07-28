import { SLA_STATUS_COLORS, TICKET_STATUS_COLORS } from "../../utils/constants";

const TicketList = ({ tickets, selectedTicketId, onSelectTicket, onNewTicket }) => {
  const getStatusClass = (status) => {
    return TICKET_STATUS_COLORS[status] || "bg-surface-container-high text-on-surface";
  };

  const getSlaClass = (status) => {
    return SLA_STATUS_COLORS[status] || "bg-surface-container-high text-on-surface";
  };

  return (
    <div className="flex h-full flex-col border-r border-outline-variant/30 bg-surface-container-low">
      <div className="border-b border-outline-variant/20 p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
              My Tickets
            </p>
            <h2 className="text-xl font-bold text-primary">
              Active Requests ({tickets.length})
            </h2>
          </div>

          <button
            onClick={onNewTicket}
            className="flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-bold text-white hover:opacity-90"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 custom-scrollbar">
        {tickets.length === 0 ? (
          <div className="rounded-xl bg-white p-5 text-center text-sm text-on-surface-variant">
            No tickets yet. Create your first support ticket.
          </div>
        ) : (
          tickets.map((ticket) => {
            const isSelected = selectedTicketId === ticket.id;

            return (
              <div
                key={ticket.id}
                onClick={() => onSelectTicket(ticket.id)}
                className={`cursor-pointer rounded-lg p-4 shadow-sm transition ${
                  isSelected
                    ? "border-l-4 border-primary bg-white"
                    : "bg-tertiary/10 hover:bg-surface-container-high"
                }`}
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${getStatusClass(
                      ticket.status
                    )}`}
                  >
                    {ticket.status}
                  </span>

                  <span className="text-xs text-outline">
                    #{ticket.id}
                  </span>
                </div>

                <h3 className="mb-3 line-clamp-2 font-bold leading-tight text-on-surface">
                  {ticket.subject}
                </h3>

                <div className="flex flex-wrap gap-2">
                  {ticket.request_type && (
                    <span className="rounded border border-outline-variant/20 bg-surface-container-highest px-2 py-1 text-[11px] font-medium text-on-surface-variant">
                      {ticket.request_type}
                    </span>
                  )}

                  {ticket.priority && (
                    <span className="rounded border border-outline-variant/20 bg-surface-container-highest px-2 py-1 text-[11px] font-medium text-on-surface-variant">
                      {ticket.priority} Priority
                    </span>
                  )}

                  {ticket.ai_confidence !== null && ticket.ai_confidence !== undefined && (
                    <span className="ai-shimmer flex items-center gap-1 rounded px-2 py-1 text-[11px] font-bold text-tertiary">
                      <span className="material-symbols-outlined text-[14px]">
                        auto_awesome
                      </span>
                      AI Classified
                    </span>
                  )}

                  {ticket.sla_status && (
                    <span
                      className={`rounded px-2 py-1 text-[11px] font-bold ${getSlaClass(
                        ticket.sla_status
                      )}`}
                    >
                      {ticket.sla_status}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TicketList;