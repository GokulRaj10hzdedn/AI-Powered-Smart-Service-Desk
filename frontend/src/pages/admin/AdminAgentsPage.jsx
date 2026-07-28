import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import AgentManagementTable from "../../components/admin/AgentManagementTable";
import { getAdminAgents } from "../../api/adminApi";

const adminNavItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/admin/users", label: "Users", icon: "group" },
  { to: "/admin/agents", label: "Agents", icon: "support_agent" },
  { to: "/admin/faqs", label: "FAQs", icon: "help" },
  { to: "/admin/kb", label: "Knowledge Base", icon: "library_books" },
  { to: "/admin/missing-kb", label: "Missing KB", icon: "travel_explore" },
  { to: "/admin/feedback", label: "Feedback", icon: "rate_review" },
];

const AdminAgentsPage = () => {
  const [agents, setAgents] = useState([]);

  const loadAgents = async () => {
    const data = await getAdminAgents();
    setAgents(data);
  };

  useEffect(() => {
    loadAgents();
  }, []);

  return (
    <DashboardLayout title="Agent Management" navItems={adminNavItems}>
      <AgentManagementTable agents={agents} onRefresh={loadAgents} />
    </DashboardLayout>
  );
};

export default AdminAgentsPage;