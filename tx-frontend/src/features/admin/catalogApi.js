/** Courses and events live in the backend; these are the only calls that touch them. */
import { apiRequest } from "../../shared/apiClient.js";

const resource = (path) => ({
  list: () => apiRequest(path),
  create: (data) => apiRequest(path, { method: "POST", body: data }),
  update: (id, data) => apiRequest(`${path}${id}/`, { method: "PATCH", body: data }),
  remove: (id) => apiRequest(`${path}${id}/`, { method: "DELETE" }),
});

export const coursesApi = resource("/courses/");
export const eventsApi = resource("/events/");
