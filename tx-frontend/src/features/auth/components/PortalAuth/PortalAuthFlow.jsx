import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSelectionModal from "../DashboardSelection/DashboardSelectionModal";
import Login from "../Login/Login";
import CategorySelectionModal from "./CategorySelectionModal";
import PortalRegistrationModal from "./PortalRegistrationModal";
import PortalLoginModal from "./PortalLoginModal";

/**
 * Unified Portal Authentication Coordinator
 * Orchestrates: 3-portal selection -> 3-category selection -> Dynamic Registration -> Login -> Dashboards
 */
export default function PortalAuthFlow({
  isOpen = false,
  initialView = "role-selection", // "role-selection" | "category-selection" | "register" | "login" | "standard-login"
  initialCategory = "organization",
  initialRole = "student",
  onClose,
}) {
  const navigate = useNavigate();

  // Current view in the auth state machine
  const [currentView, setCurrentView] = useState(initialView);
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [prefilledEmail, setPrefilledEmail] = useState("");

  if (!isOpen) return null;

  // Step 2: Handle portal selection
  const handleSelectRole = (roleKey) => {
    if (roleKey === "institution") {
      // Step 3 & 4: Open 3-category selection (Institution, Organization, Company)
      setCurrentView("category-selection");
    } else {
      // Student and Management login
      setSelectedRole(roleKey);
      setCurrentView("standard-login");
    }
  };

  // Step 5: Handle category selection (opens Sign In form first)
  const handleSelectCategory = (catKey) => {
    setSelectedCategory(catKey);
    setCurrentView("login");
  };

  // Switch between register and login
  const handleSwitchToLogin = (catKey = selectedCategory, email = "") => {
    if (catKey) setSelectedCategory(catKey);
    if (email) setPrefilledEmail(email);
    setCurrentView("login");
  };

  const handleSwitchToRegister = (catKey = selectedCategory) => {
    if (catKey) setSelectedCategory(catKey);
    setCurrentView("register");
  };

  // Step 10 & 11: After registration, redirect to login page
  const handleRegistrationSuccess = (registeredUser) => {
    setSelectedCategory(registeredUser.category);
    setPrefilledEmail(registeredUser.email);
    setCurrentView("login");
  };

  // Step 14: After successful login, open the dashboard the server chose
  const handleLoginSuccess = (session) => {
    if (onClose) onClose();
    navigate(session.target_dashboard, { replace: true });
  };

  return (
    <>
      {/* 1. Welcome to Pathwing Portal (3 portals) */}
      <DashboardSelectionModal
        isOpen={currentView === "role-selection"}
        onClose={onClose}
        onSelectRole={handleSelectRole}
      />

      {/* 2. Standard Login (Student, Management) */}
      <Login
        isOpen={currentView === "standard-login"}
        selectedRole={selectedRole}
        onClose={onClose}
        onBack={() => setCurrentView("role-selection")}
      />

      {/* 3. Institution Category Selection (Institution, Organization, Company) */}
      <CategorySelectionModal
        isOpen={currentView === "category-selection"}
        onClose={onClose}
        onBack={() => setCurrentView("role-selection")}
        onSelectCategory={handleSelectCategory}
        onSwitchToLogin={() => handleSwitchToLogin("organization")}
      />

      {/* 4. Dynamic Registration Form */}
      <PortalRegistrationModal
        isOpen={currentView === "register"}
        category={selectedCategory}
        onClose={onClose}
        onBack={() => setCurrentView("login")}
        onRegistrationSuccess={handleRegistrationSuccess}
        onSwitchToLogin={handleSwitchToLogin}
      />

      {/* 5. Dynamic Login Form */}
      <PortalLoginModal
        isOpen={currentView === "login"}
        initialCategory={selectedCategory}
        initialEmail={prefilledEmail}
        onClose={onClose}
        onBack={() => setCurrentView("category-selection")}
        onSwitchToRegister={handleSwitchToRegister}
        onLoginSuccess={handleLoginSuccess}
      />
    </>
  );
}
