import axiosInstance from "./axiosInstance";

export const registerUser = async (payload) => {
  const response = await axiosInstance.post("/api/auth/register", payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await axiosInstance.post("/api/auth/login", payload);
  return response.data;
};

export const getMyProfile = async () => {
  const response = await axiosInstance.get("/api/auth/me");
  return response.data;
};