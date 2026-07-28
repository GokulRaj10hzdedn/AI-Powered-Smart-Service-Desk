import axiosInstance from "./axiosInstance";

export const createTicket = async (payload) => {
  const response = await axiosInstance.post("/api/tickets/", payload);
  return response.data;
};

export const getMyTickets = async () => {
  const response = await axiosInstance.get("/api/tickets/my");
  return response.data;
};

export const getTicketDetail = async (ticketId) => {
  const response = await axiosInstance.get(`/api/tickets/${ticketId}`);
  return response.data;
};

export const replyToTicket = async (ticketId, message) => {
  const response = await axiosInstance.post(`/api/tickets/${ticketId}/reply`, {
    message,
  });
  return response.data;
};

export const checkDuplicateTicket = async (payload) => {
  const response = await axiosInstance.post("/api/tickets/check-duplicate", payload);
  return response.data;
};

export const updateTicketStatus = async (ticketId, status) => {
  const response = await axiosInstance.patch(`/api/tickets/${ticketId}/status`, {
    status,
  });
  return response.data;
};

export const addInternalNote = async (ticketId, message) => {
  const response = await axiosInstance.post(`/api/tickets/${ticketId}/internal-note`, {
    message,
  });
  return response.data;
};

export const escalateTicket = async (ticketId, payload) => {
  const response = await axiosInstance.patch(`/api/tickets/${ticketId}/escalate`, payload);
  return response.data;
};