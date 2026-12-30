import React, { useState } from "react";
import Login from "../../../auth/components/Login/Login";
import SEO from "../SEO/SEO";
import CareerHero from "./CareerHero";
import WhyTXPathwing from "./WhyTXPathwing";
import OpenPositions from "./OpenPositions";
import CareerGrowth from "./CareerGrowth";
import LearningDevelopment from "./LearningDevelopment";
import LifeAtTXPathwing from "./LifeAtTXPathwing";
import EmployeeStories from "./EmployeeStories";
import BenefitsPerks from "./BenefitsPerks";
import HiringProcess from "./HiringProcess";
import InternshipSection from "./InternshipSection";
import CareerCTA from "./CareerCTA";
import { useLiveOpenings } from "../../../../shared/openings/openingsApi.js";
import "./Careers.css";

const Careers = () => {
  const { jobs, error } = useLiveOpenings();

  // Department filter state used by OpenPositions
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  // Applying is done in the student portal, so visitors are asked to sign in first.
  const [isSigningIn, setIsSigningIn] = useState(false);
  const handleApplyJob = () => setIsSigningIn(true);

  const handleFilterInternships = () => {
    setSelectedDepartment("All");
  };

  const handleFilterEntryLevel = () => {
    setSelectedDepartment("All");
  };

  return (
    <main className="careers-page-main">
      <SEO
        title="Careers"
        description="Build your career with TX Pathwing. Explore open positions in engineering, training, design, operations, and student mentorship."
        canonicalUrl="/careers"
      />

      {/* 4. HERO SECTION */}
      <CareerHero
        onExploreClick={() => {
          const el = document.getElementById("open-positions");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onLifeClick={() => {
          const el = document.getElementById("life-at-txpathwing");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      {/* 5. WHY TX PATHWING */}
      <WhyTXPathwing />

      {/* 7. OPEN POSITIONS */}
      <OpenPositions
        jobs={jobs ?? []}
        status={jobs === null ? error || "Loading openings..." : ""}
        selectedDepartment={selectedDepartment}
        setSelectedDepartment={setSelectedDepartment}
        onApplyJob={handleApplyJob}
      />

      {/* 8. CAREER GROWTH */}
      <CareerGrowth />

      {/* 9. LEARNING & DEVELOPMENT */}
      <LearningDevelopment />

      {/* 10. LIFE AT TX PATHWING */}
      <LifeAtTXPathwing />

      {/* 11. EMPLOYEE STORIES */}
      <EmployeeStories />

      {/* 12. BENEFITS & PERKS */}
      <BenefitsPerks />

      {/* 13. HIRING PROCESS */}
      <HiringProcess />

      {/* 14. FRESHERS & INTERNSHIPS */}
      <InternshipSection
        onFilterInternships={handleFilterInternships}
        onFilterEntryLevel={handleFilterEntryLevel}
      />

      {/* 15 & 16. RESUME SUBMISSION & FINAL CTA */}
      

      {isSigningIn && (
        <Login initialView="login" selectedRole="student" redirectTo="/student/openings" onClose={() => setIsSigningIn(false)} />
      )}
    </main>
  );
};

export default Careers;
