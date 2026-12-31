import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { studentStorage } from "./services/studentStorage";
import { useStudentCourses } from "./hooks/useStudentCourses";
import { useStudentStats } from "./hooks/useStudentStats";

import DashboardSidebar from "./Overview/components/DashboardSidebar";
import DashboardHeader from "./Overview/components/DashboardHeader";
import DashboardOverviewTab from "./Overview/components/DashboardOverviewTab";
import AIAssistantTab from "./Overview/components/AIAssistantTab";
import CodingLabTab from "./Overview/components/CodingLabTab";
import CareersTab from "./Overview/components/CareersTab";
import LeaderboardTab from "./Overview/components/LeaderboardTab";

import MyCourses from "./MyCourses/MyCourses";
import ExploreCourses from "./ExploreCourses/ExploreCourses";
import StudentEvents from "./Events/StudentEvents";
import StudentBlogs from "./Blogs/StudentBlogs";
import StudentOpenings from "./Openings/StudentOpenings";
import StudentProfile from "./Profile/StudentProfile";
import Assessments from "./Assessments/Assessments";
import Certificates from "./Certificates/Certificates";
import CartView from "../../shared/cart/CartView.jsx";
import { getUser } from "../../shared/session.js";
import "./styles.css";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [userProfile] = useState(() => {
    const user = getUser();
    return { ...studentStorage.getSession(), name: user?.full_name, email: user?.email };
  });
  const {
    enrollments,
    filteredEnrollments,
    searchQuery,
    setSearchQuery,
  } = useStudentCourses();
  const { activeCoursesCount, streakDays, learningHours } = useStudentStats(enrollments);

  const getInitialTab = useCallback(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes("explore")) return "Explore courses";
    if (path.includes("cart")) return "Cart";
    if (path.includes("events")) return "Events";
    if (path.includes("blogs")) return "Blogs";
    if (path.includes("openings")) return "Openings";
    if (path.includes("profile")) return "Profile";
    if (path.includes("courses")) return "My courses";
    if (path.includes("coding")) return "Coding lab";
    if (path.includes("chat-instructor") || path.includes("instructor") || path.includes("ai-assistant")) return "Chat Instructor";
    if (path.includes("careers")) return "Careers";
    if (path.includes("leaderboard") || path.includes("leaders")) return "Leaderboard";
    if (path.includes("assessments")) return "Assessments";
    if (path.includes("certificates")) return "Certificates";
    return "Dashboard";
  }, [location.pathname]);

  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  
  const [isExamActive, setIsExamActive] = useState(false);
  const isFullscreenExamActive = activeTab === "Assessments" && isExamActive;

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3500);
  }, []);

  useEffect(() => {
    setActiveTab(getInitialTab());
  }, [getInitialTab]);

  const handleTabClick = (tabName) => {
    setIsExamActive(false);
    setActiveTab(tabName);
    const slug = tabName === "Explore courses" ? "explore" : tabName.toLowerCase().replace(/\s+/g, "-");
    navigate(slug === "dashboard" ? "/student/dashboard" : `/student/${slug}`);
  };

  // Courses have no lessons yet, so opening one shows its details.
  const openCourse = (course) => navigate(`/student/explore/${course.course_id}`);

  return (
    <div className={`student-dashboard-layout ${isFullscreenExamActive ? "fullscreen-exam-mode" : ""}`}>
      {toastMessage && (
        <aside className="dashboard-toast-notification">
          <span>{toastMessage}</span>
        </aside>
      )}

      {!isFullscreenExamActive && (
        <DashboardSidebar
          userProfile={userProfile}
          activeTab={activeTab}
          onTabClick={handleTabClick}
          enrollmentsCount={enrollments.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="dashboard-viewport">
        {!isFullscreenExamActive && (
          <DashboardHeader
            activeTab={activeTab}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobile={() => setMobileMenuOpen(true)}
          />
        )}

        <main className="dashboard-content-scroll">
              {activeTab === "Explore courses" && (
                <ExploreCourses
                  courseId={location.pathname.match(/\/explore\/([\w-]+)/)?.[1]}
                  searchQuery={searchQuery}
                  onOpen={(id) => navigate(`/student/explore/${id}`)}
                  onBack={() => navigate("/student/explore")}
                />
              )}

              {activeTab === "Cart" && (
                <CartView onBrowse={() => handleTabClick("Explore courses")} />
              )}

              {activeTab === "Events" && <StudentEvents />}

              {activeTab === "Blogs" && <StudentBlogs />}

              {activeTab === "Profile" && <StudentProfile />}

              {activeTab === "Openings" && <StudentOpenings />}

              {activeTab === "My courses" && (
                <MyCourses onOpenCourseDetails={openCourse} />
              )}

              {(activeTab === "Chat Instructor" || activeTab === "AI assistant") && (
                <AIAssistantTab userName={userProfile.name} />
              )}

              {(activeTab === "Coding lab" || activeTab === "Coding Lab" || activeTab?.toLowerCase().includes("coding")) && (
                <CodingLabTab onOpenSandbox={() => showToast("Launching sandbox environment...")} />
              )}

              {activeTab === "Careers" && <CareersTab />}

              {activeTab === "Leaderboard" && (
                <LeaderboardTab
                  currentUserName={userProfile?.name}
                  currentUserEmail={userProfile?.email}
                />
              )}

              {activeTab === "Assessments" && (
                <Assessments
                  onBack={() => handleTabClick("Dashboard")}
                  onExamActiveChange={(active) => setIsExamActive(active)}
                />
              )}

              {activeTab === "Certificates" && (
                <Certificates userEmail={userProfile?.email} userName={userProfile?.name} />
              )}

              {activeTab === "Dashboard" && (
                <DashboardOverviewTab
                  userProfile={userProfile}
                  streakDays={streakDays}
                  learningHours={learningHours}
                  activeCoursesCount={activeCoursesCount}
                  filteredEnrollments={filteredEnrollments}
                  onOpenLearningDetails={openCourse}
                />
              )}
        </main>
      </div>
    </div>
  );
}
