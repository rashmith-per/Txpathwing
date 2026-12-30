import React from "react";

export default function WelcomeHero({
  userName = "Learner",
  streakDays = 0,
  learningHours = 0,
  activeCoursesCount = 0,
}) {
  return (
    <section className="welcome-hero-card">
      <div className="welcome-info">
        <span className="welcome-tagline">
          LEARNING DASHBOARD
        </span>
        <h1 className="welcome-title">Welcome, {userName}!</h1>
        <p className="welcome-subtitle">
          🔥 {streakDays} Day Streak · ⏱ {learningHours} Hours Studied · 📚 {activeCoursesCount} Active Courses Enrolled
        </p>
      </div>
    </section>
  );
}
