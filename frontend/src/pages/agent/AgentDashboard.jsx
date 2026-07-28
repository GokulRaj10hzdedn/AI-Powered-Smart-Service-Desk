import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import AgentMetricCard from "../../components/agent/AgentMetricCard";
import AgentSLAStats from "../../components/agent/AgentSLAStats";
import AgentRecentTickets from "../../components/agent/AgentRecentTickets";
import { getAgentDashboard } from "../../api/dashboardApi";

const agentNavItems = [
  { to: "/agent/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/agent/queue", label: "Ticket Queue", icon: "view_list" },
  { to: "/agent/escalated", label: "Escalated", icon: "priority_high" },
];

const AgentDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAgentDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load agent dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <DashboardLayout title="Agent Dashboard" navItems={agentNavItems}>
      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-on-surface-variant">
          Loading dashboard...
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-4 font-medium text-red-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <AgentMetricCard
              title="Assigned Tickets"
              value={dashboard.assigned_tickets}
              icon="assignment_ind"
              subtitle="total"
            />

            <AgentMetricCard
              title="In Progress"
              value={dashboard.in_progress_tickets}
              icon="pending_actions"
              subtitle="active"
            />

            <AgentMetricCard
              title="Escalated"
              value={dashboard.escalated_tickets}
              icon="priority_high"
              subtitle="needs review"
              highlight
            />

            <AgentMetricCard
              title="Average Rating"
              value={dashboard.average_rating}
              icon="star"
              subtitle={`${dashboard.total_feedbacks} reviews`}
            />
          </section>

          <AgentSLAStats dashboard={dashboard} />

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2 rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  insights
                </span>
                <h2 className="text-xl font-bold text-on-surface">
                  Priority Overview
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl bg-red-50 p-5 text-red-700">
                  <p className="text-sm font-bold">High Priority</p>
                  <p className="mt-2 text-4xl font-bold">
                    {dashboard.high_priority_tickets}
                  </p>
                </div>

                <div className="rounded-xl bg-yellow-50 p-5 text-yellow-700">
                  <p className="text-sm font-bold">Medium Priority</p>
                  <p className="mt-2 text-4xl font-bold">
                    {dashboard.medium_priority_tickets}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-5 text-green-700">
                  <p className="text-sm font-bold">Low Priority</p>
                  <p className="mt-2 text-4xl font-bold">
                    {dashboard.low_priority_tickets}
                  </p>
                </div>
              </div>
            </div>

            <AgentRecentTickets tickets={dashboard.recent_assigned_tickets} />
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AgentDashboard;