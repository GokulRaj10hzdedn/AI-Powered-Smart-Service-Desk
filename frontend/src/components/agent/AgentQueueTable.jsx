import { useNavigate } from "react-router-dom";
import { SLA_STATUS_COLORS, TICKET_STATUS_COLORS } from "../../utils/constants";
import { claimTicket } from "../../api/agentApi";

const AgentQueueTable = ({ tickets, onRefresh, showClaimButton = false }) => {
  const navigate = useNavigate();

  const handleClaim = async (event, ticketId) => {
    event.stopPropagation();

    await claimTicket(ticketId);
    onRefresh();
  };

  const statusClass = (status) =>
    TICKET_STATUS_COLORS[status] || "bg-surface-container-high text-on-surface";

  const slaClass = (status) =>
    SLA_STATUS_COLORS[status] || "bg-surface-container-high text-on-surface";

  return (
    <div className="overflow-hidden rounded-xl border border-outline-variant/30 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-surface-container-low text-xs uppercase tracking-wider text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Ticket</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">SLA</th>
              <th className="px-4 py-3">Assigned</th>
              {showClaimButton && <th className="px-4 py-3">Action</th>}
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant/20">
            {tickets.length === 0 ? (
              <tr>
                <td
                  colSpan={showClaimButton ? 7 : 6}
                  className="px-4 py-8 text-center text-on-surface-variant"
                >
                  No tickets found.
                </td>
              </tr>
            ) : (
              tickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => navigate(`/agent/tickets/${ticket.id}`)}
                  className="cursor-pointer transition hover:bg-surface-container-low"
                >
                  <td className="px-4 py-4">
                    <p className="font-bold text-on-surface">#{ticket.id}</p>
                    <p className="line-clamp-1 max-w-[320px] text-sm text-on-surface-variant">
                      {ticket.subject}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-surface-container-high px-2 py-1 text-xs font-bold text-on-surface-variant">
                      {ticket.request_type || "N/A"}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span className="text-sm font-bold text-on-surface">
                      {ticket.priority || "N/A"}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(
                        ticket.status
                      )}`}
                    >
                      {ticket.status}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${slaClass(
                        ticket.sla_status
                      )}`}
                    >
                      {ticket.sla_status || "N/A"}
                    </span>
                  </td>

                  <td className="px-4 py-4 text-sm text-on-surface-variant">
                    {ticket.assigned_to_id ? `Agent ${ticket.assigned_to_id}` : "Unassigned"}
                  </td>

                  {showClaimButton && (
                    <td className="px-4 py-4">
                      {!ticket.assigned_to_id && (
                        <button
                          onClick={(event) => handleClaim(event, ticket.id)}
                          className="rounded-lg bg-primary px-3 py-2 text-xs font-bold text-white hover:opacity-90"
                        >
                          Claim
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AgentQueueTable;