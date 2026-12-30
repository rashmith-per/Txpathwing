import { ProfilePage } from "../../../shared/profile/ProfilePage.jsx";
import { FIELD_RULES } from "../../../shared/fieldRules";

const FIELDS = [
  { name: "full_name", label: "Full name", input: { ...FIELD_RULES.personName, required: true } },
  { name: "phone", label: "Phone number", input: FIELD_RULES.phone },
  { name: "designation", label: "Designation", input: FIELD_RULES.title },
  { name: "department", label: "Department", input: FIELD_RULES.orgName },
  { name: "organization", label: "College / organization", input: FIELD_RULES.orgName },
  { name: "specialization", label: "Specialization", input: { maxLength: 200 } },
  { name: "city", label: "City", input: FIELD_RULES.place },
  { name: "bio", label: "About me", multiline: true, input: { maxLength: 2000 } },
];

export function InstructorProfile() {
  return <ProfilePage role="instructor" fields={FIELDS} />;
}
