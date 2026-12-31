import { apiRequest } from "../../../shared/apiClient.js";

const PATH = "/admin/instructors/";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/** API account -> the card shape this screen renders. */
export const toInstructorCard = (user) => ({
  id: user.id,
  name: user.full_name,
  email: user.email,
  publicId: user.public_id,
  role: user.details.designation || "Instructor",
  organization: user.organization,
  domain: user.details.department || "—",
  specialization: user.details.specialization || "—",
  phone: user.phone || "—",
  city: user.details.city || "—",
  bio: user.details.bio || "No biography added.",
  status: user.is_active ? "Active" : "Inactive",
  joinedDate: formatDate(user.created_at),
  // Courses and learners are not stored yet, so there is nothing to count.
  rating: null,
  studentsCount: 0,
  coursesCount: 0,
  qualifications: [],
});

export const listInstructors = async () => (await apiRequest(PATH)).map(toInstructorCard);
export const createInstructor = async (account) =>
  toInstructorCard(await apiRequest(PATH, { method: "POST", body: account }));
export const setInstructorActive = async (id, isActive) =>
  toInstructorCard(await apiRequest(`${PATH}${id}/`, { method: "PATCH", body: { is_active: isActive } }));
export const setInstructorPassword = (id, password) =>
  apiRequest(`${PATH}${id}/`, { method: "PATCH", body: { password } });
export const deleteInstructor = (id) => apiRequest(`${PATH}${id}/`, { method: "DELETE" });
