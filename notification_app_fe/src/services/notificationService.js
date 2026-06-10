import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

export async function fetchNotifications({ page = 1, limit = 20, notification_type } = {}) {
  const params = { page, limit };
  if (notification_type && notification_type !== "All") {
    params.notification_type = notification_type;
  }
  const response = await api.get("/notifications", { params });
  return response.data;
}

export async function fetchPriorityNotifications(n = 10) {
  const response = await api.get("/notifications/priority", { params: { n } });
  return response.data;
}
