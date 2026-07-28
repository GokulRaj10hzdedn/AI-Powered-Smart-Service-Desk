import axiosInstance from "./axiosInstance";

export const getAdminManagementSummary = async () => {
  const response = await axiosInstance.get("/api/admin-management/summary");
  return response.data;
};

export const getAdminUsers = async () => {
  const response = await axiosInstance.get("/api/admin-management/users");
  return response.data;
};

export const searchAdminUsers = async (query) => {
  const response = await axiosInstance.get(
    `/api/admin-management/users/search?q=${encodeURIComponent(query)}`
  );
  return response.data;
};

export const updateUserStatus = async (userId, isActive) => {
  const response = await axiosInstance.patch(
    `/api/admin-management/users/${userId}/status`,
    { is_active: isActive }
  );
  return response.data;
};

export const getUserTicketHistory = async (userId) => {
  const response = await axiosInstance.get(
    `/api/admin-management/users/${userId}/tickets`
  );
  return response.data;
};

export const getAdminAgents = async () => {
  const response = await axiosInstance.get("/api/admin-management/agents");
  return response.data;
};

export const searchAdminAgents = async (query) => {
  const response = await axiosInstance.get(
    `/api/admin-management/agents/search?q=${encodeURIComponent(query)}`
  );
  return response.data;
};

export const updateAgent = async (agentId, payload) => {
  const response = await axiosInstance.patch(
    `/api/admin-management/agents/${agentId}`,
    payload
  );
  return response.data;
};

export const getAgentWorkload = async (agentId) => {
  const response = await axiosInstance.get(
    `/api/admin-management/agents/${agentId}/workload`
  );
  return response.data;
};

export const getAllAgentWorkloads = async () => {
  const response = await axiosInstance.get(
    "/api/admin-management/agents-workload"
  );
  return response.data;
};

export const getAdmins = async () => {
  const response = await axiosInstance.get("/api/admin-management/admins");
  return response.data;
};