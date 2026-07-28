import DashboardLayout from "../../components/common/DashboardLayout";
import KBManagement from "../../components/admin/KBManagement";

const adminNavItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/admin/users", label: "Users", icon: "group" },
  { to: "/admin/agents", label: "Agents", icon: "support_agent" },
  { to: "/admin/faqs", label: "FAQs", icon: "help" },
  { to: "/admin/kb", label: "Knowledge Base", icon: "library_books" },
  { to: "/admin/missing-kb", label: "Missing KB", icon: "travel_explore" },
  { to: "/admin/feedback", label: "Feedback", icon: "rate_review" },
];

const AdminKBPage = () => {
  return (
    <DashboardLayout title="Knowledge Base Management" navItems={adminNavItems}>
      <KBManagement />
    </DashboardLayout>
  );
};

export default AdminKBPage;