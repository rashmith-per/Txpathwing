import { Activity, BookOpen, CalendarDays, GraduationCap, LayoutDashboard, ShieldCheck, Users, UserCheck } from "lucide-react";

export const navigation = [
  { label: "Overview", icon: LayoutDashboard, group: "ORGANIZATION" },
  { label: "Learners", icon: Users },
  { label: "Staff Management", icon: UserCheck },
  { label: "Learning", icon: GraduationCap },
  { label: "Programmes", icon: BookOpen },
  { label: "Events", icon: CalendarDays },
  { label: "Compliance", icon: ShieldCheck, group: "GOVERNANCE" },
  { label: "Reports", icon: Activity }
];
