import axiosInstance from "./axiosInstance";

export const askKnowledgeBase = async (question) => {
  const response = await axiosInstance.post("/api/kb/ask", {
    question,
  });

  return response.data;
};

export const uploadKBDocument = async ({ title, department, file }) => {
  const formData = new FormData();

  formData.append("title", title);
  formData.append("department", department);
  formData.append("file", file);

  const response = await axiosInstance.post("/api/kb/admin/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const getKBDocuments = async () => {
  const response = await axiosInstance.get("/api/kb/admin/documents");
  return response.data;
};

export const deleteKBDocument = async (documentId) => {
  const response = await axiosInstance.delete(
    `/api/kb/admin/documents/${documentId}`
  );
  return response.data;
};

export const rebuildKBVectorStore = async () => {
  const response = await axiosInstance.post("/api/kb/admin/rebuild-vector-store");
  return response.data;
};