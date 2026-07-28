import axiosInstance from "./axiosInstance";

export const getUserDashboard = async () => {
  const response = await axiosInstance.get("/api/dashboard/user");
  return response.data;
};

export const getAgentDashboard = async () => {
  const response = await axiosInstance.get("/api/dashboard/agent");
  return response.data;
};

export const getAdminDashboard = async () => {
  const response = await axiosInstance.get("/api/dashboard/admin");
  return response.data;
};