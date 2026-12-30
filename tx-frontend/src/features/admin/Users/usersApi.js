import { apiRequest } from "../../../shared/apiClient.js";

const ROLE_LABELS = { admin: "Admin", instructor: "Instructor", student: "Student" };

const toRow = ({ user, profile }) => ({
  id: user.id,
  name: profile?.full_name || user.email,
  email: user.email,
  role: ROLE_LABELS[user.role] ?? user.role,
  phone: profile?.phone || "—",
  department: profile?.department || "—",
  designation: profile?.designation || "—",
  city: profile?.city || "—",
  college: profile?.college || "—",
  graduationYear: profile?.graduation_year || "—",
  status: user.is_active ? "Active" : "Inactive",
  joinedDate: new Date(user.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
});

export const listManagementUsers = async () => (await apiRequest("/auth/management/users/")).map(toRow);

export const setStudentActive = async (id, isActive) =>
  toRow(await apiRequest(`/auth/management/students/${id}/`, { method: "PATCH", body: { is_active: isActive } }));
