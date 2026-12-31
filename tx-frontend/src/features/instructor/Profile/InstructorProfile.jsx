import { ProfilePage } from "../../../shared/profile/ProfilePage.jsx";
import { getUser } from "../../../shared/session.js";
import { FIELD_RULES } from "../../../shared/fieldRules";

// The admin sets the rest when creating the account: only the name and picture can be changed here.
const FIELDS = [
  { name: "full_name", label: "Full name", input: { ...FIELD_RULES.personName, required: true } },
  { name: "phone", label: "Phone number", locked: true },
  { name: "designation", label: "Designation", locked: true },
  { name: "department", label: "Department", locked: true },
  { name: "organization", label: "College / organization", locked: true },
  { name: "specialization", label: "Specialization", locked: true },
  { name: "city", label: "City", locked: true },
  { name: "bio", label: "About me", locked: true, multiline: true },
];

export function InstructorProfile() {
  const user = getUser();
  return <ProfilePage fields={FIELDS} values={{ ...user?.details, ...user }} />;
}
