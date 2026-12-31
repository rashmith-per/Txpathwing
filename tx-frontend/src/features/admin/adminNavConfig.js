import {
  Activity, Award, Bell, BookOpen, Briefcase, 
  Calendar, CheckCircle2, ClipboardList, GraduationCap, Inbox, PenLine, Layers, LayoutDashboard,
  LockKeyhole, ShieldCheck, Tag, Trophy, UserRound, Users, Wallet
} from "lucide-react";

export const navConfig = [
  {
    group: "PLATFORM",
    items: [
      { name: "Overview", icon: LayoutDashboard },
      { name: "My Profile", icon: UserRound },
      { name: "Instructors", icon: GraduationCap },
      { name: "Users", icon: Users },
      { name: "Enquiries", icon: Inbox },
      { name: "Blogs & Stories", icon: PenLine },
      { name: "Job Openings", icon: Briefcase }
    ]
  },
  {
    group: "LEARNING & PROGRAMS",
    items: [
      { name: "Courses", icon: BookOpen },
      { name: "Internships", icon: Briefcase },
      { name: "Events", icon: Calendar },
      { name: "Event Registrations", icon: ClipboardList },
      { name: "Certificates", icon: Award }
    ]
  },
  {
    group: "HACKATHON",
    items: [
      { name: "Hackathon Dashboard", icon: Trophy, href: "/hackathon-dashboard" }
    ]
  },
  {
    group: "APPROVALS",
    items: [
      { name: "Approvals", icon: CheckCircle2 }
    ]
  },
  {
    group: "MONEY & PLANS",
    items: [
      { name: "Payments", icon: Wallet },
      { name: "Subscriptions", icon: Layers },
      { name: "Coupons", icon: Tag }
    ]
  },
  {
    group: "INSIGHTS",
    items: [
      { name: "Reports & analytics", icon: Activity }
    ]
  },
  {
    group: "GOVERNANCE",
    items: [
      { name: "Security & audit", icon: LockKeyhole },
      { name: "Roles & permissions", icon: ShieldCheck },
      { name: "Notifications", icon: Bell },
      { name: "Helpdesk", icon: UserRound },
      { name: "Settings", icon: LockKeyhole }
    ]
  }
];

export const pageDescriptions = {
  "Overview": "A platform-wide governance view of learning operations, revenue, approvals, and system health.",
  "My Profile": "Your account details and password.",
  "Instructors": "Oversee platform faculty, mentors, teaching credentials, and instructor allocations.",
  "Instructor": "Oversee platform faculty, mentors, teaching credentials, and instructor allocations.",
  "Organizations": "Colleges and organizations registered through the Organization portal.",
  "Users": "Admin, instructor and student accounts, read live from the database.",
  "Enquiries": "Course, demo and contact requests sent from the website.",
  "Blogs & Stories": "Blogs and stories written by students and shown on the website.",
  "Job Openings": "Post the jobs shown on the Careers page.",
  "Courses": "Add and manage the course catalogue and publication status.",
  "Internships": "Students who applied for an internship program.",
  "Events": "Manage hackathons, live coding workshops, bootcamps, and attendee rosters.",
  "Event Registrations": "Students signed up for workshops, bootcamps, webinars and industrial training.",
  "Hackathon Dashboard": "Run hackathon rounds, teams and evaluations.",
  "Certificates": "Verify issued certificates, cryptographic signatures, and student honors.",
  "Approvals": "Platform governance queue for courses, mentor credentials, and tenant onboarding.",
  "Payments": "Monitor platform collections and payouts.",
  "Subscriptions": "Manage organization plans, seats and contract terms.",
  "Coupons": "Administer percentage and fixed discount coupons and promotional validity.",
  "Reports & analytics": "Report on the course catalogue and export it.",
  "Security & audit": "Review immutable security audit logs, access changes, and infrastructure incidents.",
  "Roles & permissions": "Configure granular role-based access controls and module permissions.",
  "Notifications": "Manage automated communication templates and broadcast system notices.",
  "Helpdesk": "Respond to support inquiries from students, mentors, and partner organizations.",
  "Settings": "Configure platform console preferences, video DRM, and security policies."
};
