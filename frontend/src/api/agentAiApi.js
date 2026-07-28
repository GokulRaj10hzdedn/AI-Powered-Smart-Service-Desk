import axiosInstance from "./axiosInstance";

export const getAgentAISummary = async (ticketId) => {
  const response = await axiosInstance.get(`/api/agent-ai/${ticketId}/summary`);
  return response.data;
};

export const getAgentAIReplySuggestion = async (ticketId) => {
  const response = await axiosInstance.get(`/api/agent-ai/${ticketId}/reply-suggestion`);
  return response.data;
};

export const getAgentAIEscalationSuggestion = async (ticketId) => {
  const response = await axiosInstance.get(`/api/agent-ai/${ticketId}/escalation-suggestion`);
  return response.data;
};

export const getAgentAIClosureRecommendation = async (ticketId) => {
  const response = await axiosInstance.get(`/api/agent-ai/${ticketId}/closure-recommendation`);
  return response.data;
};

export const getFullAgentAssistant = async (ticketId) => {
  const response = await axiosInstance.get(`/api/agent-ai/${ticketId}/full`);
  return response.data;
};