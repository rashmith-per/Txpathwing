import React, { useState } from "react";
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
import { useNavigate } from "react-router-dom";
import { NONE } from "../../../../shared/offline.js";
import "./Careers.css";

const Careers = () => {
  // Department filter state used by OpenPositions
  const [selectedDepartment, setSelectedDepartment] = useState("All");

  // Applying is done in the student portal.
  const navigate = useNavigate();
  const handleApplyJob = () => navigate("/student/openings");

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
        jobs={NONE}
        status=""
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
      

    </main>
  );
};

export default Careers;
