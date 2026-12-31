import { useState, useEffect } from "react";
import { initialCertificates } from "../data/mockData";
import { coursesApi, eventsApi } from "../catalogData";
import { listInstructors } from "../Instructors/instructorsData";

export function useAdminDashboardState() {
  const [page, setPage] = useState("Overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notice, setNotice] = useState("");
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);

  // No server yet: these hold only what is added in this session.
  const [coupons, setCoupons] = useState([]);
  const [instructors, setInstructors] = useState([]);

  useEffect(() => {
    listInstructors()
      .then(setInstructors)
      .catch((error) => setNotice(`Could not load instructor accounts. ${error.message}`));
  }, [page]);

  // Courses and events are re-read on every page change.
  const [courses, setCourses] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const load = (api, apply, label) =>
      api.list().then(apply).catch((error) => setNotice(`Could not load ${label}. ${error.message}`));
    load(coursesApi, setCourses, "courses");
    load(eventsApi, setEvents, "events");
  }, [page]);

  const [approvals, setApprovals] = useState([]);
  const [certificates, setCertificates] = useState(initialCertificates);

  const [selectedCourse, setSelectedCourse] = useState(null);

  const approvalsCount = approvals.filter((a) => a.status === "Pending" || a.status === "Overdue").length;

  return {
    page, setPage,
    mobileNav, setMobileNav,
    sidebarCollapsed, setSidebarCollapsed,
    notice, setNotice,
    instructors, setInstructors,
    courses, setCourses,
    approvals, setApprovals,
    events, setEvents,
    certificates, setCertificates,
    coupons, setCoupons,
    selectedCourse, setSelectedCourse,
    approvalsCount
  };
}
