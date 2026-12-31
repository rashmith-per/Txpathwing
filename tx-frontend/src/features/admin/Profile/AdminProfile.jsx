import { ProfilePage } from "../../../shared/profile/ProfilePage.jsx";
import { getUser } from "../../../shared/session.js";

// The super admin sets these when creating the account.
const FIELDS = [
  { name: "full_name", label: "Full name", locked: true },
  { name: "email", label: "Email address", locked: true },
  { name: "phone", label: "Phone number", locked: true },
  { name: "public_id", label: "Admin ID", locked: true },
  { name: "organization", label: "Organization", locked: true },
];

export function AdminProfile() {
  return <ProfilePage fields={FIELDS} values={getUser() ?? {}} />;
}
