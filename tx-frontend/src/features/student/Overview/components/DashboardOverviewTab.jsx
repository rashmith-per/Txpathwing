import React from "react";
import WelcomeHero from "./WelcomeHero";
import StatsCards from "./StatsCards";
import ContinueLearning from "./ContinueLearning";
import ComingUpSection from "./ComingUpSection";
import AchievementsSection from "./AchievementsSection";

export default function DashboardOverviewTab({
  userProfile,
  streakDays,
  learningHours,
  activeCoursesCount,
  filteredEnrollments,
  onOpenLearningDetails,
}) {
  return (
    <>
      <WelcomeHero
        userName={userProfile?.name}
        streakDays={streakDays}
        learningHours={learningHours}
        activeCoursesCount={activeCoursesCount}
      />

      <StatsCards
        activeCoursesCount={activeCoursesCount}
        learningHours={learningHours}
        streakDays={streakDays}
      />

      <div className="dashboard-main-grid">
        <div className="main-column">
          <ContinueLearning
            enrollments={filteredEnrollments}
            onOpenDetails={onOpenLearningDetails}
          />
        </div>

        <div className="sidebar-column">
          <ComingUpSection />
          <AchievementsSection />
        </div>
      </div>
    </>
  );
}
