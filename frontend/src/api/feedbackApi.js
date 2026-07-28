import axiosInstance from "./axiosInstance";

export const submitTicketFeedback = async (ticketId, payload) => {
  const response = await axiosInstance.post(
    `/api/feedback/ticket/${ticketId}`,
    payload
  );
  return response.data;
};

export const getMyFeedbacks = async () => {
  const response = await axiosInstance.get("/api/feedback/my");
  return response.data;
};

export const getAgentMyFeedbacks = async () => {
  const response = await axiosInstance.get("/api/feedback/agent/my");
  return response.data;
};

export const getAllFeedbacksAdmin = async () => {
  const response = await axiosInstance.get("/api/feedback/admin/all");
  return response.data;
};

export const getAgentRatingsAdmin = async () => {
  const response = await axiosInstance.get("/api/feedback/admin/agent-ratings");
  return response.data;
};

export const getFeedbackSummaryAdmin = async () => {
  const response = await axiosInstance.get("/api/feedback/admin/summary");
  return response.data;
};

export const getLowRatingFeedbacksAdmin = async () => {
  const response = await axiosInstance.get("/api/feedback/admin/low-ratings");
  return response.data;
};