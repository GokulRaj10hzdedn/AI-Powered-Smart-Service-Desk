import { useEffect, useState } from "react";
import DashboardLayout from "../../components/common/DashboardLayout";
import UserManagementTable from "../../components/admin/UserManagementTable";
import { getAdminUsers } from "../../api/adminApi";

const adminNavItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/admin/users", label: "Users", icon: "group" },
  { to: "/admin/agents", label: "Agents", icon: "support_agent" },
  { to: "/admin/faqs", label: "FAQs", icon: "help" },
  { to: "/admin/kb", label: "Knowledge Base", icon: "library_books" },
  { to: "/admin/missing-kb", label: "Missing KB", icon: "travel_explore" },
  { to: "/admin/feedback", label: "Feedback", icon: "rate_review" },
];

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);

  const loadUsers = async () => {
    const data = await getAdminUsers();
    setUsers(data);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <DashboardLayout title="User Management" navItems={adminNavItems}>
      <UserManagementTable users={users} onRefresh={loadUsers} />
    </DashboardLayout>
  );
};

export default AdminUsersPage;