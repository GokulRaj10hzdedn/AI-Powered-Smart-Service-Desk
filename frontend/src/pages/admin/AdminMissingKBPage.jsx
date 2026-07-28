import DashboardLayout from "../../components/common/DashboardLayout";
import MissingKBManagement from "../../components/admin/MissingKBManagement";

const adminNavItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/admin/users", label: "Users", icon: "group" },
  { to: "/admin/agents", label: "Agents", icon: "support_agent" },
  { to: "/admin/faqs", label: "FAQs", icon: "help" },
  { to: "/admin/kb", label: "Knowledge Base", icon: "library_books" },
  { to: "/admin/missing-kb", label: "Missing KB", icon: "travel_explore" },
  { to: "/admin/feedback", label: "Feedback", icon: "rate_review" },
];

const AdminMissingKBPage = () => {
  return (
    <DashboardLayout title="Missing KB Topics" navItems={adminNavItems}>
      <MissingKBManagement />
    </DashboardLayout>
  );
};

export default AdminMissingKBPage;