import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../components/common/DashboardLayout";
import AgentTicketChat from "../../components/agent/AgentTicketChat";
import AgentAIBox from "../../components/agent/AgentAIBox";
import InternalNotes from "../../components/agent/InternalNotes";
import TicketStatusPanel from "../../components/agent/TicketStatusPanel";
import EscalationPanel from "../../components/agent/EscalationPanel";
import { getTicketDetail } from "../../api/ticketApi";
import { SLA_STATUS_COLORS, TICKET_STATUS_COLORS } from "../../utils/constants";

const agentNavItems = [
  { to: "/agent/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/agent/queue", label: "Ticket Queue", icon: "view_list" },
  { to: "/agent/escalated", label: "Escalated", icon: "priority_high" },
];

const AgentTicketWorkspace = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTicket = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getTicketDetail(ticketId);
      setTicket(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load ticket");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTicket();
  }, [ticketId]);

  const statusClass =
    TICKET_STATUS_COLORS[ticket?.status] || "bg-surface-container-high text-on-surface";

  const slaClass =
    SLA_STATUS_COLORS[ticket?.sla_status] || "bg-surface-container-high text-on-surface";

  return (
    <DashboardLayout title="Ticket Workspace" navItems={agentNavItems}>
      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-on-surface-variant">
          Loading ticket workspace...
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-4 font-medium text-red-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <button
            onClick={() => navigate("/agent/queue")}
            className="flex items-center gap-2 text-sm font-bold text-primary hover:underline"
          >
            <span className="material-symbols-outlined text-[18px]">
              arrow_back
            </span>
            Back to Queue
          </button>

          <section className="rounded-xl border border-outline-variant/30 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="rounded bg-surface-container-high px-2 py-1 text-xs font-bold text-on-surface-variant">
                    Ticket #{ticket.id}
                  </span>

                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass}`}>
                    {ticket.status}
                  </span>

                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${slaClass}`}>
                    {ticket.sla_status || "N/A"}
                  </span>
                </div>

                <h1 className="text-3xl font-bold text-primary">
                  {ticket.subject}
                </h1>

                <p className="mt-2 max-w-4xl text-on-surface-variant">
                  {ticket.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="rounded-xl bg-surface-container-low p-4">
                <p className="text-xs font-bold uppercase text-on-surface-variant">
                  Request Type
                </p>
                <p className="mt-1 text-lg font-bold text-on-surface">
                  {ticket.request_type || "N/A"}
                </p>
              </div>

              <div className="rounded-xl bg-surface-container-low p-4">
                <p className="text-xs font-bold uppercase text-on-surface-variant">
                  Priority
                </p>
                <p className="mt-1 text-lg font-bold text-on-surface">
                  {ticket.priority || "N/A"}
                </p>
              </div>

              <div className="rounded-xl bg-surface-container-low p-4">
                <p className="text-xs font-bold uppercase text-on-surface-variant">
                  AI Confidence
                </p>
                <p className="mt-1 text-lg font-bold text-on-surface">
                  {ticket.ai_confidence !== null && ticket.ai_confidence !== undefined
                    ? `${Math.round(ticket.ai_confidence * 100)}%`
                    : "N/A"}
                </p>
              </div>

              <div className="rounded-xl bg-surface-container-low p-4">
                <p className="text-xs font-bold uppercase text-on-surface-variant">
                  Assigned Agent
                </p>
                <p className="mt-1 text-lg font-bold text-on-surface">
                  {ticket.assigned_to_id ? `Agent ${ticket.assigned_to_id}` : "Unassigned"}
                </p>
              </div>
            </div>

            {ticket.ai_reason && (
              <div className="ai-gradient-bg mt-5 rounded-xl border border-secondary-container/40 p-4">
                <div className="mb-1 flex items-center gap-2 text-primary">
                  <span className="material-symbols-outlined">auto_awesome</span>
                  <p className="font-bold">AI Classification Reason</p>
                </div>
                <p className="text-sm text-on-surface-variant">{ticket.ai_reason}</p>
              </div>
            )}
          </section>

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <AgentAIBox ticket={ticket} />
              <AgentTicketChat ticket={ticket} onRefresh={loadTicket} />
            </div>

            <aside className="space-y-6">
              <TicketStatusPanel ticket={ticket} onRefresh={loadTicket} />
              <EscalationPanel ticket={ticket} onRefresh={loadTicket} />
              <InternalNotes ticket={ticket} onRefresh={loadTicket} />
            </aside>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AgentTicketWorkspace;