import { apiRequest } from "../../../shared/apiClient.js";

const PATH = "/auth/management/instructors/";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/** API account -> the card shape this screen renders. Blank means not provided. */
export const toInstructorCard = ({ user, profile }) => ({
  id: user.id,
  name: profile?.full_name || user.email,
  email: user.email,
  role: profile?.designation || "Instructor",
  organization: profile?.organization || "—",
  domain: profile?.department || "—",
  specialization: profile?.specialization || "—",
  phone: profile?.phone || "—",
  city: profile?.city || "—",
  bio: profile?.bio || "No biography added.",
  status: user.is_active ? "Active" : "Inactive",
  joinedDate: formatDate(user.created_at),
  // No courses or learners are stored yet, so there is nothing to count.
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
  apiRequest(`${PATH}${id}/password/`, { method: "POST", body: { password } });

export const deleteInstructor = (id) => apiRequest(`${PATH}${id}/`, { method: "DELETE" });
