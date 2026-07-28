import axiosInstance from "./axiosInstance";

export const getNotifications = async () => {
  const response = await axiosInstance.get("/api/notifications/");
  return response.data;
};

export const getUnreadNotificationCount = async () => {
  const response = await axiosInstance.get("/api/notifications/unread-count");
  return response.data;
};

export const markNotificationAsRead = async (notificationId) => {
  const response = await axiosInstance.patch(
    `/api/notifications/${notificationId}/read`
  );
  return response.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await axiosInstance.patch("/api/notifications/read-all");
  return response.data;
};

export const deleteNotification = async (notificationId) => {
  const response = await axiosInstance.delete(
    `/api/notifications/${notificationId}`
  );
  return response.data;
};