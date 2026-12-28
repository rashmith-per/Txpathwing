import React, { useState } from "react";
import {
  LayoutGrid,
  Layers,
  GraduationCap,
  Users,
  BookOpen,
  Calendar,
  CheckCircle,
  Award,
  Briefcase,
  FileText,
} from "lucide-react";
import PortalDashboardLayout from "../PortalDashboardLayout/PortalDashboardLayout";
import InstOverviewModule from "./InstOverviewModule";
import InstDepartmentsModule from "./InstDepartmentsModule";
import InstStudentsFacultyModule from "./InstStudentsFacultyModule";
import InstCoursesBatchesModule from "./InstCoursesBatchesModule";
import InstAttendanceProgramsModule from "./InstAttendanceProgramsModule";
import InstPlacementsReportsSettingsModule from "./InstPlacementsReportsSettingsModule";
import { getActivePortalUser } from "../../auth/services/portalAuth/portalStorage";
import "./PortalInstitutionDashboard.css";

const INSTITUTION_NAV_MODULES = [
  { id: "Overview", label: "Dashboard Overview", icon: LayoutGrid },
  { id: "Departments", label: "Departments", icon: Layers, badge: "8" },
  { id: "Students", label: "Students", icon: GraduationCap, badge: "3.4k" },
  { id: "Faculty", label: "Faculty", icon: Users, badge: "142" },
  { id: "Courses", label: "Courses", icon: BookOpen, badge: "64" },
  { id: "Batches", label: "Batches", icon: Calendar },
  { id: "Attendance", label: "Attendance", icon: CheckCircle },
  { id: "Programs", label: "Academic Programs", icon: Award },
  { id: "Placements", label: "Placements", icon: Briefcase, badge: "91%" },
  { id: "Reports", label: "Reports", icon: FileText },
];

export default function PortalInstitutionDashboard() {
  const [activeModule, setActiveModule] = useState("Overview");
  const [search, setSearch] = useState("");
  const user = getActivePortalUser() || {
    username: "Administrator",
    entityName: "ABC Engineering College",
    category: "institution",
    categoryTitle: "Institution",
    email: "admin@institution.edu",
    logo: localStorage.getItem("institutionLogo") || localStorage.getItem("userLogo") || "",
  };

  const moduleViews = {
    Overview: () => <InstOverviewModule user={user} onNavigate={setActiveModule} />,
    Departments: () => <InstDepartmentsModule search={search} />,
    Students: () => <InstStudentsFacultyModule mode="students" search={search} />,
    Faculty: () => <InstStudentsFacultyModule mode="faculty" search={search} />,
    Courses: () => <InstCoursesBatchesModule mode="courses" search={search} />,
    Batches: () => <InstCoursesBatchesModule mode="batches" search={search} />,
    Attendance: () => <InstAttendanceProgramsModule mode="attendance" search={search} />,
    Programs: () => <InstAttendanceProgramsModule mode="programs" search={search} />,
    Placements: () => <InstPlacementsReportsSettingsModule mode="placements" user={user} search={search} />,
    Reports: () => <InstPlacementsReportsSettingsModule mode="reports" user={user} search={search} />,
    Settings: () => <InstPlacementsReportsSettingsModule mode="settings" user={user} search={search} />,
  };

  const renderModuleContent = () =>
    Object.hasOwn(moduleViews, activeModule)
      ? moduleViews[activeModule]()
      : <InstOverviewModule user={user} onNavigate={setActiveModule} />;

  return (
    <PortalDashboardLayout
      user={user}
      category={user?.category || "institution"}
      modules={INSTITUTION_NAV_MODULES}
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      search={search}
      onSearchChange={setSearch}
    >
      {renderModuleContent()}
    </PortalDashboardLayout>
  );
}
