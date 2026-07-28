import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import AdminMetricCard from "../../components/admin/AdminMetricCard";
import AgentPerformanceTable from "../../components/admin/AgentPerformanceTable";
import { getAdminDashboard } from "../../api/dashboardApi";

const adminNavItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/admin/users", label: "Users", icon: "group" },
  { to: "/admin/agents", label: "Agents", icon: "support_agent" },
  { to: "/admin/faqs", label: "FAQs", icon: "help" },
  { to: "/admin/kb", label: "Knowledge Base", icon: "library_books" },
  { to: "/admin/missing-kb", label: "Missing KB", icon: "travel_explore" },
  { to: "/admin/feedback", label: "Feedback", icon: "rate_review" },
];

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load admin dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <DashboardLayout title="Admin Dashboard" navItems={adminNavItems}>
      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-on-surface-variant">
          Loading admin dashboard...
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-4 font-medium text-red-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <AdminMetricCard
              title="Total Tickets"
              value={dashboard.total_tickets}
              icon="confirmation_number"
              subtitle="all support requests"
            />

            <AdminMetricCard
              title="Open Tickets"
              value={dashboard.open_tickets + dashboard.assigned_tickets + dashboard.in_progress_tickets}
              icon="pending_actions"
              tone="blue"
              subtitle="active workload"
            />

            <AdminMetricCard
              title="SLA Breached"
              value={dashboard.sla_breached}
              icon="error"
              tone="red"
              subtitle="needs action"
            />

            <AdminMetricCard
              title="Average Rating"
              value={dashboard.average_rating}
              icon="star"
              tone="green"
              subtitle={`${dashboard.total_feedbacks} feedbacks`}
            />
          </section>

          <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <AdminMetricCard
              title="Users"
              value={dashboard.total_users}
              icon="group"
            />

            <AdminMetricCard
              title="Agents"
              value={dashboard.total_agents}
              icon="support_agent"
            />

            <AdminMetricCard
              title="Missing KB Topics"
              value={dashboard.open_missing_kb_topics}
              icon="travel_explore"
              tone="yellow"
            />
          </section>

          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-xl font-bold text-primary">
                Department Tickets
              </h2>

              <div className="space-y-3">
                {dashboard.department_ticket_counts.map((item) => (
                  <div
                    key={item.department}
                    className="rounded-lg bg-surface-container-low p-4"
                  >
                    <div className="flex justify-between">
                      <span className="font-bold text-on-surface">
                        {item.department}
                      </span>
                      <span className="font-bold text-primary">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-xl font-bold text-primary">
                Priority Tickets
              </h2>

              <div className="space-y-3">
                {dashboard.priority_ticket_counts.map((item) => (
                  <div
                    key={item.priority}
                    className="rounded-lg bg-surface-container-low p-4"
                  >
                    <div className="flex justify-between">
                      <span className="font-bold text-on-surface">
                        {item.priority}
                      </span>
                      <span className="font-bold text-primary">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-outline-variant/30 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-xl font-bold text-primary">
                KB Status
              </h2>

              <div className="space-y-3">
                <div className="rounded-lg bg-surface-container-low p-4">
                  <div className="flex justify-between">
                    <span className="font-bold">FAQs</span>
                    <span className="font-bold text-primary">
                      {dashboard.total_faqs}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg bg-surface-container-low p-4">
                  <div className="flex justify-between">
                    <span className="font-bold">KB Documents</span>
                    <span className="font-bold text-primary">
                      {dashboard.total_kb_documents}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg bg-surface-container-low p-4">
                  <div className="flex justify-between">
                    <span className="font-bold">Missing Topics</span>
                    <span className="font-bold text-primary">
                      {dashboard.open_missing_kb_topics}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <AgentPerformanceTable agents={dashboard.agent_performance} />
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;