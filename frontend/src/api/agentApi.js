import axiosInstance from "./axiosInstance";

export const getAgentAssignedTickets = async () => {
  const response = await axiosInstance.get("/api/tickets/agent/assigned");
  return response.data;
};

export const getAgentDepartmentQueue = async () => {
  const response = await axiosInstance.get("/api/tickets/agent/queue");
  return response.data;
};

export const getAgentUnassignedTickets = async () => {
  const response = await axiosInstance.get("/api/tickets/agent/unassigned");
  return response.data;
};

export const getAgentQueueStats = async () => {
  const response = await axiosInstance.get("/api/tickets/agent/queue-stats");
  return response.data;
};

export const claimTicket = async (ticketId) => {
  const response = await axiosInstance.patch(`/api/tickets/agent/claim/${ticketId}`);
  return response.data;
};

export const getAgentEscalatedTickets = async () => {
  const response = await axiosInstance.get("/api/tickets/agent/escalated");
  return response.data;
};

export const getTicketDetail = async (ticketId) => {
  const response = await axiosInstance.get(`/api/tickets/${ticketId}`);
  return response.data;
};