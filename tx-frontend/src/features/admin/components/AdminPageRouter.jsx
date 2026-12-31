import React from "react";
import { Bell, Layers, LockKeyhole, Settings, ShieldCheck, UserRound, Wallet } from "lucide-react";
import { Overview } from "../Overview/Overview";
import { Organizations } from "../Organizations/Organizations";
import { Instructors } from "../Instructors/Instructors";
import { UsersModule } from "../Users/Users";
import { Courses } from "../Courses/Courses";
import { Approvals } from "../Approvals/Approvals";
import { Events } from "../Events/Events";
import { Enquiries } from "../Enquiries/Enquiries";
import { Blogs } from "../Blogs/Blogs";
import { Openings } from "../Openings/Openings";
import { InternshipApplications } from "../InternshipApplications/InternshipApplications";
import { EventRegistrations } from "../EventRegistrations/EventRegistrations";
import { Certificates } from "../Certificates/Certificates";
import Coupons from "../Coupons/Coupons.jsx";
import { Reports } from "../ReportsAnalytics/ReportsAnalytics";
import { EmptyModule } from "../common/EmptyModule";
import { AdminProfile } from "../Profile/AdminProfile";

const EMPTY_PAGES = {
  Subscriptions: [Layers, "No subscriptions yet", "Organization plans will appear here."],
  Payments: [Wallet, "No payments yet", "Transactions will appear here."],
  "Security & audit": [LockKeyhole, "No audit events yet", "Security and audit records will appear here."],
  "Roles & permissions": [ShieldCheck, "No roles configured", "Role permissions will appear here."],
  Notifications: [Bell, "No notification templates", "Templates and announcements will appear here."],
  Helpdesk: [UserRound, "No support tickets", "Requests from users will appear here."],
  Settings: [Settings, "No settings available", "Platform settings will appear here."],
};

export function AdminPageRouter(props) {
  const { page, setPage, setNotice, courses, events, instructors } = props;

  const views = {
    Overview: () => <Overview instructors={instructors} courses={courses} events={events} />,
    Organizations: () => <Organizations setNotice={setNotice} />,
    Instructors: () => (
      <Instructors
        instructors={instructors.map((i) => ({ ...i, coursesCount: courses.filter((c) => c.instructor_id === i.id).length }))}
        setInstructors={props.setInstructors}
        setNotice={setNotice}
        setPage={setPage}
      />
    ),
    "My Profile": () => <AdminProfile />,
    Users: () => <UsersModule setNotice={setNotice} />,
    Courses: () => (
      <Courses
        courses={courses}
        setCourses={props.setCourses}
        instructors={instructors}
        selectedCourse={props.selectedCourse}
        setSelectedCourse={props.setSelectedCourse}
        setNotice={setNotice}
      />
    ),
    Approvals: () => (
      <Approvals approvals={props.approvals} setApprovals={props.setApprovals} setNotice={setNotice} />
    ),
    Events: () => <Events events={events} setEvents={props.setEvents} setNotice={setNotice} />,
    Internships: () => <InternshipApplications setNotice={setNotice} />,
    Enquiries: () => <Enquiries setNotice={setNotice} />,
    "Job Openings": () => <Openings setNotice={setNotice} />,
    "Blogs & Stories": () => <Blogs setNotice={setNotice} />,
    "Event Registrations": () => <EventRegistrations setNotice={setNotice} />,
    Certificates: () => (
      <Certificates
        certificates={props.certificates}
        setCertificates={props.setCertificates}
        setNotice={setNotice}
      />
    ),
    Coupons: () => <Coupons coupons={props.coupons} setCoupons={props.setCoupons} setNotice={setNotice} />,
    "Reports & analytics": () => <Reports courses={courses} setNotice={setNotice} />,
  };
  views.Instructor = views.Instructors;

  if (Object.hasOwn(EMPTY_PAGES, page)) {
    const [icon, title, message] = EMPTY_PAGES[page];
    return <EmptyModule icon={icon} title={title} message={message} />;
  }
  return Object.hasOwn(views, page) ? views[page]() : null;
}
