import { LayoutGrid, Brain, Code2, BarChart3, Cloud, Briefcase, UserCheck } from "lucide-react";

/** The blog page's filter buttons. The articles themselves come from the database. */
export const categories = [
  { id: "All", name: "All", icon: LayoutGrid },
  { id: "AI & ML", name: "AI & ML", icon: Brain },
  { id: "Web Dev", name: "Web Dev", icon: Code2 },
  { id: "Data Science", name: "Data Science", icon: BarChart3 },
  { id: "Cloud", name: "Cloud", icon: Cloud },
  { id: "Career", name: "Career", icon: Briefcase },
  { id: "Interview", name: "Interview", icon: UserCheck },
];
