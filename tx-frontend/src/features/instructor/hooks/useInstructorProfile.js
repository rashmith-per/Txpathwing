import { useState } from "react";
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
  // Edits made on the Settings screen; they are not saved to the server yet.
  const [edits, setEdits] = useState({});
  const name = account?.full_name || user?.email.split("@")[0] || "";
  const profile = {
    name,
    email: user?.email ?? "",
    title: account?.designation || "Instructor",
    department: account?.department || "",
    organization: account?.organization || "",
    avatarInitials: initialsOf(name),
    ...edits,
  };

  return { profile, handleUpdateProfile: (fields) => setEdits((prev) => ({ ...prev, ...fields })) };
}
