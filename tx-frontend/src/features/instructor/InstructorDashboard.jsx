import React, { useState, useEffect } from "react";
import {
  Activity,
  Award,
  BookOpen,
  ClipboardCheck,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Radio,
  Settings as SettingsIcon,
  Star,
  Users
} from "lucide-react";
import "./styles.css";

import { Sidebar } from "./common/Sidebar";
import { InstructorTopbar } from "./components/InstructorTopbar";
import { InstructorContentDispatcher } from "./components/InstructorContentDispatcher";
import { useInstructorProfile } from "./hooks/useInstructorProfile";
import { useInstructorBatches } from "./hooks/useInstructorBatches";
import { useAssignedCourses } from "./hooks/useAssignedCourses";
import { useAuth } from "../../shared/authContext.jsx";

export function InstructorDashboard() {
  const { logout } = useAuth();
  const [page, setPage] = useState("Dashboard");
  const [assessmentSubView, setAssessmentSubView] = useState("hub");
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { profile, handleUpdateProfile } = useInstructorProfile();

  const batchesState = useInstructorBatches();
  const { batches, batchAssessments } = batchesState;
  // Courses are created and assigned by an admin.
  const courses = useAssignedCourses();

  const navConfig = [
    {
      group: "TEACH & CURRICULUM",
      items: [
        { name: "Dashboard", icon: LayoutDashboard },
        { name: "My Courses", icon: BookOpen },
        { name: "Batches", icon: Layers, badge: batches.length, badgeTone: "neutral" }
      ]
    },
    {
      group: "STUDENTS & GRADING",
      items: [
        { name: "Learners", icon: Users },
        {
          name: "Assessment & Evaluation",
          icon: ClipboardCheck,
          badge: batchAssessments.length || undefined,
          badgeTone: "blue"
        },
        { name: "Live Sessions", icon: Radio },
        { name: "Certificates", icon: Award }
      ]
    },
    {
      group: "COMMUNITY & INSIGHTS",
      items: [
        { name: "Q&A Forum", icon: HelpCircle },
        { name: "Reviews", icon: Star },
        { name: "Analytics", icon: Activity },
        { name: "Settings", icon: SettingsIcon }
      ]
    }
  ];

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `Pathwing Instructor Console · ${page}`;
    return () => {
      document.title = previousTitle;
    };
  }, [page]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileNav(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileNav ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNav]);

  const handleLogout = () => logout("/");

  const handleNavigate = (targetPage) => {
    if (targetPage === "Assessment") {
      setPage("Assessment & Evaluation");
      setAssessmentSubView("assessments");
    } else if (targetPage === "Assessment & Evaluation") {
      setPage("Assessment & Evaluation");
      setAssessmentSubView("hub");
    } else {
      setPage(targetPage);
    }
    setMobileNav(false);
  };

  return (
    <div className="instructor-app-shell blue-white-theme">
      <div className="ambient-glow-orb glow-orb-1" aria-hidden="true" />
      <div className="ambient-glow-orb glow-orb-2" aria-hidden="true" />
      <div className="ambient-glow-orb glow-orb-3" aria-hidden="true" />

      <InstructorTopbar mobileNav={mobileNav} setMobileNav={setMobileNav} />

      <div className="instructor-layout">
        <Sidebar
          navConfig={navConfig}
          page={page}
          onNavigate={handleNavigate}
          mobileNav={mobileNav}
          setMobileNav={setMobileNav}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          instructorProfile={profile}
          onLogout={handleLogout}
        />

        <InstructorContentDispatcher
          {...batchesState}
          page={page}
          profile={profile}
          courses={courses}
          assessmentSubView={assessmentSubView}
          setAssessmentSubView={setAssessmentSubView}
          handleNavigate={handleNavigate}
          handleUpdateProfile={handleUpdateProfile}
        />
      </div>
    </div>
  );
}

export default InstructorDashboard;
