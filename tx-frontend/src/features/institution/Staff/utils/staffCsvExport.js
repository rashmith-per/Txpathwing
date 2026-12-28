/** Builds the CSV for the given staff rows and starts the browser download. */
export function downloadStaffCsv(staff) {
  const headers = [
    "Staff ID",
    "Full Name",
    "Email",
    "Phone",
    "Department",
    "Designation",
    "Employment Type",
    "Category",
    "Joining Date",
    "Status",
    "Role",
  ];

  const csvRows = [
    headers.join(","),
    ...staff.map((s) =>
      [
        `"${s.staffId}"`,
        `"${s.name}"`,
        `"${s.email}"`,
        `"${s.phone}"`,
        `"${s.department}"`,
        `"${s.designation}"`,
        `"${s.employmentType}"`,
        `"${s.category}"`,
        `"${s.joiningDate}"`,
        `"${s.status}"`,
        `"${s.roleName || s.role}"`,
      ].join(",")
    ),
  ];

  const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `KITS_Warangal_Staff_Registry_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
