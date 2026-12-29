import { UserCheck } from "lucide-react";
import PageHeading from "../Layout/PageHeading.jsx";

export default function StaffPlaceholder() {
  return (
    <>
      <PageHeading eyebrow="PEOPLE · STAFF" title="Staff Management" description="This page is being planned." />
      <section className="panel table-empty" style={{ padding: "48px", textAlign: "center" }}>
        <UserCheck size={28} />
        <p>Nothing here yet.</p>
      </section>
    </>
  );
}
