import axiosInstance from "./axiosInstance";

export const getAllMissingKBTopics = async () => {
  const response = await axiosInstance.get("/api/missing-kb/admin/all");
  return response.data;
};

export const getOpenMissingKBTopics = async () => {
  const response = await axiosInstance.get("/api/missing-kb/admin/open");
  return response.data;
};

export const updateMissingKBStatus = async (topicId, status) => {
  const response = await axiosInstance.patch(
    `/api/missing-kb/admin/${topicId}/status`,
    { status }
  );
  return response.data;
};

export const deleteMissingKBTopic = async (topicId) => {
  const response = await axiosInstance.delete(`/api/missing-kb/admin/${topicId}`);
  return response.data;
};