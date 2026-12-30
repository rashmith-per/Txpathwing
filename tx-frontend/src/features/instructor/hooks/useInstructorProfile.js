import { useAuth } from "../../../shared/authContext.jsx";

const initialsOf = (name) =>
  name
    .replace(/Dr\.\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export function useInstructorProfile() {
  const { user, profile: account } = useAuth();
  const name = account?.full_name || user?.email.split("@")[0] || "";
  const profile = {
    name,
    email: user?.email ?? "",
    title: account?.designation || "Instructor",
    department: account?.department || "",
    organization: account?.organization || "",
    avatarInitials: initialsOf(name),
  };

  return { profile };
}
