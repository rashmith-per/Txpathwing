import { getUser } from "../../../shared/session.js";

export function useInstructorProfile() {
  const user = getUser();
  const name = user?.full_name ?? "Instructor";

  return {
    profile: {
      name,
      email: user?.email ?? "",
      title: user?.details?.designation || "Instructor",
      department: user?.details?.department ?? "",
      organization: user?.organization ?? "",
      avatarInitials: name.split(" ").filter(Boolean).map((word) => word[0]).join("").slice(0, 2).toUpperCase(),
    },
  };
}
