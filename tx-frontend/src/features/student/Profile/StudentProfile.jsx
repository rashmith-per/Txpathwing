import { ProfilePage } from "../../../shared/profile/ProfilePage.jsx";
import { getUser } from "../../../shared/session.js";
import { FIELD_RULES } from "../../../shared/fieldRules";

const FIELDS = [
  { name: "full_name", label: "Full name", input: { ...FIELD_RULES.personName, required: true } },
  { name: "phone", label: "Phone number", input: FIELD_RULES.phone },
  // Other colleges' events depend on it, so it can be filled in once.
  { name: "college", label: "College / organization", input: FIELD_RULES.orgName, fixedOnceSet: true },
  { name: "graduation_year", label: "Graduation year", number: true, input: { type: "number", min: 1950, max: 2100 } },
];

export default function StudentProfile() {
  const user = getUser();
  return <ProfilePage fields={FIELDS} values={{ ...user, college: user?.organization }} />;
}
