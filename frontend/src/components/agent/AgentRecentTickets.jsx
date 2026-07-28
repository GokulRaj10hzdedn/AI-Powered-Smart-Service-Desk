import { Link } from "react-router-dom";
import { TICKET_STATUS_COLORS } from "../../utils/constants";

const AgentRecentTickets = ({ tickets = [] }) => {
  return (
    <div className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">
            confirmation_number
          </span>
          <h2 className="text-xl font-bold text-on-surface">Recent Assigned</h2>
        </div>

        <Link
          to="/agent/queue"
          className="text-sm font-bold text-primary hover:underline"
        >
          View Queue
        </Link>
      </div>

      <div className="space-y-3">
        {tickets.length === 0 ? (
          <div className="rounded-lg bg-surface-container-low p-4 text-sm text-on-surface-variant">
            No assigned tickets yet.
          </div>
        ) : (
          tickets.map((ticket) => (
            <Link
              key={ticket.id}
              to={`/agent/tickets/${ticket.id}`}
              className="block rounded-lg border border-outline-variant/20 bg-surface-container-low p-4 transition hover:border-primary/40"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-bold text-on-surface">#{ticket.id}</p>

                <span
                  className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                    TICKET_STATUS_COLORS[ticket.status] ||
                    "bg-surface-container-high text-on-surface"
                  }`}
                >
                  {ticket.status}
                </span>
              </div>

              <p className="line-clamp-1 text-sm font-semibold text-on-surface">
                {ticket.subject}
              </p>

              <p className="mt-1 text-xs text-on-surface-variant">
                {ticket.request_type} · {ticket.priority}
              </p>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default AgentRecentTickets;