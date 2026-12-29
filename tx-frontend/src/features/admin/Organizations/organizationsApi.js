import { apiRequest } from "../../../shared/apiClient.js";

const titleCase = (value) => (value ? value[0].toUpperCase() + value.slice(1) : "—");

const toRow = ({ user, profile }) => ({
  id: user.id,
  name: profile?.entity_name || user.email,
  contact: profile?.contact_name || "—",
  email: user.email,
  category: titleCase(profile?.category),
  logo: profile?.logo_url || "",
  status: user.is_active ? "Active" : "Inactive",
  joinedDate: new Date(user.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
});

export const listOrganizations = async () => (await apiRequest("/auth/management/organizations/")).map(toRow);
