import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import NotFound from "../pages/NotFound";

import UserTicketPage from "../pages/user/UserTicketPage";

import AgentDashboard from "../pages/agent/AgentDashboard";
import AgentQueuePage from "../pages/agent/AgentQueuePage";
import AgentTicketWorkspace from "../pages/agent/AgentTicketWorkspace";

import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminAgentsPage from "../pages/admin/AdminAgentsPage";
import AdminFAQPage from "../pages/admin/AdminFAQPage";
import AdminKBPage from "../pages/admin/AdminKBPage";
import AdminMissingKBPage from "../pages/admin/AdminMissingKBPage";
import AdminFeedbackPage from "../pages/admin/AdminFeedbackPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/agent" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/user/tickets"
        element={
          <ProtectedRoute allowedRoles={["user"]}>
            <UserTicketPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/agent/dashboard"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/agent/queue"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentQueuePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/agent/escalated"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentQueuePage mode="escalated" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/agent/tickets/:ticketId"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentTicketWorkspace />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/agents"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminAgentsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/faqs"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminFAQPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/kb"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminKBPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/missing-kb"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminMissingKBPage />
          </ProtectedRoute>
        }
      />
      <Route
    path="/admin/feedback"
    element={
      <ProtectedRoute allowedRoles={["admin"]}>
        <AdminFeedbackPage />
      </ProtectedRoute>
    }
  />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;