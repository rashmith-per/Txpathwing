import React from "react";
import { Overview } from "../Overview/Overview";
import { Instructors } from "../Instructors/Instructors";
import { Tenants as OrganizationsModule } from "../Tenants/Tenants";
import { UsersModule } from "../Users/Users";
import { Courses } from "../Courses/Courses";
import { Moderation } from "../Moderation/Moderation";
import { Approvals } from "../Approvals/Approvals";
import Internships from "../Internships/Internships.jsx";
import { Events } from "../Events/Events";
import { TrainingPrograms } from "../TrainingPrograms/TrainingPrograms";
import { Certificates } from "../Certificates/Certificates";
import { Batches } from "../Batches/Batches";
import { Payments } from "../Payments/Payments";
import { Subscriptions } from "../Subscriptions/Subscriptions";
import Coupons from "../Coupons/Coupons.jsx";
import { Reports } from "../ReportsAnalytics/ReportsAnalytics";
import { SecurityAudit } from "../SecurityAudit/SecurityAudit";
import { RolesPermissions } from "../RolesPermissions/RolesPermissions";
import { Notifications } from "../Notifications/Notifications";
import { Helpdesk } from "../Helpdesk/Helpdesk";
import { Settings } from "../Settings/Settings";

export function AdminPageRouter({
  page,
  setPage,
  tenants,
  setTenants,
  instructors,
  setInstructors,
  users,
  setUsers,
  courses,
  setCourses,
  approvals,
  setApprovals,
  internships,
  setInternships,
  events,
  setEvents,
  trainingPrograms,
  setTrainingPrograms,
  certificates,
  setCertificates,
  batches,
  setBatches,
  payments,
  setPayments,
  subscriptions,
  setSubscriptions,
  coupons,
  setCoupons,
  securityEvents,
  setSecurityEvents,
  helpdeskTickets,
  setHelpdeskTickets,
  roles,
  setRoles,
  notifications,
  setNotifications,
  settings,
  setSettings,
  selectedTenant,
  setSelectedTenant,
  selectedCourse,
  setSelectedCourse,
  selectedModerationCourse,
  setSelectedModerationCourse,
  setNotice
}) {
  const views = {
    Overview: () => (
      <Overview
        tenants={tenants}
        courses={courses}
        users={users}
        payments={payments}
        helpdeskTickets={helpdeskTickets}
        setPage={setPage}
        onSelectTenant={(t) => {
          setSelectedTenant(t);
          setPage("Organizations");
        }}
        onSelectCourse={(c) => {
          setSelectedModerationCourse(c);
          setPage("Moderation");
        }}
      />
    ),
    Organizations: () => (
      <OrganizationsModule
        tenants={tenants}
        setTenants={setTenants}
        selectedTenant={selectedTenant}
        setSelectedTenant={setSelectedTenant}
        setNotice={setNotice}
      />
    ),
    Instructors: () => (
      <Instructors
        instructors={instructors}
        setInstructors={setInstructors}
        setNotice={setNotice}
        setPage={setPage}
      />
    ),
    Users: () => (
      <UsersModule
        users={users}
        setUsers={setUsers}
        tenants={tenants}
        setNotice={setNotice}
      />
    ),
    Courses: () => (
      <Courses
        courses={courses}
        setCourses={setCourses}
        selectedCourse={selectedCourse}
        setSelectedCourse={setSelectedCourse}
        setNotice={setNotice}
        setPage={setPage}
      />
    ),
    Moderation: () => (
      <Moderation
        courses={courses}
        setCourses={setCourses}
        selectedModerationCourse={selectedModerationCourse}
        setSelectedModerationCourse={setSelectedModerationCourse}
        setNotice={setNotice}
      />
    ),
    Approvals: () => (
      <Approvals
        approvals={approvals}
        setApprovals={setApprovals}
        setNotice={setNotice}
      />
    ),
    Internships: () => (
      <Internships
        internships={internships}
        setInternships={setInternships}
        setNotice={setNotice}
      />
    ),
    Events: () => (
      <Events
        events={events}
        setEvents={setEvents}
        setNotice={setNotice}
      />
    ),
    "Training programs": () => (
      <TrainingPrograms
        trainingPrograms={trainingPrograms}
        setTrainingPrograms={setTrainingPrograms}
        setNotice={setNotice}
        setPage={setPage}
      />
    ),
    Certificates: () => (
      <Certificates
        certificates={certificates}
        setCertificates={setCertificates}
        setNotice={setNotice}
      />
    ),
    Batches: () => (
      <Batches
        batches={batches}
        setBatches={setBatches}
        setNotice={setNotice}
      />
    ),
    Payments: () => (
      <Payments
        payments={payments}
        setPayments={setPayments}
        setNotice={setNotice}
      />
    ),
    Subscriptions: () => (
      <Subscriptions
        subscriptions={subscriptions}
        tenants={tenants}
        setTenants={setTenants}
        setNotice={setNotice}
      />
    ),
    Coupons: () => (
      <Coupons
        coupons={coupons}
        setCoupons={setCoupons}
        setNotice={setNotice}
      />
    ),
    "Reports & analytics": () => (
      <Reports
        tenants={tenants}
        courses={courses}
        setNotice={setNotice}
      />
    ),
    "Security & audit": () => (
      <SecurityAudit
        securityEvents={securityEvents}
        setSecurityEvents={setSecurityEvents}
        setNotice={setNotice}
      />
    ),
    "Roles & permissions": () => (
      <RolesPermissions
        roles={roles}
        setRoles={setRoles}
        setNotice={setNotice}
      />
    ),
    Notifications: () => (
      <Notifications
        notifications={notifications}
        setNotifications={setNotifications}
        setNotice={setNotice}
      />
    ),
    Helpdesk: () => (
      <Helpdesk
        helpdeskTickets={helpdeskTickets}
        setHelpdeskTickets={setHelpdeskTickets}
        setNotice={setNotice}
      />
    ),
    Settings: () => (
      <Settings
        settings={settings}
        setSettings={setSettings}
        setNotice={setNotice}
      />
    ),
  };
  views.Tenants = views.Organizations;
  views.Instructor = views.Instructors;

  return Object.hasOwn(views, page) ? views[page]() : null;
}
