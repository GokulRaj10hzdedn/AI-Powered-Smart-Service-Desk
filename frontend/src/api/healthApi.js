import axiosInstance from "./axiosInstance";

export const checkBackendHealth = async () => {
  const response = await axiosInstance.get("/api/health/");
  return response.data;
};