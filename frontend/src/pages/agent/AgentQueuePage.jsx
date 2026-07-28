import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import AgentQueueTable from "../../components/agent/AgentQueueTable";
import {
  getAgentAssignedTickets,
  getAgentDepartmentQueue,
  getAgentEscalatedTickets,
  getAgentQueueStats,
  getAgentUnassignedTickets,
} from "../../api/agentApi";

const agentNavItems = [
  { to: "/agent/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/agent/queue", label: "Ticket Queue", icon: "view_list" },
  { to: "/agent/escalated", label: "Escalated", icon: "priority_high" },
];

const AgentQueuePage = ({ mode = "queue" }) => {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState("department");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTickets = async (tab = activeTab) => {
    try {
      setLoading(true);
      setError("");

      let data = [];

      if (mode === "escalated") {
        data = await getAgentEscalatedTickets();
      } else if (tab === "assigned") {
        data = await getAgentAssignedTickets();
      } else if (tab === "unassigned") {
        data = await getAgentUnassignedTickets();
      } else {
        data = await getAgentDepartmentQueue();
      }

      const statsData = await getAgentQueueStats();

      setTickets(data);
      setStats(statsData);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load queue");
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    loadTickets(tab);
  };

  useEffect(() => {
    loadTickets();
  }, [mode]);

  const title = mode === "escalated" ? "Escalated Tickets" : "Agent Queue";

  return (
    <DashboardLayout title={title} navItems={agentNavItems}>
      <div className="space-y-6">
        {stats && mode !== "escalated" && (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase text-on-surface-variant">
                Department
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {stats.department}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase text-on-surface-variant">
                Queue Tickets
              </p>
              <p className="mt-2 text-2xl font-bold text-on-surface">
                {stats.total_department_tickets}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase text-on-surface-variant">
                Assigned To Me
              </p>
              <p className="mt-2 text-2xl font-bold text-on-surface">
                {stats.assigned_to_me}
              </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase text-on-surface-variant">
                Unassigned
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {stats.unassigned_tickets}
              </p>
            </div>
          </section>
        )}

        {mode !== "escalated" && (
          <div className="flex flex-wrap gap-2">
            {[
              { key: "department", label: "Department Queue" },
              { key: "assigned", label: "Assigned to Me" },
              { key: "unassigned", label: "Unassigned" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  activeTab === tab.key
                    ? "bg-primary text-white"
                    : "bg-white text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 p-4 font-medium text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl bg-white p-8 text-center text-on-surface-variant">
            Loading tickets...
          </div>
        ) : (
          <AgentQueueTable
            tickets={tickets}
            onRefresh={() => loadTickets(activeTab)}
            showClaimButton={activeTab === "unassigned"}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default AgentQueuePage;