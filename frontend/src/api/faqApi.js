import axiosInstance from "./axiosInstance";

export const getActiveFAQs = async () => {
  const response = await axiosInstance.get("/api/faqs/");
  return response.data;
};

export const searchFAQs = async (query, department = "") => {
  const params = new URLSearchParams();

  if (query) {
    params.append("q", query);
  }

  if (department) {
    params.append("department", department);
  }

  const response = await axiosInstance.get(`/api/faqs/search?${params.toString()}`);
  return response.data;
};

export const getAllFAQsAdmin = async () => {
  const response = await axiosInstance.get("/api/faqs/admin/all");
  return response.data;
};

export const createFAQ = async (payload) => {
  const response = await axiosInstance.post("/api/faqs/admin", payload);
  return response.data;
};

export const updateFAQ = async (faqId, payload) => {
  const response = await axiosInstance.patch(`/api/faqs/admin/${faqId}`, payload);
  return response.data;
};

export const deleteFAQ = async (faqId) => {
  const response = await axiosInstance.delete(`/api/faqs/admin/${faqId}`);
  return response.data;
};