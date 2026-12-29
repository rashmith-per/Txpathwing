import { apiRequest } from "../../../shared/apiClient.js";

const BASE = "/hackathon/registrations/";

export const createRegistration = (body) => apiRequest(BASE, { method: "POST", body });
export const updateRegistration = (id, body) => apiRequest(`${BASE}${id}/`, { method: "PATCH", body });
export const submitRegistration = (id) => apiRequest(`${BASE}${id}/submit/`, { method: "POST" });
